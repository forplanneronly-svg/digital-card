import {
  CheckCircle2,
  ChevronDown,
  Gift,
  LogOut,
  Send,
  Star,
} from 'lucide-react';

interface StickyNoteCardProps {
  status: 'TO DO' | 'IN PROGRESS' | 'DONE';
  title: string;
  author?: string;
  rewardText: string;
  rewardIcon: 'star' | 'gift';
  actionLabel?: string;
  bgClass: string;
  badgeBgClass: string;
  rotateClass: string;
}

function StickyNoteCard({
  status,
  title,
  author,
  rewardText,
  rewardIcon,
  actionLabel,
  bgClass,
  badgeBgClass,
  rotateClass,
}: StickyNoteCardProps) {
  return (
    <div
      className={`flex w-full max-w-[146px] flex-col gap-1.5 rounded-[4px] p-2.5 text-[#18181b] shadow-[0_12px_24px_rgba(0,0,0,0.45)] ${bgClass} ${rotateClass}`}
    >
      <span className="text-[7.5px] font-bold tracking-[0.06em] text-[#4b4238]/80 uppercase">
        {status}
      </span>
      <p className="text-[11px] font-extrabold leading-[1.2] text-[#141418]">
        {title}
      </p>
      {author && (
        <p className="text-[8.5px] font-medium text-[#4a433d]/80">{author}</p>
      )}
      <div
        className={`mt-1 flex items-center gap-1 rounded-[4px] px-1.5 py-1 text-[8px] font-semibold text-[#231f1b] ${badgeBgClass}`}
      >
        {rewardIcon === 'star' ? (
          <Star className="h-2.5 w-2.5 shrink-0 fill-[#3b2f10] text-[#3b2f10]" />
        ) : (
          <Gift className="h-2.5 w-2.5 shrink-0 text-[#231f1b]" />
        )}
        <span className="truncate">{rewardText}</span>
      </div>
      {status === 'DONE' ? (
        <div className="mt-0.5 flex items-center gap-1 text-[8px] font-semibold text-[#2b3036]">
          <CheckCircle2 className="h-2.5 w-2.5 shrink-0" />
          <span>
            Rewarded <span className="underline">Claimed</span>
          </span>
        </div>
      ) : (
        <div className="mt-0.5 flex items-center justify-center gap-1 rounded-[4px] bg-[#16171d] px-2 py-1 text-[8px] font-semibold text-white">
          {status === 'IN PROGRESS' && <Send className="h-2 w-2 shrink-0" />}
          <span>{actionLabel}</span>
        </div>
      )}
    </div>
  );
}

