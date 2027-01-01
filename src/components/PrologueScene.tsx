import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  ChevronLeft,
  Circle,
  ExternalLink,
  Languages,
  Mic,
  MoreHorizontal,
  Phone,
  Signal,
  Square,
  Wifi,
} from 'lucide-react';
import { sound } from '../game/audio';
import { useSystemClock } from '../game/clock';
import type { ChatMessage } from '../game/types';
import {
  CleanPortrait,
  getHelmutPortraitUrl,
  getKarinaPhonePortraitUrl,
} from './CleanPortrait';

interface PrologueSceneProps {
  messages: ChatMessage[];
  onComplete: () => void;
}

function extractMessageUrl(text: string): { body: string; url: string | null } {
  const match = text.match(/https?:\/\/\S+/i);
  if (!match) return { body: text, url: null };
  const url = match[0];
  const body = text.replace(url, '').trim();
  return { body, url };
}

export function PrologueScene({ messages, onComplete }: PrologueSceneProps) {
  const clock = useSystemClock();
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (visibleCount >= messages.length) return;
    const delay = visibleCount === 0 ? 400 : 850;
    const timer = window.setTimeout(() => {
      setVisibleCount((c) => c + 1);
      sound.playMessagePing();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [visibleCount, messages.length]);

  const allShown = visibleCount >= messages.length;

  return (
    <div className="paper-grain relative flex h-full w-full items-center justify-center overflow-hidden bg-[#120c0b] p-3 sm:p-6">
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(38, 184, 207, 0.14) 0%, rgba(18, 12, 11, 0.95) 68%)',
        }}
      />

      {/* Samsung Galaxy phone frame running Tandem */}
      <div className="animate-fade-up relative z-10 flex h-[min(700px,94%)] w-full max-w-[392px] flex-col overflow-hidden rounded-[34px] border-[6px] border-[#1f1f24] bg-[#f7f6f3] shadow-[0_0_0_2px_#3f3f46,0_26px_64px_rgba(0,0,0,0.85)]">
        {/* Samsung One UI light status bar + punch-hole camera */}
        <div className="relative flex shrink-0 items-center justify-between bg-white px-5 pt-2.5 pb-1.5 text-[11px] font-semibold text-[#18181b]">
          <span className="font-mono-ui">{clock.time24}</span>

          <span
            aria-hidden="true"
            className="absolute left-1/2 top-2.5 h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-[#2c2c34] bg-[#050507]"
          />

          <div className="flex items-center gap-1.5 text-[#18181b]">
            <Wifi className="h-3.5 w-3.5" />
            <Signal className="h-3.5 w-3.5" />
            <span className="font-mono-ui rounded-full bg-[#18181b] px-1.5 py-0.2 text-[10px] font-bold text-white">
              84
            </span>
          </div>
        </div>

        {/* Tandem chat header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#e9e7e2] bg-white px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <ArrowLeft className="h-5 w-5 text-[#1f1f1f]" strokeWidth={2} aria-hidden="true" />
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#e3e1dc] bg-[#f4e7d3]">
              <CleanPortrait
                src={getKarinaPhonePortraitUrl()}
                alt="Karina"
                className="h-full w-full"
              />
            </div>
            <div>
              <h2 className="text-[15px] font-bold leading-tight text-[#1a1a1c]">
                Karina
              </h2>
              <p className="text-[11px] text-[#757470]">{clock.dateTandem}</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 text-[#1f1f1f]">
            <Phone className="h-[19px] w-[19px]" strokeWidth={1.8} aria-hidden="true" />
            <MoreHorizontal className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </div>
        </div>

        {/* Tandem light warm-offwhite chat canvas */}
        <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto bg-[#f7f6f3] px-3.5 py-3">
          <div className="my-0.5 self-center rounded-full bg-[#e9e7e2] px-3 py-0.5 text-[10.5px] font-medium text-[#656460]">
            {clock.dateWeekdayShort} · Tandem
          </div>

          {messages.slice(0, visibleCount).map((m, idx) => {
            const isHelmut = m.sender === 'helmut';
            const { body, url } = extractMessageUrl(m.text);

            if (isHelmut) {
              return (
                <div
                  key={m.id}
                  className="animate-fade-up flex max-w-[88%] items-end gap-1.5 self-end"
                >
                  <div className="flex flex-col items-end">
                    <div className="rounded-[20px] rounded-br-[6px] bg-[#26b8cf] px-4 py-2.5 text-[13.5px] leading-snug text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
                      <p className="whitespace-pre-line">{m.text}</p>
                    </div>
                    <span className="font-mono-ui mt-0.5 px-1.5 text-[9.5px] text-[#8a8984]">
                      {m.time || clock.time24}
                    </span>
                  </div>
                  <div className="mb-4 h-6 w-6 shrink-0 overflow-hidden rounded-full border border-[#dcdad4] bg-[#f4e7d3] shadow-xs">
                    <CleanPortrait
                      src={getHelmutPortraitUrl('neutral')}
                      alt="Helmut"
                      className="h-full w-full"
                    />
                  </div>
                </div>
              );
            }

            return (
              <div
                key={m.id}
                className="animate-fade-up flex max-w-[86%] flex-col self-start"
              >
                {url ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onComplete();
                    }}
                    className="group cursor-pointer rounded-[20px] rounded-bl-[6px] bg-[#e9e8e4] px-4 py-2.5 text-left text-[13.5px] leading-snug text-[#1c1c1e] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#e1e9ec]"
                  >
                    {body && <p className="whitespace-pre-line">{body}</p>}
                    <div className="mt-2 flex items-center gap-1.5 rounded-xl border border-[#26b8cf]/35 bg-white px-3 py-2 text-[12px] font-semibold text-[#137c8e] underline decoration-[#26b8cf]/50 underline-offset-2 group-hover:border-[#26b8cf] group-hover:text-[#0f6473]">
                      <span className="min-w-0 break-all">{url}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </div>
                    <p className="mt-1 text-[10.5px] text-[#757470]">
                      Tap to open on your PC
                    </p>
                  </button>
                ) : (
                  <div className="rounded-[20px] rounded-bl-[6px] bg-[#e9e8e4] px-4 py-2.5 text-[13.5px] leading-snug text-[#1c1c1e] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                    <p className="whitespace-pre-line">{m.text}</p>
                  </div>
                )}
                <span className="font-mono-ui mt-0.5 px-1.5 text-[9.5px] text-[#8a8984]">
                  {m.time || (idx === 0 ? clock.prevMinute24 : clock.time24)}
                </span>
              </div>
            );
          })}

          {!allShown && (
            <p
              className={`px-1 text-xs font-medium text-[#757470] ${
                messages[visibleCount]?.sender === 'helmut' ? 'self-end text-right' : 'self-start'
              }`}
            >
              {messages[visibleCount]?.sender === 'helmut'
                ? 'Helmut is typing…'
                : 'Karina is typing…'}
            </p>
          )}
        </div>

        {/* Bottom action: just Go to Room button (no Helmut reply choices) */}
        <div className="shrink-0 border-t border-[#e9e7e2] bg-white">
          <div className="flex justify-center px-3 pt-2.5 pb-2">
            {!allShown ? (
              <button
                type="button"
                onClick={() => setVisibleCount(messages.length)}
                className="cursor-pointer rounded-full border border-[#d9d7d0] bg-[#f7f6f3] px-4 py-1.5 text-xs font-medium text-[#52514d] transition-colors hover:border-[#26b8cf] hover:text-[#168496]"
              >
                Show all messages
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onComplete();
                }}
                className="w-full cursor-pointer whitespace-nowrap rounded-full bg-[#26b8cf] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1fa1b6]"
              >
                Go to Room
              </button>
            )}
          </div>

          {/* Tandem signature composer strip */}
          <div
            aria-hidden="true"
            className="flex items-center gap-2.5 px-3.5 pt-1 pb-2 text-[#8c8b87]"
          >
            <Camera className="h-5 w-5 shrink-0" strokeWidth={1.8} />
            <div className="flex flex-1 items-center justify-between rounded-full border border-[#dfddd7] bg-[#fbfbfa] py-1.5 pl-3.5 pr-2">
              <span className="text-[12.5px] text-[#a6a5a0]">
                Type your message
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ecebe7] text-[#6d6c68]">
                <Languages className="h-3.5 w-3.5" strokeWidth={1.8} />
              </span>
            </div>
            <Mic className="h-5 w-5 shrink-0" strokeWidth={1.8} />
          </div>
        </div>

        {/* Classic Samsung 3-button light navigation bar */}
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center justify-around border-t border-[#ecebe7] bg-white py-2.5 text-[#5c5b57]"
        >
          <Square className="h-3.5 w-3.5 rotate-90" />
          <Circle className="h-3.5 w-3.5" />
          <ChevronLeft className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
