import { useEffect, useState } from 'react';
import { BrakeRotorSvg, BrakeRotorLightSheen, BikeFastWordmarkSvg } from './BikeFastLogo';

interface OpeningIntroProps {
  onComplete: () => void;
  lang: 'en' | 'ar';
}

/**
 * Signature opening sequence:
 * 1) "BIKE FAST" wordmark glides in from the RIGHT and locks at center.
 * 2) CNC-machined steel brake disc rotor rushes in from the LEFT spinning fast
 *    beneath a stationary studio light reflection, brakes sharply with realistic
 *    deceleration and damped mechanical settle right behind "BIKE FAST".
 */
export function OpeningIntro({ onComplete, lang }: OpeningIntroProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onComplete();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 3200);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 3700);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setExiting(true);
        window.setTimeout(onComplete, 260);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onComplete, 240);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center intro-carbon-backdrop overflow-hidden ${
        exiting ? 'anim-curtain-exit pointer-events-none' : ''
      }`}
      role="region"
      aria-label="Bike Fast opening animation"
      dir="ltr"
    >
      {/* Subtle architectural crosshair ticks framing the lockup */}
      <div className="pointer-events-none absolute inset-6 sm:inset-10 border border-[#6EB0B8]/10">
        <span className="absolute -top-px -left-px h-5 w-5 border-t border-l border-[#6EB0B8]/40" />
        <span className="absolute -top-px -right-px h-5 w-5 border-t border-r border-[#6EB0B8]/40" />
        <span className="absolute -bottom-px -left-px h-5 w-5 border-b border-l border-[#6EB0B8]/40" />
        <span className="absolute -bottom-px -right-px h-5 w-5 border-b border-r border-[#6EB0B8]/40" />
      </div>

      {/* Assembled Logo Stage */}
      <div className="relative flex items-center justify-center w-full max-w-[780px] px-6 sm:px-10">
        <div className="anim-lockup-settle relative flex items-center justify-center w-full aspect-[680/300]">
          {/* Brake Disc Rotor Assembly — rushes in from LEFT while spinning */}
          <div
            className="anim-rotor-enter absolute left-[2%] sm:left-[4%] top-1/2 -translate-y-1/2 w-[40%] sm:w-[38%] aspect-square z-0"
            style={{ willChange: 'transform, opacity, filter' }}
          >
            {/* Spinning machined steel disc & bolts */}
            <div className="anim-rotor-spin relative w-full h-full" style={{ willChange: 'transform' }}>
              <BrakeRotorSvg className="w-full h-full drop-shadow-[0_18px_38px_rgba(0,0,0,0.92)]" />
            </div>

            {/* Stationary overhead studio light reflection so steel glints realistically as it spins */}
            <BrakeRotorLightSheen />

            {/* Crisp subtle brake-stop rim flash right as the rotor halts */}
            <div
              className="anim-brake-flash pointer-events-none absolute inset-[-6%] rounded-full border border-[#A9E2E8]/45"
              style={{
                background:
                  'radial-gradient(circle, transparent 58%, rgba(155, 218, 224, 0.22) 72%, transparent 82%)',
              }}
              aria-hidden="true"
            />
          </div>

          {/* BIKE FAST Wordmark — glides in from RIGHT and locks at center */}
          <div
            className="anim-wordmark-enter relative z-10 w-[75%] sm:w-[71%] ml-[19%] sm:ml-[18%]"
            style={{ willChange: 'transform, opacity' }}
          >
            <BikeFastWordmarkSvg className="w-full h-auto" />
          </div>

          {/* Metallic sheen sweep once the brake disc locks in place */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-20">
            <div className="anim-sheen-pass absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#B8EAEE]/26 to-transparent" />
          </div>
        </div>
      </div>

      {/* Quiet Skip affordance */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-8 sm:bottom-10 px-5 py-2 text-xs font-medium tracking-wider uppercase text-[#93A5BA] hover:text-[#E6EDF5] border border-[#243347] hover:border-[#6EB0B8]/60 bg-[#0D1624]/80 transition-colors cursor-pointer whitespace-nowrap"
      >
        {lang === 'ar' ? 'تخطي' : 'Skip Intro'}
      </button>
    </div>
  );
}
