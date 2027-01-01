import { useEffect, useRef, useState } from 'react';
import { sound } from '../game/audio';

interface FireworksFinaleProps {
  onExit: () => void;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  vx: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
  flicker: boolean;
}

const PALETTES = [
  ['#ffe399', '#ffbe5c', '#fff6dc'],
  ['#ff9eb8', '#ff6495', '#ffe1eb'],
  ['#8be2ff', '#48bfff', '#dff7ff'],
  ['#d8b4ff', '#a875ff', '#f3e8ff'],
  ['#a8ffdb', '#5ee6b8', '#ffffff'],
];

/**
 * Celebratory full-screen fireworks finale that runs regardless of real-world day or night,
 * softly dimming the room so colorful bursts glow vibrantly before revealing the final thank-you.
 */
export function FireworksFinale({ onExit }: FireworksFinaleProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    const msgTimer = window.setTimeout(() => {
      setShowMessage(true);
    }, 2400);
    return () => window.clearTimeout(msgTimer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let launchCooldown = 0.15;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const launchRocket = (customX?: number) => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      rockets.push({
        x: customX ?? w * (0.14 + Math.random() * 0.72),
        y: h + 16,
        vx: (Math.random() - 0.5) * 48,
        vy: -(h * (0.62 + Math.random() * 0.24)),
        targetY: h * (0.14 + Math.random() * 0.34),
        color: palette[0],
        trail: [],
      });
    };

    const explode = (x: number, y: number) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const count = 64 + Math.floor(Math.random() * 34);
      const isHeartOrRing = Math.random() < 0.26;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        let speed = 90 + Math.random() * 195;
        if (isHeartOrRing) {
          speed = 165 + (Math.random() - 0.5) * 26;
        }
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[i % palette.length],
          life: 0,
          maxLife: 1.45 + Math.random() * 1.15,
          size: 1.8 + Math.random() * 2.2,
          flicker: Math.random() < 0.45,
        });
      }

      // Inner bright core glitter burst
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 25 + Math.random() * 70;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          color: '#fffdf5',
          life: 0,
          maxLife: 0.9 + Math.random() * 0.65,
          size: 1.5 + Math.random() * 1.5,
          flicker: true,
        });
      }
    };

    // Immediate welcoming salvo!
    launchRocket(window.innerWidth * 0.28);
    launchRocket(window.innerWidth * 0.72);
    window.setTimeout(() => launchRocket(window.innerWidth * 0.5), 320);

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;

      // Soft translucent fade creates luminous trailing streaks while letting dimmed room glow through
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(10, 14, 28, 0.22)';
      ctx.fillRect(0, 0, w, h);

      launchCooldown -= dt;
      if (launchCooldown <= 0) {
        launchRocket();
        if (Math.random() < 0.35) {
          launchRocket();
        }
        launchCooldown = 0.55 + Math.random() * 0.7;
      }

      ctx.globalCompositeOperation = 'lighter';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 120 * dt;

        // Draw rising tail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.globalAlpha = ((t + 1) / r.trail.length) * 0.7;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.8 + (t / r.trail.length) * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff9eb';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -40) {
          explode(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const progress = s.life / s.maxLife;
        s.vx *= Math.pow(0.28, dt);
        s.vy *= Math.pow(0.32, dt);
        s.vy += 95 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        let alpha = Math.max(0, 1 - Math.pow(progress, 1.55));
        if (s.flicker && Math.random() < 0.35) alpha *= 0.45;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - progress * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="absolute inset-0 z-[70] flex items-center justify-center bg-[#090d1c]/72 backdrop-blur-[2px]">
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      <div
        className={`relative z-10 flex flex-col items-center px-6 text-center transition-all duration-1000 ease-out ${
          showMessage
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <h2
          className="font-title text-[30px] font-semibold tracking-[0.08em] text-[#fff8e8] sm:text-[42px]"
          style={{
            textShadow:
              '0 0 28px rgba(255, 214, 130, 0.55), 0 4px 18px rgba(0, 0, 0, 0.78)',
          }}
        >
          Thank you for this year
        </h2>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onExit();
          }}
          className="mt-9 cursor-pointer rounded-full border border-[#ffe8ba]/55 bg-[#12182d]/68 px-9 py-2.5 text-[12px] font-semibold tracking-[0.22em] text-[#fff7e6] uppercase backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.48)] transition-all hover:scale-[1.03] hover:border-[#fff3d6] hover:bg-[#1a223f]/82 active:scale-[0.98]"
        >
          Exit
        </button>
      </div>
    </div>
  );
}
