import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Play, RotateCcw } from 'lucide-react';
import { RoutePath } from '../types/store';
import { Header } from './Header';

export const VIDEO_URL = 'https://thinkingods.com/demos/peacock-hero/hero.mp4';
// Change REVEAL_AT (seconds) if the peacock fan opens at a different moment in your clip.
export const REVEAL_AT = 6.0;
// Change FAN_OPEN (seconds) to fade the giant word behind the fully opened train.
export const FAN_OPEN = 7.0;

interface PeacockHeroProps {
  onNavigate: (route: RoutePath, hash?: string) => void;
  bagCount: number;
  wishlistCount: number;
  onOpenBag: () => void;
  memberName?: string;
  active: boolean; // starts cleanly once splash screen finishes
}

const THUMB_CROPS: {
  id: string;
  label: string;
  index: string;
  caption: string;
  stat: string;
  crop: string;
  route: RoutePath;
}[] = [
  {
    id: 'weave',
    label: 'WEAVE',
    index: '01',
    caption: 'Korvai Peacock Crest',
    stat: 'Hand · Loom',
    crop: '0.50,0.42,0.18',
    route: 'shop',
  },
  {
    id: 'drape',
    label: 'DRAPE',
    index: '02',
    caption: 'Structural Eye-Spots',
    stat: '6.2 Yards',
    crop: '0.36,0.30,0.22',
    route: 'lookbook',
  },
];

function drawVideoCrop(video: HTMLVideoElement, canvas: HTMLCanvasElement, cropStr: string) {
  if (!video.videoWidth || !video.videoHeight) return false;
  const parts = cropStr.split(',').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
  const [fx, fy, fsize] = parts;
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const side = Math.min(vw, vh) * fsize;
  const sx = Math.max(0, Math.min(vw - side, vw * fx - side / 2));
  const sy = Math.max(0, Math.min(vh - side, vh * fy - side / 2));
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  try {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, sx, sy, side, side, 0, 0, canvas.width, canvas.height);
    return true;
  } catch {
    return false;
  }
}