/** Non-functional static recreation of Karina's to-dos Kanban Rewards site */
export function KarinaTodosView() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex flex-1 flex-col overflow-y-auto bg-[#030714] text-white select-none"
    >
      {/* Top navigation bar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-[#050a1a] px-6">
        <span className="text-[12.5px] font-bold tracking-tight text-white">
          Kanban Rewards
        </span>

        <div className="flex h-full items-center gap-6 text-[11px] font-medium">
          <span className="relative flex h-full items-center text-white">
            Board
            <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#38bdf8]" />
          </span>
          <span className="text-[#8e99b3]">Rewards Vault</span>
          <span className="text-[#8e99b3]">Star Shop</span>
        </div>

        <LogOut className="h-3.5 w-3.5 text-[#8e99b3]" />
      </div>

      {/* Main workspace area */}
      <div className="flex flex-1 flex-col items-center px-5 pt-3 pb-5">
        {/* Contributors filter chip row */}
        <div className="mb-2.5 flex w-full max-w-[780px] justify-end">
          <span className="inline-flex items-center gap-2 rounded-[6px] border border-white/15 bg-[#0a132c] px-2.5 py-1 text-[9.5px] font-medium text-[#d3dcf2]">
            <span>All Contributors (7)</span>
            <ChevronDown className="h-3 w-3 text-[#8e99b3]" />
          </span>
        </div>

        {/* Main Glowing Board Card */}
        <div
          className="relative flex w-full max-w-[780px] flex-1 flex-col overflow-hidden rounded-[18px] border border-white/12 px-5 pt-5 pb-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
          style={{
            background:
              'radial-gradient(ellipse 75% 65% at 50% 108%, rgba(30, 96, 255, 0.92) 0%, rgba(11, 35, 112, 0.88) 44%, #03091f 86%)',
          }}
        >
          {/* Board Header */}
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-[22px] font-extrabold leading-none tracking-[0.02em] text-white sm:text-[26px]">
                KARINA&apos;S TO DOS
              </h1>
              <p className="mt-1.5 text-[10px] text-[#9fb2dc]">
                Pick a sticky note, submit your update in In Progress, and unlock your rewards once approved.
              </p>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#3b82f6] shadow-[0_0_22px_rgba(59,130,246,0.65)]">
              <svg
                viewBox="0 0 24 24"
                className="h-4.5 w-4.5 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="11" r="3" />
                <circle cx="15" cy="11" r="3" />
                <path d="M6 11v4c0 1.2 1.2 2 2.5 2" />
              </svg>
            </div>
          </div>

          {/* 3-Column Kanban Grid */}
          <div className="relative grid flex-1 grid-cols-3 divide-x divide-white/10">
            {/* TO DO Column */}
            <div className="flex flex-col pr-3">
              <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-1.5">
                <span className="w-full text-center text-[10px] font-bold tracking-[0.14em] text-[#dce7ff]">
                  TO DO
                </span>
                <span className="text-[9.5px] font-semibold text-[#8ea5d8]">1</span>
              </div>
              <div className="flex flex-1 flex-col items-start pt-1 pl-1">
                <StickyNoteCard
                  status="TO DO"
                  title="Claim your 3 existing stars"
                  rewardText="+3 Stars"
                  rewardIcon="star"
                  actionLabel="Start Task →"
                  bgClass="bg-[#fde293]"
                  badgeBgClass="bg-[#ebd07f]"
                  rotateClass="-rotate-[4deg]"
                />
              </div>
            </div>

            {/* IN PROGRESS Column */}
            <div className="flex flex-col px-3">
              <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-1.5">
                <span className="w-full text-center text-[10px] font-bold tracking-[0.14em] text-[#dce7ff]">
                  IN PROGRESS
                </span>
                <span className="text-[9.5px] font-semibold text-[#8ea5d8]">4</span>
              </div>
              <div className="grid grid-cols-2 place-items-center gap-x-2.5 gap-y-3 pt-1">
                <StickyNoteCard
                  status="IN PROGRESS"
                  title="Karina's Todos feedback"
                  author="Rorofk Jrrifidjeje"
                  rewardText="Better user exp..."
                  rewardIcon="gift"
                  actionLabel="Submit Proof"
                  bgClass="bg-[#ffc6a5]"
                  badgeBgClass="bg-[#ebb291]"
                  rotateClass="rotate-[2deg]"
                />
                <StickyNoteCard
                  status="IN PROGRESS"
                  title="Girl Spreadsheet"
                  author="Rorofk Jrrifidjeje"
                  rewardText="Information ab..."
                  rewardIcon="gift"
                  actionLabel="Submit Proof"
                  bgClass="bg-[#eab2f5]"
                  badgeBgClass="bg-[#d69ee2]"
                  rotateClass="-rotate-[3deg]"
                />
                <StickyNoteCard
                  status="IN PROGRESS"
                  title="Not writing an email"
                  author="Rorofk Jrrifidjeje"
                  rewardText="Not a reply email"
                  rewardIcon="gift"
                  actionLabel="Submit Proof"
                  bgClass="bg-[#fde293]"
                  badgeBgClass="bg-[#e8cd7e]"
                  rotateClass="rotate-[2deg]"
                />
                <StickyNoteCard
                  status="IN PROGRESS"
                  title="Programming"
                  author="Rorofk Jrrifidjeje"
                  rewardText="+5 Stars"
                  rewardIcon="star"
                  actionLabel="Submit Proof"
                  bgClass="bg-[#ffc6a5]"
                  badgeBgClass="bg-[#ebb291]"
                  rotateClass="-rotate-[2deg]"
                />
              </div>
            </div>

            {/* DONE Column */}
            <div className="flex flex-col pl-3">
              <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-1.5">
                <span className="w-full text-center text-[10px] font-bold tracking-[0.14em] text-[#dce7ff]">
                  DONE
                </span>
                <span className="text-[9.5px] font-semibold text-[#8ea5d8]">2</span>
              </div>
              <div className="flex items-start justify-center gap-2.5 pt-1">
                <StickyNoteCard
                  status="DONE"
                  title="Podast"
                  author="Rorofk Jrrifidjeje"
                  rewardText="Big fun"
                  rewardIcon="gift"
                  bgClass="bg-[#a5eef2]"
                  badgeBgClass="bg-[#90dade]"
                  rotateClass="rotate-[3deg]"
                />
                <div className="mt-2 w-full max-w-[146px]">
                  <StickyNoteCard
                    status="DONE"
                    title="Fish"
                    author="Rorofk Jrrifidjeje"
                    rewardText="I will tell you w..."
                    rewardIcon="gift"
                    bgClass="bg-[#ebb4e6]"
                    badgeBgClass="bg-[#d79fd2]"
                    rotateClass="-rotate-[3deg]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Decorative curved flow arrows & bottom progress arrow */}
          <div className="mt-3 flex flex-col items-center">
            <svg
              viewBox="0 0 700 44"
              className="h-9 w-full max-w-[660px] text-white/80"
              fill="none"
            >
              <path
                d="M178 12 C210 38, 250 38, 272 10"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M265 13 L272 10 L274 17"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M362 12 C394 38, 434 38, 456 10"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M449 13 L456 10 L458 17"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <svg
              viewBox="0 0 560 18"
              className="mt-1 h-4 w-[72%] max-w-[520px] text-white/90"
              fill="none"
            >
              <line
                x1="10"
                y1="9"
                x2="545"
                y2="9"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M536 3 L546 9 L536 15"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
