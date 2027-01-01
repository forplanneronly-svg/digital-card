import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  Columns2,
  Eye,
  Forward,
  Headphones,
  Languages,
  Maximize2,
  Megaphone,
  Menu,
  MessageSquare,
  Mic,
  Minus,
  MoreVertical,
  Paperclip,
  Pause,
  Play,
  Search,
  SlidersHorizontal,
  Smile,
  X,
} from 'lucide-react';
import { ASSETS } from '../game/assets';
import { sound } from '../game/audio';
import { useSystemClock } from '../game/clock';
import { musicPlayer, useMusicPlayer } from '../game/musicPlayer';
import { type TelegramTrack, VOLNA_TRACKS } from '../game/playlist';

interface TelegramModalProps {
  onClose: () => void;
}

interface ChatPreviewItem {
  id: string;
  name: string;
  minutesAgo: number;
  preview: string;
  clickable?: boolean;
  isChannel?: boolean;
  hasCover?: boolean;
  letter?: string;
  gradient?: string;
  hasDoubleCheck?: boolean;
  unreadCount?: number;
  previewKind?: 'text' | 'music' | 'link' | 'voice';
}

const TELEGRAM_CHAT_TEMPLATES: ChatPreviewItem[] = [
  {
    id: 'volna',
    name: 'Волна на двоих',
    minutesAgo: 9,
    preview: 'dope17, volhey – пополам',
    clickable: true,
    isChannel: true,
    hasCover: true,
    hasDoubleCheck: true,
    previewKind: 'music',
  },
  {
    id: 'karina',
    name: 'Karina',
    minutesAgo: 18,
    preview: 'Sent you something in Tandem',
    letter: 'K',
    gradient: 'linear-gradient(180deg, #5eb5f7 0%, #2b7de9 100%)',
    unreadCount: 1,
    previewKind: 'text',
  },
  {
    id: 'anime_girl',
    name: 'Anime girl',
    minutesAgo: 44,
    preview: 'When are we watching the new anime?',
    letter: 'A',
    gradient: 'linear-gradient(180deg, #e07be0 0%, #a449b8 100%)',
    unreadCount: 1,
    previewKind: 'text',
  },
  {
    id: 'kazakh_girl',
    name: 'Kazakh girl',
    minutesAgo: 76,
    preview: 'Why are you ignoring me?',
    letter: 'K',
    gradient: 'linear-gradient(180deg, #f5a65b 0%, #d96b27 100%)',
    unreadCount: 9,
    previewKind: 'text',
  },
  {
    id: 'bangs_girl',
    name: 'Bangs girl',
    minutesAgo: 121,
    preview: 'https://www.instagram.com/reel/D4xK9m...',
    letter: 'B',
    gradient: 'linear-gradient(180deg, #62d68d 0%, #299e57 100%)',
    unreadCount: 1,
    previewKind: 'link',
  },
  {
    id: 'hungary_girl',
    name: 'Hungary girl',
    minutesAgo: 185,
    preview: "Let's have a call",
    letter: 'H',
    gradient: 'linear-gradient(180deg, #ef798a 0%, #c74157 100%)',
    unreadCount: 1,
    previewKind: 'text',
  },
  {
    id: 'korea_girl',
    name: 'Korea girl',
    minutesAgo: 254,
    preview: 'Voice message',
    letter: 'K',
    gradient: 'linear-gradient(180deg, #7f9cf5 0%, #4c51bf 100%)',
    unreadCount: 1,
    previewKind: 'voice',
  },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function format12Hour(date: Date): string {
  let h = date.getHours();
  const m = date.getMinutes();
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${String(m).padStart(2, '0')} ${period}`;
}

/** Ensures every chat message timestamp is strictly earlier today than the live PC clock. */
function buildEarlierTodayTime(now: Date, minutesAgo: number, index: number): string {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (nowMinutes <= 2) {
    // Very close to midnight: clamp safely within 00:00..current minute
    const d = new Date(now);
    d.setHours(0, Math.max(0, nowMinutes - Math.min(index, nowMinutes)), 0, 0);
    return format12Hour(d);
  }
  const scaledAgo =
    nowMinutes > minutesAgo + 1
      ? minutesAgo
      : Math.max(index + 1, Math.floor((nowMinutes - 1) * ((index + 1) / (TELEGRAM_CHAT_TEMPLATES.length + 1))));
  const targetMinutes = Math.max(0, nowMinutes - scaledAgo);
  const d = new Date(now);
  d.setHours(Math.floor(targetMinutes / 60), targetMinutes % 60, 0, 0);
  return format12Hour(d);
}

/** Authentic circular blue Telegram icon with white paper plane */
export function TelegramIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tgGrad" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#37aee2" />
          <stop offset="100%" stopColor="#1e96c8" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill="url(#tgGrad)" />
      <path
        d="M5.4 11.7l11.2-4.3c.5-.2 1 .1.8.8l-1.9 9c-.1.6-.5.8-1 .5l-2.9-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-3 5.4-4.9c.2-.2 0-.3-.3-.1l-6.7 4.2-2.9-.9c-.6-.2-.6-.6.1-.8z"
        fill="#fff"
      />
    </svg>
  );
}

export function TelegramModal({ onClose }: TelegramModalProps) {
  const clock = useSystemClock();
  const music = useMusicPlayer();
  const [channelOpen, setChannelOpen] = useState(false);
  const feedRef = useRef<HTMLDivElement | null>(null);

  const chats = useMemo(
    () =>
      TELEGRAM_CHAT_TEMPLATES.map((chat, idx) => ({
        ...chat,
        time: buildEarlierTodayTime(clock.now, chat.minutesAgo, idx),
      })),
    [clock.now]
  );

  // Scroll channel to bottom when opened
  useEffect(() => {
    if (channelOpen && feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [channelOpen]);

  const handleToggleTrack = (track: TelegramTrack) => {
    musicPlayer.toggle({
      id: track.id,
      title: `${track.artist} – ${track.title}`,
      src: track.src,
      durationSec: track.durationSec,
    });
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>, track: TelegramTrack) => {
    e.stopPropagation();
    if (music.trackId !== track.id) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * (music.duration || track.durationSec);
    musicPlayer.seek(targetSec);
  };

  const handleClose = () => {
    sound.playClick();
    // Do NOT stop music here — music must keep playing after closing Telegram or stepping away from PC!
    onClose();
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="animate-fade-up absolute inset-x-3 top-3 bottom-14 z-20 mx-auto flex max-w-5xl flex-col overflow-hidden rounded-[10px] border border-white/15 bg-[#0e1621] text-white shadow-[0_24px_60px_rgba(0,0,0,0.78)] sm:inset-x-6 sm:top-4 sm:bottom-15"
    >
      {/* Windows 11 Dark Title Bar for Telegram Desktop */}
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-[#0b121b] bg-[#17212b] pl-3 text-[11.5px] text-[#cfd9e3]">
        <div className="flex items-center gap-2 font-medium">
          <TelegramIcon className="h-4 w-4" />
          <span>Telegram{channelOpen ? ' — Волна на двоих' : ''}</span>
        </div>
        <div className="flex h-full items-stretch">
          <button
            type="button"
            onClick={handleClose}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#9db0c2] transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Minimize"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => sound.playClick()}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#9db0c2] transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Maximize"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#9db0c2] transition-colors hover:bg-[#c42b1c] hover:text-white"
            aria-label="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main split Telegram Desktop layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Chat List */}
        <aside
          className={`${
            channelOpen ? 'hidden md:flex' : 'flex'
          } w-full shrink-0 flex-col border-r border-[#0b121b] bg-[#17212b] md:w-[300px] lg:w-[320px]`}
        >
          {/* Sidebar top bar (visual only) */}
          <div className="flex shrink-0 items-center gap-2.5 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#7c8e9e]">
              <Menu className="h-4.5 w-4.5" />
            </div>
            <div className="flex flex-1 items-center rounded-full bg-[#242f3d] px-3.5 py-1.5 text-[12px] text-[#6d7f8f]">
              Search
            </div>
          </div>

          {/* Chat rows — ONLY "Волна на двоих" is clickable and NOT pinned */}
          <div className="flex-1 overflow-y-auto">
            {chats.map((chat) => {
              const isSelected = chat.clickable && channelOpen;
              const inner = (
                <>
                  {/* Avatar: cover photo ONLY for "Волна на двоих"; initial gradient circles for everyone else */}
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                    {chat.hasCover ? (
                      <img
                        src={ASSETS.volnaCover}
                        alt={chat.name}
                        className="h-full w-full scale-[1.03] object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center text-[19px] font-semibold text-white select-none"
                        style={{ background: chat.gradient }}
                      >
                        {chat.letter}
                      </div>
                    )}
                  </div>

                  {/* Text block */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        {chat.isChannel && (
                          <Megaphone
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isSelected ? 'text-white' : 'text-[#e8eef3]'
                            }`}
                          />
                        )}
                        <span className="truncate text-[13.5px] font-semibold text-[#f5f5f5]">
                          {chat.name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 text-[11px]">
                        {chat.hasDoubleCheck && (
                          <CheckCheck
                            className={`h-3.5 w-3.5 ${
                              isSelected ? 'text-white' : 'text-[#5eb5f7]'
                            }`}
                          />
                        )}
                        <span
                          className={
                            isSelected ? 'text-white/90' : 'text-[#6c7f92]'
                          }
                        >
                          {chat.time}
                        </span>
                      </div>
                    </div>

                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1 truncate text-[12.5px]">
                        {chat.previewKind === 'music' ? (
                          <div className="flex min-w-0 items-center gap-1.5 truncate">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                isSelected
                                  ? 'border-white/80 text-white'
                                  : 'border-[#5eb5f7] text-[#5eb5f7]'
                              }`}
                            >
                              <Play className="ml-0.5 h-2 w-2 fill-current" />
                            </span>
                            <span
                              className={`truncate ${
                                isSelected ? 'text-white/95' : 'text-[#5eb5f7]'
                              }`}
                            >
                              {chat.preview}
                            </span>
                          </div>
                        ) : chat.previewKind === 'link' ? (
                          <span className="block truncate text-[#62a9e6]">
                            {chat.preview}
                          </span>
                        ) : chat.previewKind === 'voice' ? (
                          <span className="flex items-center gap-1.5 text-[#62a9e6]">
                            <Mic className="h-3.5 w-3.5 shrink-0" />
                            <span>{chat.preview}</span>
                          </span>
                        ) : (
                          <span className="block truncate text-[#7b8fa1]">
                            {chat.preview}
                          </span>
                        )}
                      </div>

                      {chat.unreadCount && chat.unreadCount > 0 && (
                        <span className="flex h-[20px] min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#3e89c9] px-1.5 text-[11px] font-semibold leading-none text-white">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </>
              );

              if (chat.clickable) {
                return (
                  <button
                    key={chat.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setChannelOpen(true);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                      isSelected ? 'bg-[#2b5278]' : 'hover:bg-[#202b36]'
                    }`}
                  >
                    {inner}
                  </button>
                );
              }

              return (
                <div
                  key={chat.id}
                  aria-disabled="true"
                  className="flex w-full cursor-default select-none items-center gap-3 px-3 py-2.5 text-left"
                >
                  {inner}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Pane: Channel View or Empty State */}
        <section
          className={`${
            channelOpen ? 'flex' : 'hidden md:flex'
          } relative flex-1 flex-col overflow-hidden bg-[#0e1621]`}
        >
          {/* Subtle Telegram midnight wallpaper tint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 22% 18%, rgba(43, 82, 120, 0.22) 0%, transparent 48%), radial-gradient(circle at 78% 72%, rgba(36, 62, 92, 0.2) 0%, transparent 50%), #0e1621',
            }}
          />

          {!channelOpen ? (
            <div className="relative z-10 flex flex-1 items-center justify-center p-6">
              <span className="rounded-full bg-[#1b2734]/90 px-4 py-1.5 text-[12.5px] font-medium text-[#d8e3ec]">
                Select a chat to start messaging
              </span>
            </div>
          ) : (
            <>
              {/* Channel Header */}
              <div className="relative z-10 flex shrink-0 items-center justify-between border-b border-[#0b121b] bg-[#17212b] px-3 py-2 sm:px-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setChannelOpen(false);
                    }}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#9db0c2] hover:bg-white/8 hover:text-white md:hidden"
                    aria-label="Back to chats"
                  >
                    <ArrowLeft className="h-4.5 w-4.5" />
                  </button>
                  <div className="min-w-0">
                    <h3 className="truncate text-[14.5px] font-semibold leading-tight text-white">
                      Волна на двоих
                    </h3>
                    <p className="text-[12px] text-[#6c7f92]">2 subscribers</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-[#6c7f92]">
                  <Search className="h-4.5 w-4.5" />
                  <MessageSquare className="hidden h-4.5 w-4.5 sm:block" />
                  <Columns2 className="hidden h-4.5 w-4.5 sm:block" />
                  <MoreVertical className="h-4.5 w-4.5" />
                </div>
              </div>

              {/* Pinned message bar */}
              <div className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-[#0b121b] bg-[#17212b] px-3.5 py-2 sm:px-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="h-7 w-[2px] shrink-0 rounded-full bg-[#40a7e3]" />
                  <div className="min-w-0 text-[12px] leading-snug">
                    <p className="font-semibold text-[#5eb5f7]">Pinned message</p>
                    <p className="truncate text-[#d5dee6]">
                      Write &quot;@vkmusic_bot [song name] [optional: artist name]&quot;
                      and add song
                    </p>
                  </div>
                </div>
                <X className="h-4 w-4 shrink-0 text-[#6c7f92]" />
              </div>

              {/* Translate to English strip */}
              <div className="relative z-10 flex shrink-0 items-center justify-between border-b border-[#0b121b]/80 bg-[#17212b]/95 px-4 py-1.5 text-[12px] text-[#5eb5f7]">
                <span className="w-4" />
                <span className="flex items-center gap-1.5 font-medium">
                  <Languages className="h-3.5 w-3.5" />
                  Translate to English
                </span>
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#6c7f92]" />
              </div>

              {/* Channel message feed */}
              <div
                ref={feedRef}
                className="relative z-10 flex flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-3 sm:px-5"
              >
                {VOLNA_TRACKS.map((track, idx) => {
                  const isActive = music.trackId === track.id;
                  const isPlayingNow = isActive && music.isPlaying;
                  const showDateDivider =
                    idx === 0 || VOLNA_TRACKS[idx - 1].dateLabel !== track.dateLabel;
                  const reactionList =
                    track.reactions ?? (track.reaction ? [track.reaction] : []);
                  const totalDur =
                    isActive && music.duration > 0 ? music.duration : track.durationSec;
                  const progressPct =
                    isActive && totalDur > 0
                      ? Math.max(0, Math.min(100, (music.currentTime / totalDur) * 100))
                      : 0;

                  return (
                    <div key={track.id} className="flex flex-col gap-2">
                      {/* Date divider */}
                      {showDateDivider && (
                        <div className="my-0.5 self-center rounded-full bg-[#192836]/88 px-3 py-0.5 text-[11.5px] font-semibold text-[#e2ecf4]">
                          {track.dateLabel}
                        </div>
                      )}

                      {/* Music post card + forward button */}
                      <div className="flex items-end gap-2">
                        <div className="w-full max-w-[360px] rounded-[14px] rounded-bl-[5px] bg-[#182533] px-3.5 py-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.22)]">
                          {/* Sender header */}
                          <p className="mb-2 text-[12.5px] font-semibold">
                            <span className="text-[#56d17f]">Волна на двоих</span>{' '}
                            <span className="font-normal text-[#5eb5f7]">
                              via {track.bot}
                            </span>
                          </p>

                          {/* Audio player row */}
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleTrack(track)}
                              aria-label={
                                isPlayingNow
                                  ? `Pause ${track.artist} – ${track.title}`
                                  : `Play ${track.artist} – ${track.title}`
                              }
                              className={`relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full text-white transition-transform active:scale-95 ${
                                track.coverSrc
                                  ? isPlayingNow
                                    ? 'ring-2 ring-[#5eb5f7]/70'
                                    : ''
                                  : isPlayingNow
                                    ? 'bg-[#369bd6] ring-2 ring-[#5eb5f7]/60'
                                    : 'bg-[#40a7e3] hover:bg-[#52b4ec]'
                              }`}
                            >
                              {track.coverSrc ? (
                                <>
                                  <img
                                    src={track.coverSrc}
                                    alt=""
                                    aria-hidden="true"
                                    className="h-full w-full scale-[1.04] object-cover"
                                  />
                                  {isPlayingNow && (
                                    <span className="absolute inset-0 flex items-center justify-center bg-black/50">
                                      <Pause className="h-5 w-5 fill-white" />
                                    </span>
                                  )}
                                </>
                              ) : isPlayingNow ? (
                                <Pause className="h-5 w-5 fill-white" />
                              ) : (
                                <Play className="ml-0.5 h-5 w-5 fill-white" />
                              )}
                            </button>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13.5px] font-semibold leading-snug text-white">
                                {track.artist} – {track.title}
                              </p>
                              <p className="text-[11.5px] text-[#6f8396]">
                                {isActive
                                  ? `${formatTime(music.currentTime)} / ${formatTime(totalDur)}`
                                  : track.durationLabel}
                              </p>

                              {isActive && (
                                <div
                                  onClick={(e) => handleSeek(e, track)}
                                  className="mt-1.5 h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-[#2a3f54]"
                                  title="Click to seek"
                                >
                                  <div
                                    className="h-full rounded-full bg-[#5eb5f7] transition-[width] duration-150"
                                    style={{ width: `${progressPct}%` }}
                                  />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Bot footer caption matching screenshot */}
                          <div className="mt-2.5 flex items-center gap-1.5 text-[12.5px] text-[#5eb5f7]">
                            {track.captionIcon === 'headphones' ? (
                              <Headphones className="h-3.5 w-3.5 text-[#a9c4dc]" />
                            ) : (
                              <Search className="h-3.5 w-3.5 text-[#a9c4dc]" />
                            )}
                            <span>{track.caption}</span>
                          </div>

                          {/* Reactions + views + timestamp */}
                          <div className="mt-1.5 flex items-end justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {reactionList.map((r, rIdx) => {
                                const isBluePill =
                                  r.selected !== undefined
                                    ? r.selected
                                    : r.kind !== 'emoji';
                                return (
                                  <span
                                    key={`${track.id}-r-${rIdx}`}
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white ${
                                      isBluePill ? 'bg-[#3c8ed6]' : 'bg-[#213347]'
                                    }`}
                                  >
                                    {r.kind === 'vibe' ? (
                                      <span className="text-[9.5px] font-black tracking-tighter">
                                        {r.value}
                                      </span>
                                    ) : r.kind === 'sticker' ? (
                                      <img
                                        src={r.value}
                                        alt=""
                                        aria-hidden="true"
                                        className="h-4 w-4 rounded-full object-cover"
                                      />
                                    ) : (
                                      <span>{r.value}</span>
                                    )}
                                    <span>{r.count}</span>
                                  </span>
                                );
                              })}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10.5px] text-[#6f8396]">
                              <Eye className="h-3 w-3" />
                              <span>{track.views}</span>
                              <span className="ml-0.5">{track.time}</span>
                            </div>
                          </div>
                        </div>

                        {/* Floating forward arrow button */}
                        <div
                          aria-hidden="true"
                          className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#192836]/88 text-[#d8e3ec]"
                        >
                          <Forward className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom composer bar (visual only) */}
              <div className="relative z-10 flex shrink-0 items-center gap-3 border-t border-[#0b121b] bg-[#17212b] px-3.5 py-2.5 text-[#6c7f92]">
                <Paperclip className="h-4.5 w-4.5 shrink-0" />
                <div className="flex flex-1 items-center border-l border-[#34495e] pl-2.5 text-[13px] text-[#5e7183]">
                  Broadcast a message...
                </div>
                <Bell className="h-4.5 w-4.5 shrink-0" />
                <Smile className="h-4.5 w-4.5 shrink-0" />
                <Mic className="h-4.5 w-4.5 shrink-0" />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
