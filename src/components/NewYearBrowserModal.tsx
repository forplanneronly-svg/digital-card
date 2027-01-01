import { useEffect, useId, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Maximize2,
  Minus,
  Plus,
  RotateCw,
  Star,
  X,
} from 'lucide-react';
import { ASSETS } from '../game/assets';
import { sound } from '../game/audio';
import { musicPlayer } from '../game/musicPlayer';

interface NewYearBrowserModalProps {
  onClose: () => void;
  onLetterOpened?: () => void;
}

/** Authentic Tandem overlapping cyan/pink speech bubble favicon (white circle backdrop) */
export function TandemFavicon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#ffffff" />
      <g style={{ isolation: 'isolate' }}>
        {/* Left cyan rounded speech bubble */}
        <path
          d="M15.5 11.5h2.5a6.8 6.8 0 0 1 6.8 6.8v3.4a6.8 6.8 0 0 1-6.8 6.8H11a2.3 2.3 0 0 1-2.3-2.3v-7.9a6.8 6.8 0 0 1 6.8-6.8z"
          fill="#26bdd4"
          transform="rotate(0 20 20)"
        />
        {/* Right pink rounded speech bubble overlapping with multiply blend */}
        <path
          d="M22 11.5h7a2.3 2.3 0 0 1 2.3 2.3v7.9a6.8 6.8 0 0 1-6.8 6.8H22a6.8 6.8 0 0 1-6.8-6.8v-3.4a6.8 6.8 0 0 1 6.8-6.8z"
          fill="#ef5186"
          style={{ mixBlendMode: 'multiply' }}
        />
      </g>
    </svg>
  );
}