export const PeacockHero: React.FC<PeacockHeroProps> = ({
  onNavigate,
  bagCount,
  wishlistCount,
  onOpenBag,
  memberName,
  active,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const revealedRef = useRef(false);
  const fannedRef = useRef(false);
  const thumbsDrawnRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isFanned, setIsFanned] = useState(false);
  const [isReduced, setIsReduced] = useState(false);
  const [thumbsVisible, setThumbsVisible] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const paintThumbnails = useCallback(() => {
    const video = videoRef.current;
    if (!video || thumbsDrawnRef.current) return;
    let paintedAny = false;
    THUMB_CROPS.forEach((item, idx) => {
      const canvas = canvasRefs.current[idx];
      if (canvas && drawVideoCrop(video, canvas, item.crop)) {
        paintedAny = true;
      }
    });
    if (paintedAny) {
      thumbsDrawnRef.current = true;
      setThumbsVisible(true);
    }
  }, []);

  const revealAll = useCallback(() => {
    if (!revealedRef.current) {
      revealedRef.current = true;
      setIsRevealed(true);
    }
    paintThumbnails();
  }, [paintThumbnails]);

  const fadeGhostWord = useCallback(() => {
    if (!fannedRef.current) {
      fannedRef.current = true;
      setIsFanned(true);
    }
  }, []);

  const sampleBackdropColor = useCallback(() => {
    const video = videoRef.current;
    const heroEl = heroRef.current;
    if (!video || !heroEl || !video.videoWidth || !video.videoHeight) return;
    try {
      const sampler = document.createElement('canvas');
      sampler.width = 1;
      sampler.height = 1;
      const ctx = sampler.getContext('2d');
      if (!ctx) return;
      const sx = video.videoWidth * 0.94;
      const sy = video.videoHeight * 0.12;
      const sw = Math.max(1, video.videoWidth * 0.04);
      const sh = Math.max(1, video.videoHeight * 0.04);
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, 1, 1);
      const data = ctx.getImageData(0, 0, 1, 1).data;
      const [r, g, b, a] = data;
      if (a > 200) {
        const bgHex = `rgb(${r}, ${g}, ${b})`;
        const gr = Math.round(r * 0.8);
        const gg = Math.round(g * 0.8);
        const gb = Math.round(b * 0.8);
        const ghostHex = `rgb(${gr}, ${gg}, ${gb})`;
        document.documentElement.style.setProperty('--bg', bgHex);
        document.documentElement.style.setProperty('--ghost', ghostHex);
      }
    } catch {
      // Fallback gracefully to CSS :root tokens when pixel readback is blocked
    }
  }, []);

  const startPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true; // explicitly set property before play()
    const promise = video.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => {
          setAutoplayBlocked(true);
          // Even if autoplay is blocked, never leave the hero blank forever
          setIsPlaying(true);
        });
    } else {
      setIsPlaying(true);
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!active) {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // ignore seek error before metadata
      }
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setIsReduced(true);
      setIsPlaying(true);
      fadeGhostWord();
      const jumpToEnd = () => {
        try {
          if (video.duration && Number.isFinite(video.duration)) {
            video.currentTime = Math.max(0, video.duration - 0.05);
          }
        } catch {
          // ignore seek errors
        }
        revealAll();
      };
      if (video.readyState >= 2) {
        jumpToEnd();
      } else {
        video.addEventListener('loadeddata', jumpToEnd, { once: true });
      }
      revealAll();
      return;
    }

    const onLoadedData = () => {
      sampleBackdropColor();
      startPlayback();
    };

    const onTimeUpdate = () => {
      if (video.currentTime > 0.05) {
        setIsPlaying(true);
      }
      if (video.currentTime >= REVEAL_AT) {
        revealAll();
      }
      if (video.currentTime >= FAN_OPEN) {
        fadeGhostWord();
      }
    };

    const onEnded = () => {
      revealAll();
      fadeGhostWord();
    };

    const onError = () => {
      setIsPlaying(true);
      revealAll();
      fadeGhostWord();
    };

    video.addEventListener('loadeddata', onLoadedData);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onError);

    // If loadeddata already fired (readyState >= 2), start immediately
    if (video.readyState >= 2) {
      onLoadedData();
    } else {
      startPlayback();
    }

    // Hard 12s safety timeout so the hero is never left blank
    const safetyTimer = window.setTimeout(() => {
      revealAll();
    }, 12000);

    return () => {
      window.clearTimeout(safetyTimer);
      video.removeEventListener('loadeddata', onLoadedData);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onError);
    };
  }, [active, fadeGhostWord, revealAll, sampleBackdropColor, startPlayback]);

  const handleManualPlay = () => {
    setAutoplayBlocked(false);
    startPlayback();
  };

  const handleReplay = () => {
    const video = videoRef.current;
    revealedRef.current = false;
    fannedRef.current = false;
    thumbsDrawnRef.current = false;
    setIsRevealed(false);
    setIsFanned(false);
    setThumbsVisible(false);
    setAutoplayBlocked(false);
    if (video) {
      try {
        video.currentTime = 0;
      } catch {
        // ignore seek error
      }
      setIsPlaying(true);
      video.muted = true;
      video.play().catch(() => {
        setAutoplayBlocked(true);
      });
    }
  };

  return (
    <section
      ref={heroRef}
      className={`peacock-hero ${isPlaying ? 'is-playing' : ''} ${
        isRevealed ? 'is-revealed' : ''
      } ${isFanned ? 'is-fanned' : ''} ${isReduced ? 'is-reduced' : ''}`}
      data-testid="peacock-hero"
      aria-label="Yashika Boutique Hero"
    >
      {/* Full-bleed peacock video — NO loop so final frame holds */}
      <video
        ref={videoRef}
        src={VIDEO_URL}
        muted
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        className="peacock-video"
      />

      {/* Giant word BEHIND the bird via mix-blend-mode: darken */}
      <div className="peacock-ghost-word" aria-hidden="true">
        YASHIKA
      </div>

      {/* Measured color-mix legibility overlay */}
      <div className="peacock-legibility" aria-hidden="true" />

      {/* Top Navigation Overlay */}
      <Header
        currentRoute="home"
        onNavigate={onNavigate}
        bagCount={bagCount}
        wishlistCount={wishlistCount}
        onOpenBag={onOpenBag}
        memberName={memberName}
        isHeroOverlay
        heroRevealed={isRevealed}
      />

      {/* Autoplay-blocked frosted play pill */}
      {autoplayBlocked && (
        <button
          type="button"
          onClick={handleManualPlay}
          className="frosted-pill fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono-label text-[11px] text-[var(--ink)] shadow-lg cursor-pointer hover:bg-[var(--paper)] transition-colors"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Play intro</span>
        </button>
      )}

      {/* Main Hero Content Container */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-0 min-[901px]:px-8 lg:px-12 pt-4 min-[901px]:pt-[72px] pb-6 min-[901px]:pb-8">
        {/* Middle two-column composition */}
        <div className="my-auto flex flex-col min-[901px]:flex-row min-[901px]:items-center min-[901px]:justify-between gap-10">
          {/* Left Copy Column — pushed ~76px down on desktop to clear giant word */}
          <div className="max-w-[470px] min-[901px]:mt-[76px]">
            <div
              className="rv flex items-center gap-3 mb-5"
              style={{ '--d': 1 } as React.CSSProperties}
            >
              <span className="inline-block w-[28px] h-[1px] bg-[var(--ink)]" />
              <span className="font-mono-label text-[10px] text-[var(--ink-2)]">
                Heirloom Saree House · Est. Delhi NCR
              </span>
            </div>

            <h1
              className="rv font-serif-display font-normal text-[var(--ink)] leading-[0.95] tracking-[-0.015em]"
              style={
                {
                  '--d': 2,
                  fontSize: 'clamp(44px, 5vw, 76px)',
                  textWrap: 'balance',
                } as React.CSSProperties
              }
            >
              Drapes that open in{' '}
              <em className="italic text-[var(--cobalt)]">full colour</em>
            </h1>

            <p
              className="rv mt-5 text-[15px] leading-[1.6] text-[var(--ink-2)] max-w-[42ch]"
              style={{ '--d': 3 } as React.CSSProperties}
            >
              Handwoven Kanjeevaram, Banarasi, and Chanderi silk sarees crafted
              in quiet partnership with India’s master pit-loom weavers.
            </p>

            <div
              className="rv mt-7 flex flex-wrap items-center gap-5"
              style={{ '--d': 4 } as React.CSSProperties}
            >
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="peacock-gold-btn inline-flex items-center gap-3 rounded-full pl-6 pr-2.5 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap"
              >
                <span>Shop the collection</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#10201F] text-[#F3F0E7]">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('lookbook')}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ink)] underline underline-offset-4 decoration-[var(--line)] hover:decoration-[var(--cobalt)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore lookbook</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Cluster: Trust row + Two dark final-frame crop cards */}
          <div className="w-full min-[901px]:w-[min(400px,34vw)] flex flex-col gap-4">
            <div
              className="rv flex items-center gap-3.5"
              style={{ '--d': 5 } as React.CSSProperties}
            >
              <div className="flex -space-x-2.5 shrink-0" aria-hidden="true">
                <span
                  className="w-7 h-7 rounded-full border-2 border-[var(--bg)]"
                  style={{
                    background: 'linear-gradient(135deg, #1F55A8, #3D7BE0)',
                  }}
                />
                <span
                  className="w-7 h-7 rounded-full border-2 border-[var(--bg)]"
                  style={{
                    background: 'linear-gradient(135deg, #0E7A5F, #2DB08D)',
                  }}
                />
                <span
                  className="w-7 h-7 rounded-full border-2 border-[var(--bg)]"
                  style={{
                    background: 'linear-gradient(135deg, #B8862A, #E2B85A)',
                  }}
                />
                <span
                  className="w-7 h-7 rounded-full border-2 border-[var(--bg)]"
                  style={{
                    background: 'linear-gradient(135deg, #10201F, #1F55A8)',
                  }}
                />
              </div>
              <span className="font-mono-label text-[9.5px] text-[var(--ink-2)] leading-tight">
                Woven for heirloom moments
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 items-start">
              {THUMB_CROPS.map((card, idx) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onNavigate(card.route)}
                  className={`rv hero-card group p-3 text-left cursor-pointer transition-transform duration-300 hover:-translate-y-1 ${
                    idx === 1 ? 'hero-second-card min-[901px]:mt-[18px]' : ''
                  }`}
                  style={{ '--d': 6 + idx } as React.CSSProperties}
                  aria-label={`Explore ${card.caption}`}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-mono-label text-[9px] text-[#F3F0E7]/65">
                      {card.label}
                    </span>
                    <span className="font-mono-label text-[9px] text-[#E2B85A] tabular-nums">
                      {card.index}
                    </span>
                  </div>

                  {/* Square canvas thumbnail showing final-frame crop */}
                  <div className="hero-thumb-placeholder relative aspect-square w-full overflow-hidden rounded-[14px]">
                    <canvas
                      ref={(el) => {
                        canvasRefs.current[idx] = el;
                      }}
                      width={480}
                      height={480}
                      data-crop={card.crop}
                      className={`h-full w-full object-cover transition-opacity duration-700 ${
                        thumbsVisible ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0B1514]/90 to-transparent flex items-end p-2.5"
                    >
                      <span className="font-mono-label text-[8.5px] text-[#F3F0E7]/90 leading-tight">
                        {card.caption}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-2">
                    <span className="font-serif-display text-[22px] sm:text-[24px] leading-none text-[#F3F0E7]">
                      {card.stat}
                    </span>
                    <div className="flex items-center gap-1 pb-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E2B85A]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F3F0E7]/25" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F3F0E7]/25" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div
          className="rv mt-8 min-[901px]:mt-0 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-4"
          style={{ '--d': 8 } as React.CSSProperties}
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono-label text-[10px] text-[var(--ink-3)]">
              Species 03
            </span>
            <span className="font-serif-display italic text-[19px] text-[var(--ink)]">
              Pavo cristatus
            </span>
          </div>

          <span className="frosted-pill rounded-full px-3.5 py-1 font-mono-label text-[9.5px] text-[var(--ink)] tabular-nums">
            Delhi NCR · 28.61° N
          </span>

          <button
            type="button"
            onClick={handleReplay}
            className="frosted-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono-label text-[9.5px] text-[var(--ink)] hover:bg-[var(--paper)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Replay intro</span>
          </button>
        </div>
      </div>
    </section>
  );
};
