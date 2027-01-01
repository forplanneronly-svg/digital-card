import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../game/assets';
import { sound } from '../game/audio';
import { getClockState } from '../game/clock';
import { loadChromaSprite, type TrimmedSprite } from '../game/chromaKey';
import {
  ROOM_HEIGHT,
  ROOM_INTERACTABLES,
  ROOM_WIDTH,
  WALK_BOUNDS,
  WALK_POLYGON,
  type RoomInteractable,
} from '../game/roomData';
import type { InteractableDef } from '../game/types';

interface RoomCanvasProps {
  initialX: number;
  initialY: number;
  paused: boolean;
  inspectedIds: string[];
  bubbleText: string | null;
  bubbleNonce: number;
  onPositionChange: (x: number, y: number) => void;
  onInteract: (item: InteractableDef) => void;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface PromptState {
  item: RoomInteractable;
  screenX: number;
  screenY: number;
}

interface SpriteBank {
  bg: HTMLImageElement | null;
  windowMask: HTMLCanvasElement | null;
  front: TrimmedSprite | null;
  walk: TrimmedSprite | null;
  side: TrimmedSprite | null;
  back: TrimmedSprite | null;
}

const WINDOW_BBOX = { x: 990, y: 118, w: 220, h: 292 };

const WINDOW_STARS: Array<{ x: number; y: number; r: number; phase: number }> = [
  { x: 1052, y: 175, r: 1.4, phase: 0.2 },
  { x: 1074, y: 196, r: 1.0, phase: 1.5 },
  { x: 1060, y: 218, r: 1.2, phase: 2.8 },
  { x: 1044, y: 268, r: 1.0, phase: 0.9 },
  { x: 1072, y: 296, r: 1.3, phase: 3.6 },
  { x: 1128, y: 218, r: 1.2, phase: 0.6 },
  { x: 1152, y: 238, r: 1.5, phase: 2.1 },
  { x: 1168, y: 262, r: 1.0, phase: 4.1 },
  { x: 1134, y: 312, r: 1.1, phase: 1.2 },
  { x: 1162, y: 336, r: 1.3, phase: 3.0 },
];

/** Extracts an exact alpha mask of the cool pale-blue window glass panes from room_bg */
function buildWindowGlassMask(bg: HTMLImageElement): HTMLCanvasElement | null {
  try {
    const tmp = document.createElement('canvas');
    tmp.width = ROOM_WIDTH;
    tmp.height = ROOM_HEIGHT;
    const tctx = tmp.getContext('2d');
    if (!tctx) return null;
    tctx.drawImage(bg, 0, 0, ROOM_WIDTH, ROOM_HEIGHT);

    const { x, y, w, h } = WINDOW_BBOX;
    const imgData = tctx.getImageData(x, y, w, h);
    const d = imgData.data;

    const mask = document.createElement('canvas');
    mask.width = w;
    mask.height = h;
    const mctx = mask.getContext('2d');
    if (!mctx) return null;
    const out = mctx.createImageData(w, h);
    const od = out.data;

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      // Window glass in room_bg_v4 is bright cool blue-white; wall is warm cream (r >> b) and frames are dark brown
      const isGlass = b >= 200 && g >= 194 && r >= 165 && b >= r - 6;
      if (isGlass) {
        od[i] = 255;
        od[i + 1] = 255;
        od[i + 2] = 255;
        od[i + 3] = 255;
      }
    }
    mctx.putImageData(out, 0, 0);
    return mask;
  } catch {
    return null;
  }
}

function isPointInPolygon(px: number, py: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function closestPointOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): [number, number] {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  return [ax + abx * t, ay + aby * t];
}

function clampToWalkPolygon(px: number, py: number): { x: number; y: number } {
  if (isPointInPolygon(px, py, WALK_POLYGON)) {
    return { x: px, y: py };
  }
  let bestX = px;
  let bestY = py;
  let bestDistSq = Infinity;
  for (let i = 0, j = WALK_POLYGON.length - 1; i < WALK_POLYGON.length; j = i++) {
    const [cx, cy] = closestPointOnSegment(
      px,
      py,
      WALK_POLYGON[j][0],
      WALK_POLYGON[j][1],
      WALK_POLYGON[i][0],
      WALK_POLYGON[i][1]
    );
    const dx = px - cx;
    const dy = py - cy;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = cx;
      bestY = cy;
    }
  }
  return { x: bestX, y: bestY };
}

