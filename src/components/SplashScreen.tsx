import React, { useEffect, useState } from 'react';
import { ThreeSilkCanvas } from './ThreeSilkCanvas';

interface SplashScreenProps {
  onComplete: () => void;
}

const SPLASH_LOGO_SRC = '/assets/aistudio/Yashika_Boutique_Peacock_Emblem__1__12319b0a.png';
// Strict 3–5s total splash experience: starts exiting at 3.1s, gone by 3.65s
const AUTO_DISMISS_MS = 3100;
const EXIT_TRANSITION_MS = 550;

/**
 * Fast, luminous 3D Atelier Splash Screen for Yashika Boutique.
 * Renders the transparent crowned Peacock Emblem immediately at frame 0 while
 * orbiting Three.js zari rings & floating gems animate smoothly behind it.
 * Automatically transitions into the Peacock hero in ~3.6 seconds.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [exiting, setExiting] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const dismiss = () => {
    setExiting((prev) => {
      if (prev) return true;
      window.setTimeout(() => onComplete(), EXIT_TRANSITION_MS);
      return true;
    });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dismiss();
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    setTilt({ x: -ny * 7, y: nx * 9 });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className={`splash-overlay splash-porcelain ${exiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-label="Yashika Boutique 3D signature intro"
      data-testid="splash-screen"
    >
      {/* Live non-blocking Three.js 3D Gold Astrolabe, Gems & Motes */}
      <ThreeSilkCanvas variant="splash" />

      {/* Warm luminous radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(46% 42% at 50% 48%, rgba(255,255,255,0.88) 0%, rgba(250,246,238,0.42) 56%, rgba(226,232,225,0.2) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Hairline antique gold frame */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-7 rounded-[28px] border border-[#B8862A]/22"
        aria-hidden="true"
      />

      {/* Top minimal header */}
      <div className="relative z-10 w-full flex items-center justify-between px-8 sm:px-12 pt-7">
        <span className="font-mono-label text-[9.5px] text-[#4E5E58]">
          Yashika Atelier · Est. Delhi NCR
        </span>
        <button
          type="button"
          onClick={dismiss}
          className="font-mono-label text-[9.5px] text-[#10201F]/75 hover:text-[#10201F] border border-[#10201F]/18 hover:border-[#B8862A]/70 bg-white/75 rounded-full px-4 py-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          Skip
        </button>
      </div>

      {/* Center instant-paint transparent Peacock Emblem with 3D pointer tilt */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div
          className="splash-logo-instant relative w-full max-w-[440px] sm:max-w-[540px] md:max-w-[600px]"
          style={{
            transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: 'transform 0.22s cubic-bezier(0.2, 0.7, 0.1, 1)',
          }}
        >
          <img
            src={SPLASH_LOGO_SRC}
            alt="Yashika Boutique — Official Peacock Emblem"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-auto select-none pointer-events-none drop-shadow-[0_18px_36px_rgba(14,50,90,0.16)]"
            draggable={false}
          />
        </div>

        <p className="splash-subline-instant font-mono-label text-[10px] sm:text-[11px] text-[#2E3D3A] mt-3 max-w-[46ch]">
          Heirloom Kanjeevaram · Banarasi · Chanderi · Bridal Silk
        </p>
      </div>

      {/* Fast 3.1s auto-dismiss gold progress hairline */}
      <div className="relative z-10 pb-8 px-8 w-full flex flex-col items-center gap-2.5">
        <div className="w-44 sm:w-56 h-[2px] rounded-full bg-[#10201F]/12 overflow-hidden">
          <div className="splash-bar-fill-fast h-full bg-gradient-to-r from-[#0E4696] via-[#0A7C66] to-[#C9962E]" />
        </div>
        <span className="font-mono-label text-[8.5px] text-[#4E5E58]/80">
          Opening the atelier
        </span>
      </div>
    </div>
  );
};