/** Authentic mathematically exact circular Google Chrome emblem */
export function ChromeBadgeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  const clipId = `chrome-clip-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <circle cx="24" cy="24" r="22" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {/* Green lower-left sector */}
        <circle cx="24" cy="24" r="22" fill="#34a853" />
        {/* Red upper sector (exact 120-deg & horizontal tangents to r=10.5) */}
        <path
          d="M24 24 L14.91 29.25 L-5.09 -5.39 L56 -5.39 L56 13.5 L24 13.5 Z"
          fill="#ea4335"
        />
        {/* Yellow right-bottom sector (exact horizontal & 120-deg tangents to r=10.5) */}
        <path
          d="M24 24 L24 13.5 L56 13.5 L56 63.89 L13.09 63.89 L33.09 29.25 Z"
          fill="#fbbc05"
        />
        {/* Crisp centered white ring & blue core */}
        <circle cx="24" cy="24" r="10.5" fill="#ffffff" />
        <circle cx="24" cy="24" r="8.2" fill="#4285f4" />
      </g>
    </svg>
  );
}

/** Beautiful holiday wax-sealed envelope icon for happy_new_year_helmut.html */
export function HolidayEnvelopeIcon({
  className = 'h-12 w-12',
  showChromeBadge = true,
}: {
  className?: string;
  showChromeBadge?: boolean;
}) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 56 44"
        className="h-full w-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="envBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff8eb" />
            <stop offset="100%" stopColor="#ead6b5" />
          </linearGradient>
          <linearGradient id="envFlap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5e7ce" />
            <stop offset="100%" stopColor="#dfc59b" />
          </linearGradient>
          <radialGradient id="waxSeal" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#d95b5b" />
            <stop offset="65%" stopColor="#a62c2c" />
            <stop offset="100%" stopColor="#6e1919" />
          </radialGradient>
        </defs>
        {/* Envelope body */}
        <rect
          x="2"
          y="4"
          width="52"
          height="36"
          rx="4"
          fill="url(#envBody)"
          stroke="#c9ab78"
          strokeWidth="1.5"
        />
        {/* Side fold lines */}
        <path
          d="M3 39L21 22M53 39L35 22"
          stroke="#d1b588"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Top flap */}
        <path
          d="M3 6.5L28 24.5L53 6.5"
          fill="url(#envFlap)"
          stroke="#c9ab78"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Gold trim dot accents */}
        <circle cx="9" cy="34" r="1.1" fill="#d4a24c" opacity="0.85" />
        <circle cx="47" cy="34" r="1.1" fill="#d4a24c" opacity="0.85" />
        {/* Wax seal */}
        <circle cx="28" cy="23.5" r="6.8" fill="url(#waxSeal)" stroke="#e6c37a" strokeWidth="1" />
        {/* Tiny gold star embossed in wax */}
        <path
          d="M28 19.3l1.1 2.5 2.7.3-2 1.8.6 2.7-2.4-1.4-2.4 1.4.6-2.7-2-1.8 2.7-.3z"
          fill="#f8dfa4"
        />
      </svg>
      {showChromeBadge && (
        <span className="absolute -right-1 -bottom-0.5 rounded-full bg-white p-[1.5px] shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
          <ChromeBadgeIcon className="h-4 w-4" />
        </span>
      )}
    </div>
  );
}

/** Delicate hand-drawn oak leaf & acorn divider SVG */
function OakLeafDivider() {
  return (
    <div className="my-5 flex items-center justify-center gap-3 text-[#b58947]" aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#c9a161]" />
      <svg viewBox="0 0 36 22" className="h-5 w-8">
        <path
          d="M6 16c4-9 13-12 24-10-4 7-11 11-24 10z"
          fill="#7a9163"
          opacity="0.88"
          stroke="#4c5c3d"
          strokeWidth="1"
        />
        <path d="M6 16c7-4 14-7 22-9" stroke="#3f4d32" strokeWidth="0.9" fill="none" />
        <ellipse cx="11" cy="14" rx="3.4" ry="4.2" transform="rotate(-28 11 14)" fill="#b07b42" stroke="#6d4822" strokeWidth="0.9" />
        <path d="M8.5 11.4c1.8-1.7 4-2.2 5.4-1.1l-4 3.8z" fill="#6e4722" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#c9a161]" />
    </div>
  );
}

export function NewYearBrowserModal({ onClose, onLetterOpened }: NewYearBrowserModalProps) {
  useEffect(() => {
    onLetterOpened?.();
    musicPlayer.playAmbientLoop({
      id: 'letter_tvoim_snegom',
      title: 'Давай на ты – Твоим снегом',
      src: ASSETS.trackTvoimSnegom,
      volume: 0.24,
    });
  }, [onLetterOpened]);

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 3.7 + (i % 5) * 4.2) % 98}%`,
        size: 2.5 + (i % 4) * 1.4,
        duration: 7 + (i % 6) * 2.1,
        delay: -(i * 1.3),
        opacity: 0.35 + (i % 3) * 0.2,
      })),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 5.9 + 3) % 94}%`,
        top: `${(i * 7.3 + 4) % 90}%`,
        size: 1.5 + (i % 3) * 1,
        duration: 2.4 + (i % 4) * 0.9,
        delay: i * 0.35,
      })),
    []
  );

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="animate-fade-up absolute inset-x-3 top-3 bottom-14 z-30 mx-auto flex max-w-[920px] flex-col overflow-hidden rounded-[12px] border border-white/18 bg-[#202124] shadow-[0_28px_72px_rgba(0,0,0,0.85)]"
    >
      {/* Authentic Google Chrome tab strip */}
      <div className="flex h-9 shrink-0 items-end justify-between bg-[#1b1c1f] pl-2">
        <div className="flex items-center">
          <div className="flex items-center gap-2 rounded-t-[10px] bg-[#323639] px-3 py-1.5 text-[11.5px] font-medium text-[#e8eaed]">
            <ChromeBadgeIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="max-w-[200px] truncate">Happy New Year, Helmut</span>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="ml-4 rounded-full p-0.5 text-[#9aa0a6] hover:bg-white/14 hover:text-white"
              aria-label="Close tab"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => sound.playClick()}
            className="mb-1 ml-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#9aa0a6] hover:bg-white/10 hover:text-white"
            aria-label="New tab"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex h-full items-stretch self-stretch">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#c4c7c5] transition-colors hover:bg-white/10"
            aria-label="Minimize"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => sound.playClick()}
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#c4c7c5] transition-colors hover:bg-white/10"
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
            className="flex h-full w-11 cursor-pointer items-center justify-center text-[#c4c7c5] transition-colors hover:bg-[#c42b1c] hover:text-white"
            aria-label="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Authentic Google Chrome address bar */}
      <div className="flex shrink-0 items-center gap-2 border-b border-black/35 bg-[#323639] px-2.5 py-1.5 text-[#bdc1c6]">
        <div className="flex items-center gap-0.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full opacity-45">
            <ArrowLeft className="h-3.5 w-3.5" />
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full opacity-45">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <button
            type="button"
            onClick={() => sound.playClick()}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-white/10"
            aria-label="Reload"
          >
            <RotateCw className="h-3 w-3" />
          </button>
        </div>

        <div className="flex flex-1 items-center gap-2 rounded-full bg-[#202124] px-3 py-1 text-[11.5px] text-[#e8eaed]">
          <Lock className="h-3 w-3 shrink-0 text-[#8ab4f8]" />
          <span className="truncate font-mono-ui text-[11px] text-[#d2d6dc]">
            file:///C:/Users/Helmut/Desktop/happy_new_year_helmut.html
          </span>
          <Star className="ml-auto h-3.5 w-3.5 shrink-0 fill-[#f6c453] text-[#f6c453]" />
        </div>
      </div>

      {/* Festive New Year's HTML Letter Viewport */}
      <div
        className="relative flex-1 overflow-y-auto px-4 py-8 sm:px-8 sm:py-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, #263156 0%, #141c35 45%, #0a0f1f 100%)',
        }}
      >
        {/* Warm golden twinkling background stars */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden" style={{ position: 'absolute' }} aria-hidden="true">
          {stars.map((s) => (
            <span
              key={s.id}
              className="animate-star-twinkle absolute rounded-full bg-[#ffe6a8]"
              style={{
                left: s.left,
                top: s.top,
                width: `${s.size}px`,
                height: `${s.size}px`,
                animationDuration: `${s.duration}s`,
                animationDelay: `${s.delay}s`,
              }}
            />
          ))}
        </div>

        {/* Soft cozy snowfall across the midnight sky */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {snowflakes.map((f) => (
            <span
              key={f.id}
              className="animate-snow-fall absolute -top-3 rounded-full bg-white"
              style={{
                left: f.left,
                width: `${f.size}px`,
                height: `${f.size}px`,
                opacity: f.opacity,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
              }}
            />
          ))}
        </div>

        {/* Subtle warm candlelight bokeh glow behind the parchment letter */}
        <div
          className="pointer-events-none absolute top-14 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#f5c26b]/14 blur-3xl"
          aria-hidden="true"
        />

        {/* Centered Holiday Parchment Card */}
        <article className="relative z-10 mx-auto max-w-[660px] rounded-[14px] border border-[#d9be8d] bg-gradient-to-b from-[#fffaf0] via-[#fcf4e5] to-[#f4e6cc] px-6 py-8 text-[#2c201a] shadow-[0_24px_70px_rgba(0,0,0,0.62),0_0_0_4px_rgba(217,190,141,0.18)] sm:px-12 sm:py-11">
          {/* Subtle top gold accent rule */}
          <div className="pointer-events-none absolute inset-3 rounded-[9px] border border-[#c9a973]/40" aria-hidden="true" />

          {/* Header ornament */}
          <div className="relative text-center">
            <h1 className="font-title text-[28px] font-bold tracking-[0.06em] text-[#2c201a] sm:text-[34px]">
              Happy New Year
            </h1>
            <OakLeafDivider />
          </div>

          {/* Opening Quote */}
          <blockquote className="font-story relative mx-auto my-6 max-w-[560px] border-l-2 border-[#c29755] pl-4 text-[14.5px] leading-[1.78] text-[#594233] italic sm:text-[15.5px]">
            &ldquo;Nothing can match the treasure of common memories, of trials
            endured together, of quarrels and reconciliations and generous
            emotions. It is idle, having planted an acorn in the morning, to
            expect that afternoon to sit in the shade of the oak.&rdquo;
          </blockquote>

          {/* Verbatim Letter Body */}
          <div className="font-story relative space-y-4 text-[15px] leading-[1.82] text-[#2f221b] select-text sm:text-[15.8px]">
            <p className="text-[17px] font-bold text-[#1f1510]">
              Hey, Helmut!
            </p>

            <p>
              I&apos;m not particularly good at writing letters, but I simply felt
              like telling you how glad I am that I got to meet you this year.
            </p>

            <p>
              It&apos;s pretty cool that we&apos;ve managed to grow a small, but
              rather sturdy oak tree together. And it would be even nicer if we
              kept taking care of it and enjoying the process. Of course, life
              happens, and there&apos;s no way to know what the future holds, so
              this is just one of my wishes for the coming year. But even if our
              paths happen to diverge at some point, I want you to know that
              I&apos;m genuinely happy I got to know you.
            </p>

            <p>
              And, at the same time, I&apos;m quite happy that I don&apos;t know
              you completely. Actually, I think I like that part even more.
              There&apos;s something lovely about never quite running out of
              things to discover about someone. There&apos;s always another
              question to ask, another thought to share, another little detail to
              learn. I like knowing that there&apos;s still so much room for
              curiosity, surprises and imagination.
            </p>

            <p>
              It&apos;s funny how I came looking for a language-learning partner
              and ended up with someone I talk to every single day about
              practically everything.
            </p>

            <p>
              I love our little imaginary world, the one that exists entirely
              thanks to both of us. I love our jokes, our sometimes absolutely
              absurd conversations, our misunderstandings and disagreements. I
              honestly don&apos;t think I have enough fingers to count all the
              things we&apos;ve come up with and done together. And that&apos;s
              just wonderful.
            </p>

            <p>
              I sometimes think that if a random person stumbled upon our chat
              history, they wouldn&apos;t understand a single thing. And I LOVE
              that
            </p>

            <p>
              I&apos;m incredibly grateful for all the initiative, time and effort
              you&apos;ve put into our little joint projects. I genuinely admire
              how easily you get excited about an idea, the enthusiasm you bring
              to things and your endless creativity. These are exactly the
              qualities that have made me grow so fond of you.
            </p>

            <p>
              You&apos;re also a good friend, and I don&apos;t think that&apos;s
              something I can say based only on how you treat me. I&apos;ve
              noticed it in the way you interact with other people, too. The
              responsibility, respect and consideration you show towards your
              friends and acquaintances are genuinely admirable. I think the way
              someone treats people around them says quite a lot about who they
              are, and I really appreciate that quality in you.
            </p>

            <p>
              I also hope you never lose that part of yourself - the part that
              gets excited about new ideas, wants to figure things out, isn&apos;t
              afraid to try something unfamiliar and somehow manages to turn even
              the most ordinary things into something interesting. I hope you
              always have enough curiosity to explore, enough courage to start
              things and enough patience to see them through. Гори сам и зажигай
              других!
            </p>

            <p>
              I wish you a year full of things that make you genuinely happy. New
              experiences, interesting projects, good people, unexpected
              opportunities and achievements you can be proud of.
            </p>

            <p>
              And now, a few very specific wishes: finally finish that thesis next
              year, build an AI project that makes you an unreasonable amount of
              money, and PLEASE fix your sleep schedule once and for all!
            </p>

            <p>
              Also, don&apos;t forget to keep an eye on me, come up with new
              tasks for my board, teach me new things and, hopefully, have another
              chat with me at 3:33 (if my heart can handle it).
            </p>

            <p>
              I&apos;m looking forward to seeing what the next year brings!
            </p>
          </div>

          <OakLeafDivider />

          {/* Sign-off with tiny pixel cat-ear Karina postage-stamp cameo */}
          <div className="relative flex flex-col items-center justify-center gap-3 pt-1 text-center sm:flex-row sm:gap-5">
            <div className="rounded-[6px] border-2 border-[#c9a161] bg-[#0c0c0c] p-1 shadow-[0_6px_16px_rgba(44,32,26,0.22)]">
              <img
                src={ASSETS.karinaPixelCmd}
                alt="Karina"
                className="h-14 w-14 rounded-[3px] object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <p className="font-story text-[19px] font-semibold text-[#2c201a] italic sm:text-[21px]">
              Happy New Year, little leaf
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
