import { useMemo, useState } from 'react';
import { Minus, Square, X } from 'lucide-react';
import { sound } from '../game/audio';

interface TitleScreenProps {
  onContinue: () => void;
}

function buildStream(seed: number, length: number): string {
  const glyphs = ['0', '1', '0', '1', '·', '0', '1'];
  let out = '';
  for (let i = 0; i < length; i++) {
    out += glyphs[(seed * 17 + i * 31 + ((i * i) % 13)) % glyphs.length] + '\n';
  }
  return out;
}

export function TitleScreen({ onContinue }: TitleScreenProps) {
  const [pointer, setPointer] = useState({ x: 50, y: 48 });

  // Two layered drifting binary/dot streams for parallax terminal depth
  const columns = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 3.65 + 0.8).toFixed(2)}%`,
        duration: 12 + (i % 7) * 2.8,
        delay: -(i * 1.9),
        opacity: i % 3 === 0 ? 0.14 : 0.065,
        text: buildStream(i + 5, 16 + (i % 5) * 4),
        isBright: i % 5 === 0,
      })),
    []
  );

  // Subtle decorative horizontal signal bars behind the frame (zero text)
  const bars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        height: 18 + Math.round(Math.abs(Math.sin(i * 0.72)) * 52),
        opacity: 0.14 + Math.abs(Math.cos(i * 0.55)) * 0.22,
      })),
    []
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#06090f]"
      style={{
        backgroundImage: `radial-gradient(circle 420px at ${pointer.x}% ${pointer.y}%, rgba(62, 168, 206, 0.14) 0%, transparent 65%), radial-gradient(ellipse 72% 58% at 50% 42%, #111c29 0%, #090e15 58%, #04070b 100%)`,
      }}
    >
      {/* Subtle 3D perspective wireframe floor horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-20%] bottom-[-6%] h-[52%] overflow-hidden opacity-45"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 38%, black 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 38%, black 100%)',
        }}
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'linear-gradient(rgba(108, 205, 232, 0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(108, 205, 232, 0.24) 1px, transparent 1px)',
            backgroundSize: '46px 46px',
            transform: 'perspective(460px) rotateX(66deg)',
            transformOrigin: '50% 100%',
          }}
        />
      </div>

      {/* Horizon glow line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[38%] h-[1px] bg-gradient-to-r from-transparent via-[#6ecbe4]/45 to-transparent shadow-[0_0_24px_rgba(110,203,228,0.5)]"
      />

      {/* Ambient drifting binary columns */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {columns.map((col) => (
          <pre
            key={col.id}
            className={`animate-binary-rain font-mono-ui absolute top-0 m-0 select-none text-[11.5px] leading-[1.7] tracking-widest ${
              col.isBright ? 'text-[#9ce4f5]' : 'text-[#5cb4cf]'
            }`}
            style={{
              left: col.left,
              opacity: col.opacity,
              animationDuration: `${col.duration}s`,
              animationDelay: `${col.delay}s`,
            }}
          >
            {col.text}
          </pre>
        ))}
      </div>

      {/* Concentric subtle orbital HUD rings behind the terminal window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute flex items-center justify-center"
      >
        <div className="h-[340px] w-[340px] rounded-full border border-[#72cee6]/12 sm:h-[460px] sm:w-[460px]" />
        <div className="absolute h-[260px] w-[260px] rounded-full border border-dashed border-[#72cee6]/14 sm:h-[360px] sm:w-[360px]" />
      </div>

      {/* Whisper-faint CRT scanlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-22"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px)',
        }}
      />

      {/* Soft center vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 44% at 50% 50%, rgba(6, 10, 16, 0.52) 0%, rgba(4, 7, 11, 0.8) 100%)',
        }}
      />

      {/* Framing terminal corner brackets */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-5 sm:inset-9">
        <span className="absolute top-0 left-0 h-6 w-6 border-t border-l border-[#7cc8db]/38" />
        <span className="absolute top-0 right-0 h-6 w-6 border-t border-r border-[#7cc8db]/38" />
        <span className="absolute bottom-0 left-0 h-6 w-6 border-b border-l border-[#7cc8db]/38" />
        <span className="absolute bottom-0 right-0 h-6 w-6 border-b border-r border-[#7cc8db]/38" />
      </div>

      {/* Floating minimalist Windows 11 command-line window — ONLY "For Helmut" and "Continue" */}
      <div className="animate-fade-up relative z-10 w-[min(560px,90vw)] overflow-hidden rounded-[8px] border border-[#7cc8db]/26 bg-[#0b121b]/82 shadow-[0_0_60px_rgba(45,155,190,0.14),0_28px_70px_rgba(0,0,0,0.78)] backdrop-blur-md">
        {/* Windows 11 title bar with terminal glyph on left and caption buttons on right */}
        <div
          aria-hidden="true"
          className="flex h-8 items-stretch justify-between border-b border-[#7cc8db]/15 bg-[#111924]/92 pl-3"
        >
          <div className="flex items-center">
            <span className="font-mono-ui flex h-4 w-5 items-center justify-center rounded-[2px] border border-[#7cc8db]/35 bg-[#090f17] text-[9px] font-bold leading-none text-[#7cc8db]/85">
              &gt;_
            </span>
          </div>
          <div className="flex items-stretch text-[#9fb2c2]">
            <span className="flex w-10 items-center justify-center">
              <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
            </span>
            <span className="flex w-10 items-center justify-center">
              <Square className="h-2.5 w-2.5" strokeWidth={1.8} />
            </span>
            <span className="flex w-10 items-center justify-center">
              <X className="h-3.5 w-3.5" strokeWidth={1.6} />
            </span>
          </div>
        </div>

        {/* Centerpiece body */}
        <div className="relative flex flex-col items-center px-6 pt-12 pb-11 text-center sm:px-10 sm:pt-14 sm:pb-12">
          {/* Subtle decorative waveform silhouette underneath title */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-6 flex h-12 items-end justify-center gap-1.5 opacity-25"
          >
            {bars.map((b) => (
              <span
                key={b.id}
                className="w-[3px] rounded-t-full bg-[#7cc8db]"
                style={{ height: `${b.height}%`, opacity: b.opacity }}
              />
            ))}
          </div>

          <h1
            className="font-mono-ui relative flex items-baseline justify-center text-[clamp(2.2rem,6vw,3.9rem)] font-medium leading-none tracking-[0.04em] text-[#f0f6fa]"
            style={{
              textWrap: 'balance',
              textShadow:
                '0 0 32px rgba(124, 200, 219, 0.35), 0 2px 12px rgba(0, 0, 0, 0.9)',
            }}
          >
            <span>For Helmut</span>
            <span
              aria-hidden="true"
              className="animate-term-cursor ml-2 inline-block h-[0.12em] w-[0.52em] translate-y-[0.04em] bg-[#7cc8db] shadow-[0_0_14px_rgba(124,200,219,0.85)]"
            />
          </h1>

          <span
            aria-hidden="true"
            className="mt-7 mb-8 block h-[1px] w-24 bg-gradient-to-r from-transparent via-[#7cc8db]/65 to-transparent"
          />

          <button
            type="button"
            onClick={() => {
              sound.unlock();
              sound.playClick();
              onContinue();
            }}
            className="font-mono-ui cursor-pointer whitespace-nowrap rounded-[5px] border border-[#7cc8db]/55 bg-[#122030]/90 px-11 py-3 text-[13px] font-medium tracking-[0.24em] text-[#eef6fb] uppercase shadow-[0_0_20px_rgba(124,200,219,0.12),0_10px_28px_rgba(0,0,0,0.45)] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#a9e6f6] hover:bg-[#193047] hover:text-white hover:shadow-[0_0_30px_rgba(124,200,219,0.3),0_12px_30px_rgba(0,0,0,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7cc8db] active:translate-y-0"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
