import React, { useState, useEffect, useRef, HTMLAttributes } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

const cn = (...classes: (string | undefined | null | false)[]) => {
  return classes.filter(Boolean).join(' ');
};

export interface GalleryItem {
  id?: string;
  slug?: string;
  common: string;
  binomial: string;
  priceLabel?: string;
  photo: {
    url: string;
    text: string;
    pos?: string;
    filter?: string;
    by: string;
  };
}

export interface CircularGalleryProps extends HTMLAttributes<HTMLDivElement> {
  items: GalleryItem[];
  radius?: number;
  autoRotateSpeed?: number;
  onSelectItem?: (item: GalleryItem) => void;
  showControls?: boolean;
}

/**
 * Lag-free Circular 3D Gallery:
 * - Rotates the 3D cylinder directly via DOM refs inside rAF (ZERO 60fps React re-renders)
 * - Auto-pauses completely when scrolled offscreen via IntersectionObserver
 * - Hides back-facing cards cleanly so no ghosted silhouettes bleed through
 */
const CircularGallery = React.forwardRef<HTMLDivElement, CircularGalleryProps>(
  (
    {
      items,
      className,
      radius = 500,
      autoRotateSpeed = 0.085,
      onSelectItem,
      showControls = true,
      ...props
    },
    ref
  ) => {
    const [isPaused, setIsPaused] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [effectiveRadius, setEffectiveRadius] = useState(radius);
    const [inView, setInView] = useState(true);

    const rootRef = useRef<HTMLDivElement | null>(null);
    const ringRef = useRef<HTMLDivElement | null>(null);
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
    const rotRef = useRef(0);
    const dragStartXRef = useRef(0);
    const dragStartRotRef = useRef(0);
    const movedDistanceRef = useRef(0);

    const anglePerItem = 360 / Math.max(1, items.length);

    // Sync card transforms & opacities directly on DOM (zero React overhead)
    const applyTransforms = (deg: number) => {
      if (ringRef.current) {
        ringRef.current.style.transform = `rotateY(${deg}deg)`;
      }
      const totalRot = ((deg % 360) + 360) % 360;
      for (let i = 0; i < items.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const itemAngle = i * anglePerItem;
        const relative = (itemAngle + totalRot + 360) % 360;
        const normalized = Math.abs(relative > 180 ? 360 - relative : relative);
        const opacity =
          normalized > 92 ? 0 : Math.max(0.42, 1 - normalized / 128);
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = normalized <= 82 ? 'auto' : 'none';
        el.style.visibility = opacity === 0 ? 'hidden' : 'visible';
      }
    };

    // Pause rotation offscreen so scrolling the rest of the page has ZERO lag
    useEffect(() => {
      const node = rootRef.current;
      if (!node || typeof IntersectionObserver === 'undefined') return;
      const io = new IntersectionObserver(
        (entries) => {
          setInView(entries[0]?.isIntersecting ?? false);
        },
        { rootMargin: '120px' }
      );
      io.observe(node);
      return () => io.disconnect();
    }, []);

    useEffect(() => {
      const updateRadius = () => {
        const w = window.innerWidth;
        if (w < 640) setEffectiveRadius(Math.min(radius, 250));
        else if (w < 1024) setEffectiveRadius(Math.min(radius, 390));
        else setEffectiveRadius(radius);
      };
      updateRadius();
      window.addEventListener('resize', updateRadius);
      return () => window.removeEventListener('resize', updateRadius);
    }, [radius]);

    useEffect(() => {
      applyTransforms(rotRef.current);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [effectiveRadius, items.length]);

    // Lightweight GPU-only auto-rotation loop when visible
    useEffect(() => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || !inView || isPaused || isDragging) return;

      let rafId = 0;
      const tick = () => {
        rotRef.current += autoRotateSpeed;
        applyTransforms(rotRef.current);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inView, isPaused, isDragging, autoRotateSpeed, effectiveRadius]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      setIsDragging(true);
      dragStartXRef.current = e.clientX;
      dragStartRotRef.current = rotRef.current;
      movedDistanceRef.current = 0;
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartXRef.current;
      movedDistanceRef.current = Math.max(movedDistanceRef.current, Math.abs(dx));
      rotRef.current = dragStartRotRef.current + dx * 0.35;
      applyTransforms(rotRef.current);
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    const nudge = (direction: -1 | 1) => {
      const start = rotRef.current;
      const target = start + direction * anglePerItem;
      const t0 = performance.now();
      const duration = 380;
      const animateStep = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        rotRef.current = start + (target - start) * eased;
        applyTransforms(rotRef.current);
        if (p < 1) requestAnimationFrame(animateStep);
      };
      requestAnimationFrame(animateStep);
    };

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        role="region"
        aria-label="Circular 3D Gallery"
        className={cn(
          'relative w-full h-full flex flex-col items-center justify-center select-none',
          className
        )}
        style={{ perspective: '1900px' }}
        {...props}
      >
        <div
          className={cn(
            'relative w-full flex-1 flex items-center justify-center touch-pan-y',
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <div
            ref={ringRef}
            className="relative w-full h-[380px] sm:h-[440px]"
            style={{
              transform: `rotateY(0deg)`,
              transformStyle: 'preserve-3d',
              willChange: 'transform',
            }}
          >
            {items.map((item, i) => {
              const itemAngle = i * anglePerItem;
              return (
                <div
                  key={`${item.id || item.common}-${i}`}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  role="group"
                  aria-label={item.common}
                  className="absolute w-[220px] h-[300px] sm:w-[270px] sm:h-[365px]"
                  style={{
                    transform: `rotateY(${itemAngle}deg) translateZ(${effectiveRadius}px)`,
                    left: '50%',
                    top: '50%',
                    marginLeft: effectiveRadius <= 250 ? '-110px' : '-135px',
                    marginTop: effectiveRadius <= 250 ? '-150px' : '-182px',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    willChange: 'transform, opacity',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (movedDistanceRef.current < 10 && onSelectItem) {
                        onSelectItem(item);
                      }
                    }}
                    className="relative w-full h-full rounded-[20px] shadow-2xl overflow-hidden group border border-[#E2B85A]/35 hover:border-[#E2B85A]/85 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--gold)] transition-colors"
                    style={{
                      backgroundColor: '#122422',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                  >
                    <img
                      src={item.photo.url}
                      alt={item.photo.text}
                      draggable={false}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      style={{
                        objectPosition: item.photo.pos || 'center',
                        filter: item.photo.filter || undefined,
                      }}
                    />
                    <div className="absolute bottom-0 left-0 w-full p-4 sm:p-5 bg-gradient-to-t from-[#0B1615]/95 via-[#0B1615]/55 to-transparent text-[#F3F0E7]">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif-display text-[21px] sm:text-[24px] leading-tight">
                          {item.common}
                        </h3>
                        {item.priceLabel && (
                          <span className="text-[12px] font-semibold text-[#E2B85A] tabular-nums shrink-0">
                            {item.priceLabel}
                          </span>
                        )}
                      </div>
                      <em className="block text-[12px] italic text-[#F3F0E7]/80 mt-0.5">
                        {item.binomial}
                      </em>
                      <p className="font-mono-label text-[8.5px] mt-2 text-[#F3F0E7]/65">
                        {item.photo.by}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {showControls && (
          <div className="relative z-20 mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => nudge(1)}
              className="w-10 h-10 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-[#F3F0E7] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Rotate gallery left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-[#F3F0E7] px-4 py-2 font-mono-label text-[9.5px] transition-colors cursor-pointer"
              aria-label={isPaused ? 'Resume rotation' : 'Pause rotation'}
            >
              {isPaused ? (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Rotate</span>
                </>
              ) : (
                <>
                  <Pause className="w-3 h-3 fill-current" />
                  <span>Pause</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => nudge(-1)}
              className="w-10 h-10 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-[#F3F0E7] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Rotate gallery right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }
);

CircularGallery.displayName = 'CircularGallery';

export { CircularGallery };
