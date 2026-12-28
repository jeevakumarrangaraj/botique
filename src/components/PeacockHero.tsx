import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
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
  }, []);

  const fadeGhostWord = useCallback(() => {
    if (!fannedRef.current) {
      fannedRef.current = true;
      setIsFanned(true);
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
        paintThumbnails();
      };
      if (video.readyState >= 2) {
        jumpToEnd();
      } else {
        video.addEventListener('loadeddata', jumpToEnd, { once: true });
      }
      revealAll();
      return;
    }

    let playStarted = false;
    const onCanPlay = () => {
      if (playStarted) return;
      playStarted = true;
      startPlayback();
    };

    const onTimeUpdate = () => {
      const t = video.currentTime;
      if (t > 0.05) {
        setIsPlaying((prev) => (prev ? prev : true));
      }
      if (!revealedRef.current && t >= REVEAL_AT) {
        revealAll();
      }
      if (!fannedRef.current && t >= FAN_OPEN) {
        fadeGhostWord();
      }
    };

    const onEnded = () => {
      revealAll();
      fadeGhostWord();
      // Paint small crop thumbnails only once after playback finishes so zero GPU readback stalls the video
      window.setTimeout(() => paintThumbnails(), 80);
    };

    const onError = () => {
      setIsPlaying(true);
      revealAll();
      fadeGhostWord();
    };

    video.addEventListener('canplay', onCanPlay, { once: true });
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onError);

    // Wait for enough buffer before playing to prevent initial frame stutter
    if (video.readyState >= 3) {
      onCanPlay();
    } else if (video.readyState >= 2) {
      window.setTimeout(onCanPlay, 60);
    }

    // Hard 12s safety timeout so the hero is never left blank
    const safetyTimer = window.setTimeout(() => {
      revealAll();
    }, 12000);

    return () => {
      window.clearTimeout(safetyTimer);
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onError);
    };
  }, [active, fadeGhostWord, paintThumbnails, revealAll, startPlayback]);

  const handleManualPlay = () => {
    setAutoplayBlocked(false);
    startPlayback();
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
      {/* Media stage: full-bleed background on desktop, framed top peacock showcase on phones */}
      <div className="peacock-media-stage min-[901px]:absolute min-[901px]:inset-0">
        {/* Full-bleed peacock video — NO loop so final frame holds */}
        <video
          ref={videoRef}
          src={VIDEO_URL}
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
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
      </div>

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
          className="frosted-pill fixed left-1/2 top-[24svh] min-[901px]:top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono-label text-[10.5px] text-[var(--ink)] shadow-lg cursor-pointer hover:bg-[var(--paper)] transition-colors"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Play intro</span>
        </button>
      )}

      {/* Main Hero Content Container */}
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between px-4 min-[901px]:px-8 lg:px-12 -mt-6 min-[901px]:mt-0 pt-0 min-[901px]:pt-[72px] pb-4 min-[901px]:pb-8">
        {/* Middle two-column composition */}
        <div className="my-auto flex flex-col min-[901px]:flex-row min-[901px]:items-center min-[901px]:justify-between gap-7 min-[901px]:gap-10">
          {/* Left Copy Column — pushed ~76px down on desktop to clear giant word */}
          <div className="max-w-[470px] min-[901px]:mt-[76px]">
            <div
              className="rv flex items-center gap-2.5 min-[901px]:gap-3 mb-3 min-[901px]:mb-5"
              style={{ '--d': 1 } as React.CSSProperties}
            >
              <span className="inline-block w-[22px] min-[901px]:w-[28px] h-[1px] bg-[var(--ink)]" />
              <span className="font-mono-label text-[9px] min-[901px]:text-[10px] text-[var(--ink-2)]">
                Heirloom Saree House · Est. Delhi NCR
              </span>
            </div>

            <h1
              className="rv font-serif-display font-normal text-[var(--ink)] leading-[0.95] tracking-[-0.015em]"
              style={
                {
                  '--d': 2,
                  fontSize: 'clamp(40px, 5vw, 76px)',
                  textWrap: 'balance',
                } as React.CSSProperties
              }
            >
              Drapes that open in{' '}
              <em className="italic text-[var(--cobalt)]">full colour</em>
            </h1>

            <p
              className="rv mt-3 min-[901px]:mt-5 text-[14px] min-[901px]:text-[15px] leading-[1.55] min-[901px]:leading-[1.6] text-[var(--ink-2)] max-w-[42ch]"
              style={{ '--d': 3 } as React.CSSProperties}
            >
              Handwoven Kanjeevaram, Banarasi, and Chanderi silk sarees crafted
              in quiet partnership with India’s master pit-loom weavers.
            </p>

            <div
              className="rv mt-5 min-[901px]:mt-7 flex flex-wrap items-center gap-2.5 min-[901px]:gap-5"
              style={{ '--d': 4 } as React.CSSProperties}
            >
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="peacock-gold-btn inline-flex items-center gap-2 min-[901px]:gap-3 rounded-full pl-4 pr-1.5 py-1.5 min-[901px]:pl-6 min-[901px]:pr-2.5 min-[901px]:py-2.5 text-[12px] min-[901px]:text-[13px] font-semibold cursor-pointer whitespace-nowrap"
              >
                <span>Shop the collection</span>
                <span className="inline-flex h-7 w-7 min-[901px]:h-8 min-[901px]:w-8 items-center justify-center rounded-full bg-[#10201F] text-[#F6DF8F] border border-[#F6DF8F]/75">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('lookbook')}
                className="frosted-pill inline-flex items-center gap-1 rounded-full px-3.5 py-2.5 min-[901px]:px-5 min-[901px]:py-3 text-[11.5px] min-[901px]:text-[12.5px] font-semibold text-[#10201F] hover:text-[#8C6419] hover:border-[#E8C35F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Explore lookbook</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#8C6419]" />
              </button>
            </div>
          </div>

          {/* Right Cluster: Trust row + Two dark final-frame crop cards */}
          <div className="w-full min-[901px]:w-[min(400px,34vw)] flex flex-col gap-3 min-[901px]:gap-4">
            <div
              className="rv flex items-center gap-3"
              style={{ '--d': 5 } as React.CSSProperties}
            >
              <div className="flex -space-x-2 shrink-0" aria-hidden="true">
                <span
                  className="w-6 h-6 min-[901px]:w-7 min-[901px]:h-7 rounded-full border-2 border-[var(--bg)]"
                  style={{
                    background: 'linear-gradient(135deg, #1F55A8, #3D7BE0)',
                  }}
                />
                <span
                  className="w-6 h-6 min-[901px]:w-7 min-[901px]:h-7 rounded-full border-2 border-[var(--bg)]"
                  style={{
                    background: 'linear-gradient(135deg, #0E7A5F, #2DB08D)',
                  }}
                />
                <span
                  className="w-6 h-6 min-[901px]:w-7 min-[901px]:h-7 rounded-full border-2 border-[var(--bg)]"
                  style={{
                    background: 'linear-gradient(135deg, #B8862A, #E2B85A)',
                  }}
                />
                <span
                  className="w-6 h-6 min-[901px]:w-7 min-[901px]:h-7 rounded-full border-2 border-[var(--bg)]"
                  style={{
                    background: 'linear-gradient(135deg, #10201F, #1F55A8)',
                  }}
                />
              </div>
              <span className="font-mono-label text-[9px] min-[901px]:text-[9.5px] text-[var(--ink-2)] leading-tight">
                Woven for heirloom moments
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 min-[901px]:gap-3.5 items-start">
              {THUMB_CROPS.map((card, idx) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onNavigate(card.route)}
                  className={`rv hero-card group p-2.5 min-[901px]:p-3 text-left cursor-pointer transition-transform duration-300 hover:-translate-y-1 ${
                    idx === 1 ? 'hero-second-card min-[901px]:mt-[18px]' : ''
                  }`}
                  style={{ '--d': 6 + idx } as React.CSSProperties}
                  aria-label={`Explore ${card.caption}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-label text-[8.5px] min-[901px]:text-[9px] text-[#F3F0E7]/65">
                      {card.label}
                    </span>
                    <span className="font-mono-label text-[8.5px] min-[901px]:text-[9px] text-[#E2B85A] tabular-nums">
                      {card.index}
                    </span>
                  </div>

                  {/* Square canvas thumbnail showing final-frame crop */}
                  <div className="hero-thumb-placeholder relative aspect-[5/4] min-[901px]:aspect-square w-full overflow-hidden rounded-[12px] min-[901px]:rounded-[14px]">
                    <canvas
                      ref={(el) => {
                        canvasRefs.current[idx] = el;
                      }}
                      width={240}
                      height={240}
                      data-crop={card.crop}
                      className={`h-full w-full object-cover transition-opacity duration-700 ${
                        thumbsVisible ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0B1514]/90 to-transparent flex items-end p-2 min-[901px]:p-2.5"
                    >
                      <span className="font-mono-label text-[8px] min-[901px]:text-[8.5px] text-[#F3F0E7]/90 leading-tight">
                        {card.caption}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 min-[901px]:mt-3 flex items-end justify-between gap-2">
                    <span className="font-serif-display text-[19px] min-[901px]:text-[24px] leading-none text-[#F3F0E7]">
                      {card.stat}
                    </span>
                    <div className="flex items-center gap-1 pb-0.5 min-[901px]:pb-1" aria-hidden="true">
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
          className="rv mt-6 min-[901px]:mt-0 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3.5 min-[901px]:pt-4"
          style={{ '--d': 8 } as React.CSSProperties}
        >
          <div className="flex items-baseline gap-2">
            <span className="font-mono-label text-[9px] min-[901px]:text-[10px] text-[var(--ink-3)]">
              Species 03
            </span>
            <span className="font-serif-display italic text-[17px] min-[901px]:text-[19px] text-[var(--ink)]">
              Pavo cristatus
            </span>
          </div>

          <span className="frosted-pill rounded-full px-3 min-[901px]:px-3.5 py-1 font-mono-label text-[9px] min-[901px]:text-[9.5px] text-[var(--ink)] tabular-nums">
            Delhi NCR · 28.61° N
          </span>
        </div>
      </div>
    </section>
  );
};
