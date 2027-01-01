import { Maximize2, Minus, Shield, X } from 'lucide-react';
import { sound } from '../game/audio';

interface RainbowSixModalProps {
  onClose: () => void;
}

/** Crisp Rainbow Six Siege shortcut badge icon */
export function RainbowSixIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="7" fill="#14181f" stroke="#535d6e" strokeWidth="1.2" />
      <text
        x="20"
        y="27"
        textAnchor="middle"
        fill="#f3f5f8"
        fontFamily="Impact, Arial Black, sans-serif"
        fontSize="21"
        fontWeight="900"
        letterSpacing="-1"
      >
        R6
      </text>
      <circle cx="23.4" cy="21.4" r="2.2" fill="#e5a93c" />
    </svg>
  );
}

export function RainbowSixModal({ onClose }: RainbowSixModalProps) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="animate-fade-up absolute inset-x-3 top-3 bottom-14 z-20 mx-auto flex max-w-4xl flex-col overflow-hidden rounded-[10px] border border-white/15 bg-[#0f1318] text-white shadow-[0_24px_60px_rgba(0,0,0,0.82)] sm:inset-x-6 sm:top-4 sm:bottom-15"
    >
      {/* Windows 11 Dark Title Bar (flush buttons) */}
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-white/10 bg-[#171c24] pl-3 text-[11.5px] text-[#dce2ec]">
        <div className="flex items-center gap-2 font-medium">
          <RainbowSixIcon className="h-4 w-4" />
          <span>Tom Clancy&apos;s Rainbow Six® Siege</span>
        </div>
        <div className="flex h-full items-stretch self-stretch">
          <button
            type="button"
            onClick={onClose}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#b0b8c5] hover:bg-white/10 hover:text-white"
            aria-label="Minimize"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => sound.playClick()}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#b0b8c5] hover:bg-white/10 hover:text-white"
            aria-label="Maximize"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#b0b8c5] hover:bg-[#c42b1c] hover:text-white"
            aria-label="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Playful denial message with Close button only */}
      <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-[#101620] via-[#1c2633] to-[#0d1117] px-6 text-center select-none">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-[#e5a93c]/40 bg-[#141b26] shadow-[0_0_24px_rgba(229,169,60,0.2)]">
          <Shield className="h-9 w-9 text-[#e5a93c]" />
        </div>
        <h2 className="mt-5 max-w-md text-2xl font-bold leading-snug tracking-tight text-white sm:text-[26px]">
          Did you really think you were going to play R6 here?
        </h2>
        <p className="font-mono-ui mt-2.5 text-xs tracking-wide text-[#9aa8bb]">
          Nice try, Helmut.
        </p>
        <div className="mt-7 flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="cursor-pointer rounded-[5px] bg-[#2a7fe5] px-7 py-2 text-[11.5px] font-bold tracking-[0.14em] text-white uppercase shadow-[0_8px_24px_rgba(42,127,229,0.4)] transition-colors hover:bg-[#3b8ef0]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
