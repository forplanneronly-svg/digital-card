import { type ReactNode, useEffect, useState } from 'react';
import { Check, Copy, Monitor } from 'lucide-react';

type GateStatus = 'checking' | 'ok' | 'mobile_tablet' | 'not_chrome';

/** Crisp Google Chrome logo icon for the browser gate */
function ChromeLogo({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#fff" />
      <path fill="#ea4335" d="M24 2a22 22 0 0 1 19.05 11H24a11 11 0 0 0-9.53 5.5L7.68 9.24A21.92 21.92 0 0 1 24 2Z" />
      <path fill="#fbbc04" d="M43.05 13A22 22 0 0 1 24 46l7.83-13.57A11 11 0 0 0 24 13h19.05Z" />
      <path fill="#34a853" d="M24 46A22 22 0 0 1 7.68 9.24l6.79 11.76A11 11 0 0 0 31.83 32.43L24 46Z" />
      <circle cx="24" cy="24" r="10.2" fill="#fff" />
      <circle cx="24" cy="24" r="8.2" fill="#1a73e8" />
    </svg>
  );
}

function isMobileOrTablet(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const mobileTabletUa =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Tablet|PlayBook|Silk/i.test(ua);
  const isIpadDesktopMode =
    navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
  const isSmallScreen = window.innerWidth < 768;
  const isCoarseTablet =
    window.matchMedia?.('(pointer: coarse)').matches && window.innerWidth < 1100;
  return mobileTabletUa || isIpadDesktopMode || isSmallScreen || isCoarseTablet;
}

function isDesktopChromeSync(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;
  const ua = navigator.userAgent || '';
  const excluded =
    /Edg\/|Edge\/|OPR\/|Opera|Vivaldi|YaBrowser|SamsungBrowser|UCBrowser|DuckDuckGo|Firefox|FxiOS|Brave|DuckDuck/i.test(
      ua
    );
  if (excluded) return false;
  const isChromeUa = /Chrome|CriOS/i.test(ua);
  const isSafariOnly = /Safari/i.test(ua) && !/Chrome|CriOS/i.test(ua);
  return isChromeUa && !isSafariOnly;
}

export function DeviceBrowserGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<GateStatus>(() => {
    if (isMobileOrTablet()) return 'mobile_tablet';
    if (!isDesktopChromeSync()) return 'not_chrome';
    return 'ok';
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    const evaluate = async () => {
      if (isMobileOrTablet()) {
        if (active) setStatus('mobile_tablet');
        return;
      }
      if (!isDesktopChromeSync()) {
        if (active) setStatus('not_chrome');
        return;
      }
      const nav = navigator as Navigator & {
        brave?: { isBrave?: () => Promise<boolean> };
      };
      if (nav.brave?.isBrave) {
        try {
          const isBrave = await nav.brave.isBrave();
          if (isBrave && active) {
            setStatus('not_chrome');
            return;
          }
        } catch {
          // ignore
        }
      }
      if (active) setStatus('ok');
    };

    evaluate();
    window.addEventListener('resize', evaluate);
    return () => {
      active = false;
      window.removeEventListener('resize', evaluate);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: ignore if clipboard API unavailable
    }
  };

  if (status === 'ok') {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[#09080c] p-6 text-white">
      <div
        className="flex w-full max-w-md flex-col items-center rounded-2xl border border-white/10 bg-[#121118]/95 px-8 py-10 text-center shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(110, 140, 210, 0.14) 0%, transparent 62%)',
        }}
      >
        {status === 'mobile_tablet' ? (
          <>
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/6 text-[#dbe7ff]">
              <Monitor className="h-8 w-8" />
            </div>
            <h1 className="mt-6 text-xl font-semibold tracking-tight text-white">
              Please open this on a computer
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#9ca3b5]">
              This experience is designed for desktop screens and is not available on phones or tablets.
            </p>
          </>
        ) : (
          <>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/6 p-2 shadow-[0_0_28px_rgba(66,133,244,0.22)]">
              <ChromeLogo className="h-12 w-12" />
            </div>
            <h1 className="mt-6 text-xl font-semibold tracking-tight text-white">
              Please open this in Google Chrome
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#9ca3b5]">
              For the best experience, copy this link and open it in Google Chrome on your computer.
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-5 py-2 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-white/18"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#6ee7a0]" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
