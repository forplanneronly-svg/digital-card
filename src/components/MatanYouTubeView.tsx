import { Bell, CheckCircle2, ChevronDown, Menu, Mic, Search } from 'lucide-react';
import { ASSETS } from '../game/assets';

const MATAN_VIDEOS = [
  {
    id: 'v1',
    thumb: ASSETS.matanV1,
    title: "Matan Exposes Chris William's Fake Personality...",
    views: '1.5M · 3d ago',
  },
  {
    id: 'v2',
    thumb: ASSETS.matanV2,
    title: 'Matan Finally Makes Fousey Crash Out Again',
    views: '3.1M · 10d ago',
  },
  {
    id: 'v3',
    thumb: ASSETS.matanV3,
    title: 'Matan Confronts Dominik Tarczynski on His Insane Ideas',
    views: '1M · 2w ago',
  },
];

/** Non-clickable YouTube channel tab for Matan Even */
export function MatanYouTubeView() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex flex-1 flex-col overflow-y-auto bg-[#0f0f0f] text-white select-none"
    >
      {/* YouTube Top Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0f0f0f] px-4 py-2">
        <div className="flex items-center gap-3">
          <Menu className="h-4.5 w-4.5 text-[#f1f1f1]" />
          <div className="flex items-center gap-1">
            <span className="flex h-4.5 w-6 items-center justify-center rounded-[4px] bg-[#ff0000]">
              <span className="ml-0.5 border-y-[4px] border-l-[7px] border-y-transparent border-l-white" />
            </span>
            <span className="text-[14px] font-bold tracking-tight">YouTube</span>
          </div>
        </div>

        <div className="hidden flex-1 items-center justify-center sm:flex">
          <div className="flex h-7 w-full max-w-xs items-center overflow-hidden rounded-full border border-[#303030] bg-[#121212] pl-3.5">
            <span className="flex-1 text-[12px] text-[#717171]">Search</span>
            <span className="flex h-full w-11 shrink-0 items-center justify-center border-l border-[#303030] bg-[#222222] text-[#f1f1f1]">
              <Search className="h-3.5 w-3.5" />
            </span>
          </div>
          <span className="ml-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#222222] text-[#f1f1f1]">
            <Mic className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#272727] px-2.5 py-1 text-[11px] font-medium text-[#f1f1f1]">
            + Create
          </span>
          <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-[#b04b7c] text-[11px] font-semibold">
            H
          </span>
        </div>
      </div>

      {/* Main Channel Container */}
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-3 px-4 pt-3 pb-6 sm:px-6">
        {/* Banner */}
        <div className="h-[108px] w-full overflow-hidden rounded-[12px] bg-[#1d1d1d] sm:h-[132px]">
          <img
            src={ASSETS.matanBanner}
            alt="Matan Even banner"
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* Channel Header Row */}
        <div className="flex items-center gap-4 pt-1">
          <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-full bg-[#1a1a1a] sm:h-[88px] sm:w-[88px]">
            <img
              src={ASSETS.matanAvatar}
              alt="Matan Even"
              className="h-full w-full scale-[1.08] object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[20px] font-bold leading-tight sm:text-[24px]">
                Matan Even
              </h2>
              <CheckCircle2 className="h-4 w-4 shrink-0 fill-[#aaaaaa] text-[#0f0f0f]" />
            </div>
            <p className="mt-0.5 text-[11.5px] text-[#aaaaaa]">
              @matanevenoff · 1.94M subscribers · 1.7K videos
            </p>
            <p className="mt-0.5 text-[11.5px] text-[#aaaaaa]">
              Everybody Talks, Nobody Listens. <span className="font-semibold text-white">...more</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#3ea6ff]">
              Patreon <span className="text-white">and 4 more links</span>
            </p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#272727] px-3 py-1.5 text-[11.5px] font-semibold text-white">
              <Bell className="h-3.5 w-3.5 text-white" />
              <span>Subscribed</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#f1f1f1]" />
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-1 flex items-center gap-5 border-b border-white/15 text-[12.5px] font-medium text-[#aaaaaa]">
          <span>Home</span>
          <span className="border-b-2 border-white pb-2 text-white">Videos</span>
          <span>Shorts</span>
          <span>Playlists</span>
          <span>Posts</span>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 pt-0.5 text-[11.5px] font-medium">
          <span className="rounded-[7px] bg-white px-2.5 py-1 text-black">Latest</span>
          <span className="rounded-[7px] bg-[#272727] px-2.5 py-1 text-white">Popular</span>
          <span className="rounded-[7px] bg-[#272727] px-2.5 py-1 text-white">Oldest</span>
        </div>

        {/* 3 Video Cards */}
        <div className="grid grid-cols-1 gap-3.5 pt-1 sm:grid-cols-3">
          {MATAN_VIDEOS.map((vid) => (
            <div key={vid.id} className="flex flex-col gap-1.5">
              <div className="aspect-video w-full overflow-hidden rounded-[10px] bg-[#1e1e1e]">
                <img
                  src={vid.thumb}
                  alt={vid.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="line-clamp-2 text-[12px] font-semibold leading-snug text-[#f1f1f1]">
                {vid.title}
              </p>
              <p className="text-[11px] text-[#aaaaaa]">{vid.views}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
