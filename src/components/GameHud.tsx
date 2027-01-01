import { Volume2, VolumeX } from 'lucide-react';

interface GameHudProps {
  muted: boolean;
  onToggleMute: () => void;
}

export function GameHud({ muted, onToggleMute }: GameHudProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-end p-4">
      <div className="pointer-events-auto flex items-center">
        <button
          type="button"
          onClick={onToggleMute}
          className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-[#2b1e19] bg-[#fffdf8]/92 p-2 text-[#241915] shadow-[0_3px_0_rgba(36,25,21,0.22)] transition-transform hover:-translate-y-0.5"
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        >
          {muted ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