export function RoomCanvas({
  initialX,
  initialY,
  paused,
  inspectedIds,
  bubbleText,
  bubbleNonce,
  onPositionChange,
  onInteract,
}: RoomCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const inspectedRef = useRef(inspectedIds);
  inspectedRef.current = inspectedIds;

  const onInteractRef = useRef(onInteract);
  onInteractRef.current = onInteract;

  const onPosRef = useRef(onPositionChange);
  onPosRef.current = onPositionChange;

  const spritesRef = useRef<SpriteBank>({
    bg: null,
    windowMask: null,
    front: null,
    walk: null,
    side: null,
    back: null,
  });

  const [assetsReady, setAssetsReady] = useState(false);

  const startClamped = clampToWalkPolygon(initialX, initialY);
  const playerRef = useRef({
    x: startClamped.x,
    y: startClamped.y,
    vx: 0,
    vy: 0,
    facing: 1, // 1 right, -1 left
    dirX: 0,
    dirY: 1,
    pose: 'front' as 'front' | 'back' | 'side',
    walkCycle: 0,
    speed: 0,
    moveTarget: null as { x: number; y: number; interact?: RoomInteractable } | null,
    lastReportedX: startClamped.x,
    lastReportedY: startClamped.y,
    reportCooldown: 0,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const dustRef = useRef<DustMote[]>([]);
  const activePromptRef = useRef<RoomInteractable | null>(null);
  const bubbleRef = useRef<{ text: string | null; timer: number }>({
    text: null,
    timer: 0,
  });
  const lastUiRef = useRef({ promptKey: '', bubbleKey: '' });

  const [prompt, setPrompt] = useState<PromptState | null>(null);
  const [bubblePos, setBubblePos] = useState<{ x: number; y: number; text: string } | null>(null);

  // Immediately persist the safe clamped spawn if an older save had Helmut outside the walkable floor
  useEffect(() => {
    if (Math.hypot(startClamped.x - initialX, startClamped.y - initialY) > 1) {
      onPosRef.current(Math.round(startClamped.x), Math.round(startClamped.y));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load illustrated room (v2: 2 rings, detailed PC, folders, 9:00 AM winter morning) + exact Helmut sprites
  useEffect(() => {
    let cancelled = false;

    const bgImg = new Image();
    bgImg.crossOrigin = 'anonymous';
    const bgPromise = new Promise<void>((resolve) => {
      bgImg.onload = () => {
        if (!cancelled) {
          spritesRef.current.bg = bgImg;
          spritesRef.current.windowMask = buildWindowGlassMask(bgImg);
        }
        resolve();
      };
      bgImg.onerror = () => resolve();
      bgImg.src = ASSETS.roomBg;
    });

    const pFront = loadChromaSprite(ASSETS.helmutFront)
      .then((s) => {
        if (!cancelled) spritesRef.current.front = s;
      })
      .catch(() => {});
    const pWalk = loadChromaSprite(ASSETS.helmutWalk)
      .then((s) => {
        if (!cancelled) spritesRef.current.walk = s;
      })
      .catch(() => {});
    const pSide = loadChromaSprite(ASSETS.helmutSide)
      .then((s) => {
        if (!cancelled) spritesRef.current.side = s;
      })
      .catch(() => {});
    const pBack = loadChromaSprite(ASSETS.helmutBack)
      .then((s) => {
        if (!cancelled) spritesRef.current.back = s;
      })
      .catch(() => {});

    Promise.all([bgPromise, pFront, pWalk, pSide, pBack]).then(() => {
      if (!cancelled) setAssetsReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (bubbleText) {
      bubbleRef.current = { text: bubbleText, timer: 3.4 };
    } else {
      bubbleRef.current = { text: null, timer: 0 };
      setBubblePos(null);
    }
  }, [bubbleText, bubbleNonce]);

  useEffect(() => {
    const motes: DustMote[] = [];
    for (let i = 0; i < 34; i++) {
      motes.push({
        x: 180 + Math.random() * 1020,
        y: 80 + Math.random() * 590,
        r: 1.2 + Math.random() * 2.4,
        vx: -10 - Math.random() * 14,
        vy: 3 + Math.random() * 9,
        alpha: 0.24 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
      });
    }
    dustRef.current = motes;
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;

      if (pausedRef.current) return;

      if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat) {
        const nearest = activePromptRef.current;
        if (nearest) {
          sound.playClick();
          onInteractRef.current(nearest);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const getTransform = () => {
      const cw = container.clientWidth || ROOM_WIDTH;
      const ch = container.clientHeight || ROOM_HEIGHT;
      const scale = Math.min(cw / ROOM_WIDTH, ch / ROOM_HEIGHT);
      const offsetX = (cw - ROOM_WIDTH * scale) / 2;
      const offsetY = (ch - ROOM_HEIGHT * scale) / 2;
      return { cw, ch, scale, offsetX, offsetY };
    };

    const resolveCollisions = (nx: number, ny: number) => {
      let { x, y } = clampToWalkPolygon(nx, ny);
      x = Math.max(WALK_BOUNDS.minX, Math.min(WALK_BOUNDS.maxX, x));
      y = Math.max(WALK_BOUNDS.minY, Math.min(WALK_BOUNDS.maxY, y));

      return clampToWalkPolygon(x, y);
    };

    const drawHelmut = (ctx: CanvasRenderingContext2D, time: number) => {
      const p = playerRef.current;
      const moving = p.speed > 18;

      const bank = spritesRef.current;
      let sprite: TrimmedSprite | null = bank.front;
      if (p.pose === 'back' && bank.back) {
        sprite = bank.back;
      } else if (p.pose === 'side' && bank.side && bank.walk) {
        sprite = moving && Math.sin(p.walkCycle) > 0 ? bank.walk : bank.side;
      } else if (moving && bank.walk && Math.sin(p.walkCycle) > 0.1) {
        sprite = bank.walk;
      } else if (bank.front) {
        sprite = bank.front;
      }

      const depthT = Math.max(
        0,
        Math.min(1, (p.y - WALK_BOUNDS.minY) / (WALK_BOUNDS.maxY - WALK_BOUNDS.minY))
      );
      const baseHeight = 168 + depthT * 34;

      const bob = moving
        ? -Math.abs(Math.sin(p.walkCycle)) * 7
        : Math.sin(time * 2.2) * 1.6;

      const tilt = moving ? Math.sin(p.walkCycle) * 0.035 : 0;

      const breathY = moving ? 1 : 1 + Math.sin(time * 2.2) * 0.015;
      const squashX = moving
        ? 1 + Math.cos(p.walkCycle * 2) * 0.02
        : 1 / Math.sqrt(breathY);
      const squashY = moving
        ? 1 - Math.cos(p.walkCycle * 2) * 0.02
        : breathY;

      const shadowScale = (1 - Math.abs(bob) * 0.015) * (0.9 + depthT * 0.2);
      ctx.fillStyle = 'rgba(30, 18, 14, 0.34)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 3, 38 * shadowScale, 13 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (!sprite) return;

      const drawH = baseHeight;
      const drawW = (sprite.width / sprite.height) * drawH;

      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.rotate(tilt);
      const flip = p.pose === 'back' ? 1 : p.facing;
      ctx.scale(flip * squashX, squashY);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sprite.canvas, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
    };

    const drawInteractableHighlights = (ctx: CanvasRenderingContext2D, time: number) => {
      const inspected = inspectedRef.current;

      for (const item of ROOM_INTERACTABLES) {
        const isNearest = activePromptRef.current?.id === item.id;
        const isPrimary = Boolean(item.isPrimary);
        const alreadyDone = inspected.includes(item.id);

        const floatY = Math.sin(time * 3.1 + item.markerX * 0.025) * 5.5;
        const pulse = (time * 0.9 + item.markerX * 0.007) % 1;
        const baseAlpha = alreadyDone && !isNearest && !isPrimary ? 0.88 : 1;

        ctx.save();
        ctx.translate(item.markerX, item.markerY + floatY);
        ctx.globalAlpha = baseAlpha;

        // Expanding soft pulse beacon ring so every marker pops immediately
        const ringMax = isPrimary ? 34 : isNearest ? 28 : 23;
        const ringR = (isPrimary ? 13 : 9) + pulse * (ringMax - (isPrimary ? 13 : 9));
        ctx.save();
        ctx.strokeStyle = isPrimary
          ? `rgba(96, 198, 255, ${(1 - pulse) * 0.72})`
          : `rgba(255, 206, 102, ${(1 - pulse) * 0.65})`;
        ctx.lineWidth = isPrimary ? 2.6 : 2.1;
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Warm radial glow halo behind diamond for instant figure-ground contrast
        const glowR = isPrimary ? 30 : isNearest ? 24 : 20;
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, glowR);
        if (isPrimary) {
          glow.addColorStop(0, 'rgba(94, 196, 255, 0.58)');
          glow.addColorStop(0.55, 'rgba(62, 138, 204, 0.24)');
          glow.addColorStop(1, 'rgba(62, 138, 204, 0)');
        } else {
          glow.addColorStop(0, isNearest ? 'rgba(255, 224, 138, 0.72)' : 'rgba(255, 198, 88, 0.52)');
          glow.addColorStop(0.55, 'rgba(218, 132, 42, 0.22)');
          glow.addColorStop(1, 'rgba(218, 132, 42, 0)');
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, glowR, 0, Math.PI * 2);
        ctx.fill();

        if (isPrimary) {
          const sz = isNearest ? 19 : 16.5;
          // Crisp dark outer silhouette
          ctx.fillStyle = isNearest ? '#58c4ff' : '#2d7ec4';
          ctx.strokeStyle = '#160f0d';
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(0, -sz);
          ctx.lineTo(sz * 0.84, 0);
          ctx.lineTo(0, sz);
          ctx.lineTo(-sz * 0.84, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Bright white inner rim
          ctx.strokeStyle = '#fffdf8';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -(sz - 3));
          ctx.lineTo((sz - 3) * 0.82, 0);
          ctx.lineTo(0, sz - 3);
          ctx.lineTo(-(sz - 3) * 0.82, 0);
          ctx.closePath();
          ctx.stroke();

          ctx.fillStyle = '#fffdf8';
          ctx.font = '800 15px Manrope, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', 0, 1);
        } else {
          const sz = isNearest ? 14.5 : 11.5;
          // High-contrast golden diamond with dark ink border + crisp white inner rim
          ctx.fillStyle = isNearest ? '#ffe082' : '#f4b844';
          ctx.strokeStyle = '#1a110e';
          ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.moveTo(0, -sz);
          ctx.lineTo(sz, 0);
          ctx.lineTo(0, sz);
          ctx.lineTo(-sz, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = '#fffdf7';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -(sz - 2.6));
          ctx.lineTo(sz - 2.6, 0);
          ctx.lineTo(0, sz - 2.6);
          ctx.lineTo(-(sz - 2.6), 0);
          ctx.closePath();
          ctx.stroke();

          // Bright center sparkle dot
          ctx.fillStyle = '#fffef8';
          ctx.beginPath();
          ctx.arc(0, 0, isNearest ? 2.8 : 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    // Reusable offscreen buffer for compositing dynamic sky inside the exact window panes
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = WINDOW_BBOX.w;
    skyCanvas.height = WINDOW_BBOX.h;
    const skyCtx = skyCanvas.getContext('2d');

    const drawWindowAndTimeLighting = (ctx: CanvasRenderingContext2D, time: number) => {
      const clock = getClockState();
      const period = clock.dayPeriod;
      const mask = spritesRef.current.windowMask;

      // 1. Paint time-accurate sky/night right inside the exact glass panes
      if (mask && skyCtx && period !== 'day') {
        const { x, y, w, h } = WINDOW_BBOX;
        skyCtx.globalCompositeOperation = 'source-over';
        skyCtx.clearRect(0, 0, w, h);

        const skyGrad = skyCtx.createLinearGradient(0, 0, 0, h);
        if (period === 'night') {
          skyGrad.addColorStop(0, '#070b18');
          skyGrad.addColorStop(0.55, '#111b36');
          skyGrad.addColorStop(1, '#1e2c4f');
        } else if (period === 'evening') {
          skyGrad.addColorStop(0, '#131830');
          skyGrad.addColorStop(0.65, '#2b2d4f');
          skyGrad.addColorStop(1, '#573b56');
        } else if (period === 'dusk') {
          skyGrad.addColorStop(0, '#5a4469');
          skyGrad.addColorStop(0.55, '#c7725a');
          skyGrad.addColorStop(1, '#f0a868');
        } else {
          // dawn
          skyGrad.addColorStop(0, '#5f76a3');
          skyGrad.addColorStop(0.6, '#b7a9c4');
          skyGrad.addColorStop(1, '#eec8ad');
        }
        skyCtx.fillStyle = skyGrad;
        skyCtx.fillRect(0, 0, w, h);

        if (period === 'night' || period === 'evening') {
          // Delicate twinkling stars
          for (const st of WINDOW_STARS) {
            const tw = 0.55 + Math.sin(time * 2.4 + st.phase) * 0.45;
            skyCtx.fillStyle = `rgba(245, 240, 215, ${(period === 'night' ? 0.9 : 0.45) * tw})`;
            skyCtx.beginPath();
            skyCtx.arc(st.x - x, st.y - y, st.r, 0, Math.PI * 2);
            skyCtx.fill();
          }
          // Subtle pale crescent moon in the top-left pane at night
          if (period === 'night') {
            const mx = 1058 - x;
            const my = 188 - y;
            skyCtx.fillStyle = '#fff5cf';
            skyCtx.beginPath();
            skyCtx.arc(mx, my, 9, 0, Math.PI * 2);
            skyCtx.fill();
            skyCtx.fillStyle = '#0d152a';
            skyCtx.beginPath();
            skyCtx.arc(mx + 4, my - 2, 8, 0, Math.PI * 2);
            skyCtx.fill();
          }
        }

        // Clip painted sky strictly to the exact window glass mask
        skyCtx.globalCompositeOperation = 'destination-in';
        skyCtx.drawImage(mask, 0, 0);
        skyCtx.globalCompositeOperation = 'source-over';

        ctx.drawImage(skyCanvas, x, y);
      }

      // 2. Room-wide atmospheric color grade matching the user's real time
      if (period === 'night') {
        ctx.fillStyle = 'rgba(14, 20, 44, 0.42)';
        ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
      } else if (period === 'evening') {
        ctx.fillStyle = 'rgba(24, 24, 48, 0.28)';
        ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
      } else if (period === 'dusk') {
        ctx.fillStyle = 'rgba(168, 92, 58, 0.14)';
        ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
      } else if (period === 'dawn') {
        ctx.fillStyle = 'rgba(72, 92, 138, 0.12)';
        ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
      }

      // 3. Cozy monitor & PC desk light spill when it's dark outside
      if (period === 'night' || period === 'evening') {
        const strength = period === 'night' ? 0.34 : 0.2;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        const monGlow = ctx.createRadialGradient(615, 290, 20, 615, 310, 310);
        monGlow.addColorStop(0, `rgba(218, 128, 185, ${strength})`);
        monGlow.addColorStop(0.55, `rgba(110, 145, 225, ${strength * 0.48})`);
        monGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = monGlow;
        ctx.fillRect(280, 30, 680, 560);

        const pcGlow = ctx.createRadialGradient(860, 295, 10, 860, 295, 165);
        pcGlow.addColorStop(0, `rgba(255, 220, 168, ${strength * 0.65})`);
        pcGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = pcGlow;
        ctx.fillRect(680, 120, 360, 350);

        ctx.restore();
      }
    };

    const drawAtmosphere = (ctx: CanvasRenderingContext2D, time: number) => {
      const period = getClockState().dayPeriod;
      const isNight = period === 'night' || period === 'evening';

      // Ambient dust motes tinted subtly to match time of day
      for (const m of dustRef.current) {
        const flicker = 0.65 + Math.sin(time * 2.2 + m.phase) * 0.35;
        ctx.fillStyle = isNight
          ? `rgba(182, 205, 255, ${m.alpha * 0.55 * flicker})`
          : `rgba(255, 250, 232, ${m.alpha * flicker})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle edge vignette to frame the illustrated diorama
      const vig = ctx.createRadialGradient(
        ROOM_WIDTH / 2,
        ROOM_HEIGHT * 0.5,
        440,
        ROOM_WIDTH / 2,
        ROOM_HEIGHT * 0.5,
        840
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, isNight ? 'rgba(8, 10, 20, 0.52)' : 'rgba(18, 12, 10, 0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const { cw, ch, scale, offsetX, offsetY } = getTransform();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }

      const p = playerRef.current;

      if (!pausedRef.current) {
        const k = keysRef.current;
        let ix = 0;
        let iy = 0;
        if (k['KeyW'] || k['ArrowUp']) iy -= 1;
        if (k['KeyS'] || k['ArrowDown']) iy += 1;
        if (k['KeyA'] || k['ArrowLeft']) ix -= 1;
        if (k['KeyD'] || k['ArrowRight']) ix += 1;

        if (ix !== 0 || iy !== 0) {
          p.moveTarget = null;
        }

        let moveX = ix;
        let moveY = iy;
        if (moveX === 0 && moveY === 0 && p.moveTarget) {
          const dx = p.moveTarget.x - p.x;
          const dy = p.moveTarget.y - p.y;
          const dist = Math.hypot(dx, dy);
          const stopDist = p.moveTarget.interact ? 46 : 10;
          if (dist <= stopDist) {
            const targetItem = p.moveTarget.interact;
            p.moveTarget = null;
            if (targetItem) {
              sound.playClick();
              onInteractRef.current(targetItem);
            }
          } else {
            moveX = dx / dist;
            moveY = dy / dist;
          }
        }

        const mag = Math.hypot(moveX, moveY);
        const targetVx = mag > 0 ? (moveX / mag) * 265 : 0;
        const targetVy = mag > 0 ? (moveY / mag) * 175 : 0;
        const accel = mag > 0 ? 15 : 13;
        p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
        p.vy += (targetVy - p.vy) * Math.min(1, accel * dt);

        const speed = Math.hypot(p.vx, p.vy);
        p.speed = speed;
        if (speed > 8) {
          const next = resolveCollisions(p.x + p.vx * dt, p.y + p.vy * dt);
          p.x = next.x;
          p.y = next.y;
          p.dirX = p.vx / speed;
          p.dirY = p.vy / speed;

          if (p.vy < -Math.abs(p.vx) * 0.95) {
            p.pose = 'back';
          } else if (Math.abs(p.vx) > Math.abs(p.vy) * 0.65) {
            p.pose = 'side';
            p.facing = p.vx >= 0 ? 1 : -1;
          } else {
            p.pose = 'front';
            if (Math.abs(p.vx) > 12) p.facing = p.vx >= 0 ? 1 : -1;
          }

          p.walkCycle += dt * (8 + speed * 0.02);
          if (speed > 90) {
            sound.playStep();
          }
        }

        p.reportCooldown -= dt;
        if (
          p.reportCooldown <= 0 &&
          (Math.abs(p.x - p.lastReportedX) > 12 || Math.abs(p.y - p.lastReportedY) > 12)
        ) {
          p.lastReportedX = p.x;
          p.lastReportedY = p.y;
          p.reportCooldown = 0.6;
          onPosRef.current(Math.round(p.x), Math.round(p.y));
        }
      }

      for (const m of dustRef.current) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.x < 120) m.x = 1200;
        if (m.y > 700) m.y = 80;
      }

      let nearest: RoomInteractable | null = null;
      let nearestDist = Infinity;
      if (!pausedRef.current) {
        for (const item of ROOM_INTERACTABLES) {
          const d = Math.hypot(p.x - item.x, p.y - item.y);
          if (d <= item.radius && d < nearestDist) {
            nearestDist = d;
            nearest = item;
          }
        }
      }
      activePromptRef.current = nearest;

      const nextPromptX = nearest
        ? Math.round(
            Math.max(
              offsetX + 95 * scale,
              Math.min(offsetX + (ROOM_WIDTH - 95) * scale, offsetX + nearest.markerX * scale)
            )
          )
        : 0;
      const nextPromptY = nearest
        ? Math.round(offsetY + Math.max(82, nearest.markerY - 34) * scale)
        : 0;
      const nextPromptKey = nearest ? `${nearest.id}:${nextPromptX}:${nextPromptY}` : '';
      if (nextPromptKey !== lastUiRef.current.promptKey) {
        lastUiRef.current.promptKey = nextPromptKey;
        if (nearest) {
          setPrompt({ item: nearest, screenX: nextPromptX, screenY: nextPromptY });
        } else {
          setPrompt(null);
        }
      }

      if (bubbleRef.current.text && bubbleRef.current.timer > 0) {
        bubbleRef.current.timer -= dt;
        const depthT = Math.max(
          0,
          Math.min(1, (p.y - WALK_BOUNDS.minY) / (WALK_BOUNDS.maxY - WALK_BOUNDS.minY))
        );
        const charH = 168 + depthT * 34;
        const bx = Math.round(offsetX + p.x * scale);
        const by = Math.round(offsetY + (p.y - charH - 18) * scale);
        const bKey = `${bubbleRef.current.text}:${bx}:${by}`;
        if (bKey !== lastUiRef.current.bubbleKey) {
          lastUiRef.current.bubbleKey = bKey;
          setBubblePos({ x: bx, y: by, text: bubbleRef.current.text });
        }
        if (bubbleRef.current.timer <= 0) {
          bubbleRef.current.text = null;
          lastUiRef.current.bubbleKey = '';
          setBubblePos(null);
        }
      } else if (lastUiRef.current.bubbleKey !== '') {
        lastUiRef.current.bubbleKey = '';
        setBubblePos(null);
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#140d0c';
        ctx.fillRect(0, 0, cw, ch);

        ctx.save();
        ctx.translate(offsetX, offsetY);
        ctx.scale(scale, scale);

        const bg = spritesRef.current.bg;
        if (bg) {
          ctx.drawImage(bg, 0, 0, ROOM_WIDTH, ROOM_HEIGHT);
        } else {
          ctx.fillStyle = '#33241e';
          ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
        }

        drawHelmut(ctx, elapsed);

        drawWindowAndTimeLighting(ctx, elapsed);
        drawInteractableHighlights(ctx, elapsed);
        drawAtmosphere(ctx, elapsed);

        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (pausedRef.current) return;
    sound.unlock();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const cw = container.clientWidth || ROOM_WIDTH;
    const ch = container.clientHeight || ROOM_HEIGHT;
    const scale = Math.min(cw / ROOM_WIDTH, ch / ROOM_HEIGHT);
    const offsetX = (cw - ROOM_WIDTH * scale) / 2;
    const offsetY = (ch - ROOM_HEIGHT * scale) / 2;

    const lx = (e.clientX - rect.left - offsetX) / scale;
    const ly = (e.clientY - rect.top - offsetY) / scale;

    let clickedItem: RoomInteractable | null = null;
    let bestD = Infinity;
    for (const item of ROOM_INTERACTABLES) {
      const d = Math.hypot(lx - item.clickX, ly - item.clickY);
      if (d < item.clickRadius && d < bestD) {
        bestD = d;
        clickedItem = item;
      }
    }

    if (clickedItem) {
      const dist = Math.hypot(
        playerRef.current.x - clickedItem.x,
        playerRef.current.y - clickedItem.y
      );
      if (dist <= clickedItem.radius) {
        sound.playClick();
        onInteractRef.current(clickedItem);
      } else {
        const clamped = clampToWalkPolygon(clickedItem.x, clickedItem.y);
        playerRef.current.moveTarget = {
          x: clamped.x,
          y: clamped.y,
          interact: clickedItem,
        };
      }
    } else {
      const target = clampToWalkPolygon(lx, ly);
      playerRef.current.moveTarget = { x: target.x, y: target.y };
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#140d0c]"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        className="block h-full w-full cursor-pointer touch-none"
      />

      {!assetsReady && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#140d0c]">
          <p className="font-display text-2xl font-bold text-[#f4e6d0]">
            Loading room…
          </p>
        </div>
      )}

      {prompt && !paused && (
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onInteract(prompt.item);
          }}
          style={{
            left: `${Math.max(120, Math.min((containerRef.current?.clientWidth || 1280) - 120, prompt.screenX))}px`,
            top: `${Math.max(78, prompt.screenY)}px`,
          }}
          className="animate-pop-in absolute z-20 flex -translate-x-1/2 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border-2 border-[#2b1e19] bg-[#fffdf8] px-3 py-1.5 text-sm font-semibold text-[#241915] shadow-[0_4px_0_#2b1e19] transition-transform hover:scale-105"
        >
          <span className="font-mono-ui inline-flex h-5 w-5 items-center justify-center rounded border border-[#2b1e19] bg-[#4a6885] text-xs font-bold text-[#fdfaf5]">
            E
          </span>
          <span>
            {prompt.item.promptVerb} · {prompt.item.label}
          </span>
        </button>
      )}

      {bubblePos && !paused && (
        <div
          style={{
            left: `${Math.max(140, Math.min((containerRef.current?.clientWidth || 1280) - 140, bubblePos.x))}px`,
            top: `${Math.max(76, bubblePos.y)}px`,
          }}
          className="animate-pop-in pointer-events-none absolute z-20 max-w-[270px] -translate-x-1/2 rounded-lg border-2 border-[#2b1e19] bg-[#fffdf8] px-3.5 py-2 text-center text-xs font-semibold leading-snug text-[#241915] shadow-[0_4px_0_rgba(36,25,21,0.3)]"
        >
          {bubblePos.text}
        </div>
      )}
    </div>
  );
}
