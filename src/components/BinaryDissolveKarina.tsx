import { useEffect, useRef } from 'react';

interface BinaryDissolveKarinaProps {
  src: string;
  onComplete?: () => void;
}

interface BitParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  bit: '0' | '1';
  startDelay: number;
  life: number;
  size: number;
  trail: boolean;
}

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  char: '0' | '1';
  alpha: number;
  size: number;
}

/**
 * Full-terminal disintegration of confused pixel-art Karina:
 * RGB chromatic glitch tears -> full-window pulsing shockwave rings ->
 * bottom-to-top dissolve into glowing cyan, white, and rose 1s and 0s
 * flying across the entire terminal window into digital rain.
 */
export function BinaryDissolveKarina({
  src,
  onComplete,
}: BinaryDissolveKarinaProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = Math.max(420, Math.round(canvas.clientWidth || 760));
    const H = Math.max(320, Math.round(canvas.clientHeight || 480));
    canvas.width = W;
    canvas.height = H;

    const img = new Image();
    img.src = src;

    let rafId = 0;
    let cancelled = false;

    const startAnimation = () => {
      if (cancelled) return;

      // Sample onto a chunky 44x44 retro grid
      const GRID = 44;
      const off = document.createElement('canvas');
      off.width = GRID;
      off.height = GRID;
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.imageSmoothingEnabled = false;
      octx.drawImage(img, 0, 0, GRID, GRID);
      const imgData = octx.getImageData(0, 0, GRID, GRID).data;

      const spriteSize = Math.min(250, Math.round(Math.min(W * 0.42, H * 0.56)));
      const offsetX = Math.floor((W - spriteSize) / 2);
      const offsetY = Math.floor((H - spriteSize) / 2) - 18;
      const centerX = W / 2;
      const centerY = offsetY + spriteSize / 2;
      const cell = spriteSize / GRID;

      const particles: BitParticle[] = [];
      const spreadScale = Math.max(1.35, Math.min(2.6, Math.hypot(W, H) / 480));

      for (let gy = 0; gy < GRID; gy++) {
        for (let gx = 0; gx < GRID; gx++) {
          const i = (gy * GRID + gx) * 4;
          const r = imgData[i];
          const g = imgData[i + 1];
          const b = imgData[i + 2];
          if (r < 24 && g < 24 && b < 24) continue;

          const px = offsetX + gx * cell;
          const py = offsetY + gy * cell;
          const normY = 1 - gy / GRID;
          const distFromCenter = Math.hypot(gx / GRID - 0.5, gy / GRID - 0.5);
          // Sweep upward from bottom & outer edges for emotional pacing
          const startDelay =
            2100 + normY * 2550 + (0.7 - distFromCenter) * 400 + Math.random() * 880;
          const angle = Math.atan2(gy - GRID * 0.48, gx - GRID * 0.5);
          const radialBoost = (0.7 + Math.random() * 2.1) * spreadScale;

          particles.push({
            x: px,
            y: py,
            vx:
              Math.cos(angle) * radialBoost * 1.15 +
              (gx / GRID - 0.5) * 1.9 * spreadScale +
              (Math.random() - 0.5) * 1.1,
            vy:
              Math.sin(angle) * radialBoost * 0.72 -
              (0.45 + Math.random() * 1.45) * (spreadScale * 0.72),
            color: `rgb(${r},${g},${b})`,
            bit: Math.random() > 0.5 ? '1' : '0',
            startDelay,
            life: 2600 + Math.random() * 1500,
            size: Math.max(9, Math.round(cell * (1.45 + Math.random() * 0.85))),
            trail: Math.random() < 0.34,
          });
        }
      }

      // Full-terminal ambient binary snow/rain
      const rainCount = Math.max(72, Math.round((W * H) / 4200));
      const rainDrops: RainDrop[] = Array.from({ length: rainCount }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        speed: 0.55 + Math.random() * 1.75,
        char: Math.random() > 0.5 ? '1' : '0',
        alpha: 0.1 + Math.random() * 0.28,
        size: 10 + Math.floor(Math.random() * 6),
      }));

      const maxRingRadius = Math.hypot(W, H) * 0.56;
      const t0 = performance.now();
      const totalDuration = 8200;

      const frame = (now: number) => {
        if (cancelled) return;
        const elapsed = now - t0;
        const collapseT = Math.max(0, Math.min(1, (elapsed - 1600) / 5600));
        const fadeOut = 1 - Math.max(0, (elapsed - 6600) / 1600);

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(10, 10, 13, 0.88)';
        ctx.fillRect(0, 0, W, H);

        // Full-terminal radial glow behind Karina
        const glowRadius = Math.min(W, H) * (0.34 + collapseT * 0.42);
        const glow = ctx.createRadialGradient(
          centerX,
          centerY,
          16,
          centerX,
          centerY,
          glowRadius
        );
        const pulseA = 0.18 + Math.sin(elapsed * 0.008) * 0.07 + collapseT * 0.2;
        glow.addColorStop(0, `rgba(96, 205, 255, ${Math.max(0, pulseA * fadeOut)})`);
        glow.addColorStop(0.5, `rgba(218, 96, 134, ${Math.max(0, pulseA * 0.42 * fadeOut)})`);
        glow.addColorStop(1, 'rgba(10, 10, 13, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        // Full-terminal falling binary rain
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let r = 0; r < rainDrops.length; r++) {
          const d = rainDrops[r];
          d.y += d.speed * (1 + collapseT * 2.3);
          if (d.y > H + 16) {
            d.y = -16;
            d.x = Math.random() * W;
          }
          const a = d.alpha * (0.24 + collapseT * 1.15) * (1 - Math.max(0, (elapsed - 7100) / 1100));
          if (a <= 0.01) continue;
          ctx.fillStyle = r % 5 === 0 ? '#f08db4' : '#60cdff';
          ctx.globalAlpha = Math.min(0.48, a);
          ctx.font = `600 ${d.size}px "JetBrains Mono", ui-monospace, monospace`;
          ctx.fillText(
            Math.floor(elapsed / 180 + r) % 2 === 0
              ? d.char
              : d.char === '1'
                ? '0'
                : '1',
            d.x,
            d.y
          );
        }
        ctx.globalAlpha = 1;

        // Expanding shockwave rings spanning the entire terminal
        for (const ringStart of [1850, 2900, 4200, 5600]) {
          const rt = (elapsed - ringStart) / 1700;
          if (rt > 0 && rt < 1) {
            ctx.save();
            ctx.strokeStyle =
              ringStart % 200 === 0
                ? `rgba(240, 141, 180, ${(1 - rt) * 0.42})`
                : `rgba(110, 212, 255, ${(1 - rt) * 0.52})`;
            ctx.lineWidth = 2.6 * (1 - rt) + 0.6;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 26 + rt * maxRingRadius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Panic shake right before breaking apart
        const shakeAmp =
          elapsed < 2100
            ? (elapsed / 2100) * 3.8
            : Math.max(0.8, 3.8 * (1 - Math.min(1, (elapsed - 2100) / 4200)));
        const jx = (Math.random() - 0.5) * shakeAmp * 2;
        const jy = (Math.random() - 0.5) * shakeAmp * 1.4;

        // Chromatic RGB ghost silhouette + horizontal glitch tears
        const isGlitchBurst =
          elapsed > 1400 && elapsed < 5900 && Math.sin(elapsed * 0.031) > 0.72;
        const rgbSplit = isGlitchBurst ? 6 + Math.random() * 8 : 0;
        const tearBandY = isGlitchBurst ? Math.random() * spriteSize + offsetY : -999;
        const tearShift = isGlitchBurst ? (Math.random() - 0.5) * 26 : 0;

        for (let k = 0; k < particles.length; k++) {
          const p = particles[k];
          if (elapsed < p.startDelay) {
            const bandOffset = Math.abs(p.y - tearBandY) < 10 ? tearShift : 0;
            const drawX = Math.round(p.x + jx + bandOffset);
            const drawY = Math.round(p.y + jy);

            if (isGlitchBurst && k % 3 === 0) {
              ctx.globalAlpha = 0.36;
              ctx.fillStyle = '#38d9ff';
              ctx.fillRect(drawX - rgbSplit, drawY, Math.ceil(cell), Math.ceil(cell));
              ctx.fillStyle = '#ff5c93';
              ctx.fillRect(drawX + rgbSplit, drawY, Math.ceil(cell), Math.ceil(cell));
              ctx.globalAlpha = 1;
            }

            ctx.fillStyle = p.color;
            ctx.fillRect(drawX, drawY, Math.ceil(cell), Math.ceil(cell));
          } else {
            const dt = elapsed - p.startDelay;
            const progress = dt / p.life;
            if (progress >= 1) continue;

            // Outward full-terminal burst drifting across the entire console
            const burst = 1 - Math.pow(1 - Math.min(1, progress * 1.25), 2);
            const curX = p.x + p.vx * (dt * 0.048 + burst * 28);
            const curY = p.y + p.vy * (dt * 0.046 + burst * 24);
            const alpha = Math.max(0, 1 - Math.pow(progress, 1.38));

            const bitChar =
              Math.floor(dt / 130 + k) % 2 === 0
                ? p.bit
                : p.bit === '1'
                  ? '0'
                  : '1';

            if (p.trail && progress > 0.06 && progress < 0.85) {
              ctx.globalAlpha = alpha * 0.28;
              ctx.fillStyle = k % 5 === 0 ? '#f48fb1' : '#60cdff';
              ctx.font = `700 ${p.size}px "JetBrains Mono", ui-monospace, monospace`;
              ctx.fillText(
                bitChar,
                curX - p.vx * 11 + cell / 2,
                curY - p.vy * 11 + cell / 2
              );
            }

            if (progress < 0.22) {
              ctx.fillStyle = p.color;
            } else if (progress < 0.58) {
              ctx.fillStyle =
                k % 7 === 0 ? '#f08db4' : k % 3 === 0 ? '#92e1ff' : '#ffffff';
            } else {
              ctx.fillStyle = k % 6 === 0 ? '#c9789d' : '#58c7ff';
            }

            ctx.globalAlpha = alpha;
            ctx.font = `700 ${p.size}px "JetBrains Mono", ui-monospace, monospace`;
            ctx.fillText(bitChar, curX + cell / 2, curY + cell / 2);
            ctx.globalAlpha = 1;
          }
        }

        // Subtle CRT horizontal scanline overlay across the entire terminal
        ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
        for (let sy = 0; sy < H; sy += 4) {
          ctx.fillRect(0, sy, W, 1);
        }

        if (elapsed < totalDuration) {
          rafId = window.requestAnimationFrame(frame);
        } else if (!completedRef.current) {
          completedRef.current = true;
          onComplete?.();
        }
      };

      rafId = window.requestAnimationFrame(frame);
    };

    if (img.complete && img.naturalWidth > 0) {
      startAnimation();
    } else {
      img.onload = startAnimation;
      img.onerror = () => {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete?.();
        }
      };
    }

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [src, onComplete]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-label="Confused pixel Karina dissolving across the terminal into binary"
    />
  );
}
