import {
  ChevronDown,
  MapPin,
  Menu,
  Search,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { ASSETS } from '../game/assets';

interface AmazonProduct {
  id: string;
  image: string;
  alt: string;
  overallPick?: boolean;
  title: string;
  meta?: string;
  rating: string;
  reviews: string;
  bought?: string;
  subtitleLink?: string;
  extraLink?: string;
}

const AMAZON_PRODUCTS: AmazonProduct[] = [
  {
    id: 'switch-1',
    image: ASSETS.amazonSwitch1,
    alt: 'Nintendo Switch with Neon Blue and Neon Red Joy-Con',
    overallPick: true,
    title: 'Nintendo Switch with Neon Blue and Neon Red Joy-Con - Handheld Gaming Console',
    meta: 'ESRB Rating: Everyone  |  Oct 14, 2022  |  by Nintendo',
    rating: '4.7',
    reviews: '(10.8K)',
    bought: '4K+ bought in past month',
    subtitleLink: 'Nintendo Switch',
  },
  {
    id: 'switch-oled',
    image: ASSETS.amazonSwitchOled,
    alt: 'Nintendo Switch OLED Model with White Joy-Con',
    title: 'Nintendo Switch – OLED Model w/White Joy-Con',
    meta: 'ESRB Rating: Everyone  |  Oct 8, 2021  |  by Nintendo',
    rating: '4.7',
    reviews: '(40.1K)',
    bought: '1K+ bought in past month',
    subtitleLink: 'Nintendo Switch',
  },
  {
    id: 'switch-2-bundle',
    image: ASSETS.amazonSwitch2,
    alt: 'Nintendo Switch 2 + Mario Kart World Bundle with The Legend of Zelda: Ocarina of Time',
    title:
      'Nintendo Switch 2 + Mario Kart World Bundle (includes 3-month NSO Individual Membership) with The Legend of Zelda: Ocarina of Time',
    meta: 'by Nintendo',
    rating: '4.7',
    reviews: '(21)',
    subtitleLink: 'Mario Kart World Bundle',
    extraLink: 'Switch Sports Resort™ Bundle',
  },
];

function StarRow({ filled = 5 }: { filled?: number }) {
  return (
    <span className="inline-flex items-center gap-[1px]">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3 w-3 ${
            i < filled
              ? 'fill-[#de7921] text-[#de7921]'
              : 'fill-white text-[#de7921]'
          }`}
        />
      ))}
    </span>
  );
}

/** Non-functional static recreation of Amazon.com search results for nintendo switch 2 */
export function AmazonSwitchView() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex flex-1 flex-col overflow-y-auto bg-white text-[#0f1111] select-none"
    >
      {/* Amazon Top Dark Header */}
      <div className="flex h-12 shrink-0 items-center gap-3 bg-[#131921] px-3 text-white">
        {/* Amazon wordmark */}
        <div className="flex shrink-0 flex-col leading-none">
          <span className="text-[16px] font-bold tracking-tight">amazon</span>
          <svg viewBox="0 0 60 12" className="-mt-0.5 h-2.5 w-14" fill="none">
            <path
              d="M4 3C16 10 38 10 52 2.5"
              stroke="#ff9900"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M48 1.5L53 2.5L50.5 7"
              stroke="#ff9900"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Deliver to Austria */}
        <div className="hidden shrink-0 items-end gap-0.5 leading-tight sm:flex">
          <MapPin className="mb-0.5 h-3.5 w-3.5 text-white" />
          <div>
            <p className="text-[9px] text-[#cccccc]">Deliver to</p>
            <p className="text-[11px] font-bold">Austria</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex h-8 flex-1 overflow-hidden rounded-[4px] bg-white">
          <div className="flex items-center gap-1 border-r border-[#cdcdcd] bg-[#e6e6e6] px-2 text-[10px] text-[#555555]">
            <span>All</span>
            <ChevronDown className="h-2.5 w-2.5" />
          </div>
          <div className="flex flex-1 items-center px-2.5 text-[12px] font-medium text-[#111111]">
            nintendo switch 2
          </div>
          <div className="flex w-9 items-center justify-center bg-[#febd69] text-[#111111]">
            <Search className="h-4 w-4" strokeWidth={2.2} />
          </div>
        </div>

        {/* Right Controls */}
        <div className="hidden shrink-0 items-center gap-3 text-[10px] md:flex">
          <div className="flex items-center gap-1 font-bold">
            <span className="inline-block h-2.5 w-3.5 rounded-[1px] bg-gradient-to-b from-[#3c3b6e] via-[#b22234] to-[#ffffff]" />
            <span>EN</span>
            <ChevronDown className="h-2.5 w-2.5 text-[#a7acb2]" />
          </div>
          <div className="leading-tight">
            <p className="text-[9px] text-[#dddddd]">Hello, sign in</p>
            <p className="font-bold">Account &amp; Lists</p>
          </div>
          <div className="leading-tight">
            <p className="text-[9px] text-[#dddddd]">Returns</p>
            <p className="font-bold">&amp; Orders</p>
          </div>
          <div className="flex items-end gap-0.5">
            <div className="relative flex items-center">
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -top-1 left-2 text-[9px] font-bold text-[#f08804]">
                0
              </span>
            </div>
            <span className="text-[11px] font-bold">Cart</span>
          </div>
        </div>
      </div>

      {/* Sub Navigation Bar */}
      <div className="flex h-8 shrink-0 items-center gap-4 bg-[#232f3e] px-3 text-[11px] font-medium text-white">
        <span className="inline-flex items-center gap-1 font-bold">
          <Menu className="h-3.5 w-3.5" />
          <span>All</span>
        </span>
        <span>Prime Video</span>
        <span>Customer Service</span>
        <span>Today&apos;s Deals</span>
        <span>Registry</span>
        <span>Gift Cards</span>
        <span>Sell</span>
      </div>

      {/* Results Summary Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#e7e7e7] bg-white px-4 py-1.5 text-[11px]">
        <span>
          1-16 of over 30,000 results for{' '}
          <span className="font-bold text-[#c45500]">&quot;nintendo switch 2&quot;</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-[7px] border border-[#d5d9d9] bg-[#f0f2f2] px-2 py-0.5 text-[10px] shadow-[0_1px_2px_rgba(15,17,17,0.08)]">
          <span>Sort by: Featured</span>
          <ChevronDown className="h-2.5 w-2.5 text-[#565959]" />
        </span>
      </div>

      {/* Main Content: Sidebar + Product Results */}
      <div className="flex flex-1 gap-4 px-4 py-3">
        {/* Left Filter Sidebar */}
        <div className="hidden w-[150px] shrink-0 flex-col gap-3 text-[10.5px] sm:flex">
          <div>
            <p className="mb-1 font-bold text-[#0f1111]">Popular Shopping Ideas</p>
            <ul className="space-y-0.5 text-[#0f1111]">
              <li>Joy-con</li>
              <li>Pro Controller</li>
              <li>Bundle</li>
              <li>Mario Kart</li>
              <li className="inline-flex items-center gap-0.5 text-[#2162a1]">
                <ChevronDown className="h-2.5 w-2.5" />
                <span>See more</span>
              </li>
            </ul>
          </div>

          <div className="border-t border-[#e7e7e7] pt-2.5">
            <p className="mb-1 font-bold text-[#0f1111]">Brands</p>
            <ul className="space-y-1">
              {['Nintendo', 'SEGA', 'PowerA', 'Bandai Namco', 'Atari'].map((b) => (
                <li key={b} className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-[2px] border border-[#888c8c] bg-white" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#e7e7e7] pt-2.5">
            <p className="mb-1 font-bold text-[#0f1111]">Customer Reviews</p>
            <div className="flex items-center gap-1">
              <StarRow filled={4} />
              <span>&amp; Up</span>
            </div>
          </div>

          <div className="border-t border-[#e7e7e7] pt-2.5">
            <p className="mb-1 font-bold text-[#0f1111]">Price</p>
            <p className="mb-2 font-bold">$12 – $600+</p>
            <div className="relative flex items-center py-1">
              <div className="h-[3px] w-full rounded-full bg-[#2f6fa3]" />
              <span className="absolute left-0 h-3.5 w-3.5 rounded-full border-[3px] border-[#2f6fa3] bg-white shadow-xs" />
              <span className="absolute right-0 h-3.5 w-3.5 rounded-full border-[3px] border-[#2f6fa3] bg-white shadow-xs" />
            </div>
            <ul className="mt-2 space-y-0.5 text-[#0f1111]">
              <li>Up to $40</li>
              <li>$40 to $250</li>
              <li>$250 to $400</li>
              <li>$400 &amp; above</li>
            </ul>
          </div>

          <div className="border-t border-[#e7e7e7] pt-2.5">
            <p className="mb-0.5 font-bold text-[#0f1111]">Deals &amp; Discounts</p>
            <p>All Discounts</p>
          </div>
        </div>

        {/* Product Results Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-[16px] font-bold leading-tight text-[#0f1111]">
            Results
          </h2>
          <p className="mb-2.5 text-[10.5px] text-[#565959]">
            Check each product page for other buying options.
          </p>

          <div className="flex flex-col gap-3">
            {AMAZON_PRODUCTS.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 rounded-[4px] border border-[#f0f0f0] bg-white p-2"
              >
                {/* Product Thumbnail */}
                <div className="relative flex h-[142px] w-[178px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#f7f7f7] p-1.5">
                  {item.overallPick && (
                    <span className="absolute top-1.5 left-1.5 z-10 inline-flex items-center gap-1 rounded-[3px] bg-[#161e29] px-1.5 py-0.5 text-[8.5px] font-semibold text-white">
                      <span>Overall Pick</span>
                      <span className="flex h-2.5 w-2.5 items-center justify-center rounded-full bg-white/80 text-[7px] font-bold text-[#161e29]">
                        i
                      </span>
                    </span>
                  )}
                  <img
                    src={item.image}
                    alt={item.alt}
                    draggable={false}
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* Product Details */}
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
                  <p className="line-clamp-2 text-[13.5px] font-medium leading-[1.3] text-[#0f1111]">
                    {item.title}
                  </p>
                  {item.meta && (
                    <p className="text-[10px] text-[#565959]">{item.meta}</p>
                  )}
                  <div className="mt-0.5 flex items-center gap-1 text-[10.5px]">
                    <span className="font-medium text-[#0f1111]">
                      {item.rating}
                    </span>
                    <StarRow filled={5} />
                    <ChevronDown className="h-2.5 w-2.5 text-[#565959]" />
                    <span className="text-[#2162a1]">{item.reviews}</span>
                  </div>
                  {item.bought && (
                    <p className="text-[10px] text-[#565959]">{item.bought}</p>
                  )}
                  {item.subtitleLink && (
                    <p className="mt-0.5 text-[10.5px] font-semibold text-[#2162a1]">
                      {item.subtitleLink}
                    </p>
                  )}
                  <span className="mt-1.5 inline-flex w-fit items-center rounded-full border border-[#888c8c] bg-white px-7 py-1 text-[10.5px] font-medium text-[#0f1111] shadow-[0_1px_2px_rgba(15,17,17,0.06)]">
                    See options
                  </span>
                  {item.extraLink && (
                    <p className="mt-1 text-[10.5px] font-semibold text-[#2162a1]">
                      {item.extraLink}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
