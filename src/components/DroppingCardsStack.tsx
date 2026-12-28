import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { IMAGES } from '../data/products';
import { SareeCategory } from '../types/store';

interface CraftCardData {
  id: string;
  category: SareeCategory;
  bg: string;
  ink: string;
  accent: string;
  image: string;
  imageAlt: string;
  title: string;
  points: string[];
  origin: string;
}

const STACK_CARDS: CraftCardData[] = [
  {
    id: 'kanjeevaram',
    category: 'Kanjeevaram',
    bg: '#E8B84E',
    ink: '#10201F',
    accent: '#10201F',
    image: IMAGES.kanjeevaramCobalt,
    imageAlt: 'Mayura Cobalt Kanjeevaram pure silk saree',
    title: 'Kanjeevaram Korvai.',
    points: [
      'Pure 3-ply mulberry silk',
      '28 days on the pit loom',
      'Hand-interlocked temple borders',
      'Silk Mark India certified',
    ],
    origin: 'Kanchipuram · Tamil Nadu',
  },
  {
    id: 'banarasi',
    category: 'Banarasi',
    bg: '#F3F0E7',
    ink: '#10201F',
    accent: '#B8862A',
    image: IMAGES.banarasiEmerald,
    imageAlt: 'Aranya Emerald Banarasi katan silk brocade saree',
    title: 'Banarasi Kadwa.',
    points: [
      'Zero-float floral jaal brocade',
      '480 hand-punched jacquard cards',
      'Tested antique gold zari',
      'Snag-free heirloom reverse',
    ],
    origin: 'Varanasi · Uttar Pradesh',
  },
  {
    id: 'chanderi',
    category: 'Chanderi',
    bg: '#1F55A8',
    ink: '#F3F0E7',
    accent: '#E2B85A',
    image: IMAGES.sareeRoseOrganza,
    imageAlt: 'Madhura Dusk rose silk organza saree with bronze scallop border',
    title: 'Chanderi Tissue.',
    points: [
      'Featherlight under 310 grams',
      'Handspun silk-cotton warp',
      'Brushed bronze selvedge trim',
    ],
    origin: 'Chanderi · Madhya Pradesh',
  },
  {
    id: 'bridal',
    category: 'Bridal',
    bg: '#0E7A5F',
    ink: '#F3F0E7',
    accent: '#E2B85A',
    image: IMAGES.bridalVermilion,
    imageAlt: 'Sindoori Bridal heirloom vermilion silk saree',
    title: 'Bridal Reserve.',
    points: [
      '45-day ceremonial weaving',
      'Hand-twisted silk fringe tassels',
      'Custom blouse & fall/pico tailoring',
      'Signed provenance archive card',
    ],
    origin: 'Delhi NCR Atelier · 28.61° N',
  },
  {
    id: 'gowns',
    category: 'Gowns',
    bg: '#16294D',
    ink: '#F3F0E7',
    accent: '#E2B85A',
    image: IMAGES.gownChampagne,
    imageAlt: 'Aurum Champagne Couture reception gown with detachable satin train',
    title: 'Evening Gowns.',
    points: [
      'Sculpted floor-length silhouettes',
      'Hand-guided zardozi bodices',
      'Custom hem & heel grading',
      'Breathable pure cotton lining',
    ],
    origin: 'Delhi NCR Couture Studio',
  },
  {
    id: 'frocks',
    category: 'Frocks',
    bg: '#7A1C1D',
    ink: '#F3F0E7',
    accent: '#E2B85A',
    image: IMAGES.frockEmerald,
    imageAlt: 'Vani Emerald Anarkali frock',
    title: 'Anarkali Frocks.',
    points: [
      '24-kali twirl-ready silk flare',
      'Rajasthani gota patti borders',
      'Paired sheer organza dupatta',
      'Ready sizes XS through XL',
    ],
    origin: 'Jaipur & Delhi Atelier',
  },
  {
    id: 'organza',
    category: 'Organza',
    bg: '#5B4527',
    ink: '#F3F0E7',
    accent: '#E2B85A',
    image: IMAGES.organzaBronze,
    imageAlt: 'Suvarna Bronze hand-embroidered silk organza saree',
    title: 'Organza Atelier.',
    points: [
      'Pure mulberry translucent silk',
      '110 hours of zardozi handwork',
      'Architectural pleat memory',
      'Hand-tied silk pallu tassels',
    ],
    origin: 'Lucknow & Delhi Atelier',
  },
  {
    id: 'modern',
    category: 'Modern',
    bg: '#0C4F5E',
    ink: '#F3F0E7',
    accent: '#E2B85A',
    image: IMAGES.modernTeal,
    imageAlt: 'Mayuri Teal draped asymmetric cocktail dress',
    title: 'Modern Fusion.',
    points: [
      'Liquid 22-momme silk satin',
      'Sculptural draped waist folds',
      'Cape sets & cocktail dresses',
      'Ready to wear XS through XL',
    ],
    origin: 'Delhi NCR Design Studio',
  },
];

interface DroppingCardsStackProps {
  onSelectCategory: (category: SareeCategory) => void;
}

export const DroppingCardsStack: React.FC<DroppingCardsStackProps> = ({
  onSelectCategory,
}) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const orderRef = useRef<number[]>(STACK_CARDS.map((_, idx) => idx));
  const busyRef = useRef(false);
  const autoCallRef = useRef<gsap.core.Tween | null>(null);
  const dragRef = useRef({ active: false, sx: 0, sy: 0 });
  const [activeIndex, setActiveIndex] = useState(0);

  const getOffset = () => {
    if (typeof window === 'undefined') return 18;
    const w = window.innerWidth;
    if (w < 640) return 10;
    if (w < 1024) return 14;
    return 20;
  };

  const slotProps = useCallback((k: number, n: number) => {
    const off = getOffset();
    return {
      x: k * off,
      y: k * off,
      scale: 1 - k * 0.022,
      rotation: 0,
      zIndex: n - k,
      autoAlpha: k > 3 ? 0 : 1,
    };
  }, []);

  const placeAll = useCallback(() => {
    const n = STACK_CARDS.length;
    orderRef.current.forEach((cardIdx, k) => {
      const el = cardRefs.current[cardIdx];
      if (el) {
        gsap.set(el, slotProps(k, n));
      }
    });
  }, [slotProps]);

  const animateTitleIn = useCallback((cardEl: HTMLElement | null, delay: number) => {
    if (!cardEl) return;
    const title = cardEl.querySelector('.drop-card-title');
    const items = cardEl.querySelectorAll('.drop-card-li');
    if (title) {
      gsap.fromTo(
        title,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, delay, ease: 'expo.out', overwrite: true }
      );
    }
    if (items.length) {
      gsap.fromTo(
        items,
        { x: 10, opacity: 0 },
        {
          x: 0,
          opacity: 0.9,
          duration: 0.52,
          delay: delay + 0.07,
          stagger: 0.045,
          ease: 'power3.out',
          overwrite: true,
        }
      );
    }
  }, []);

  const stopAuto = useCallback(() => {
    if (autoCallRef.current) {
      autoCallRef.current.kill();
      autoCallRef.current = null;
    }
  }, []);

  const nextRef = useRef<() => void>(() => {});

  const restartAuto = useCallback(() => {
    stopAuto();
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      autoCallRef.current = gsap.delayedCall(3.6, () => nextRef.current());
    }
  }, [stopAuto]);

  const handleNext = useCallback(() => {
    if (busyRef.current || !deckRef.current) return;
    busyRef.current = true;
    const n = STACK_CARDS.length;
    const order = orderRef.current;
    const frontIdx = order[0];
    const frontEl = cardRefs.current[frontIdx];
    const nextOrder = [...order.slice(1), frontIdx];
    orderRef.current = nextOrder;
    setActiveIndex(nextOrder[0]);

    const H = deckRef.current.offsetHeight || 360;
    const off = getOffset();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d = reduce ? 0.01 : 1;

    const tl = gsap.timeline({
      onComplete: () => {
        busyRef.current = false;
      },
    });

    if (frontEl) {
      tl.to(
        frontEl,
        {
          y: H * 1.18,
          x: -off * 2,
          rotation: -7,
          duration: 0.5 * d,
          ease: 'power3.in',
        },
        0
      );
    }

    tl.add(() => {
      nextOrder.slice(0, n - 1).forEach((cardIdx, k) => {
        const el = cardRefs.current[cardIdx];
        if (el) {
          gsap.to(el, {
            ...slotProps(k, n),
            duration: 0.78 * d,
            ease: 'expo.out',
            delay: k * 0.045 * d,
          });
        }
      });
    }, 0.16 * d);

    if (frontEl) {
      tl.set(frontEl, { zIndex: 0 }, 0.5 * d).fromTo(
        frontEl,
        { y: H * 1.18, x: slotProps(n - 1, n).x + off * 2, rotation: 5 },
        { ...slotProps(n - 1, n), duration: 0.85 * d, ease: 'expo.out' },
        0.52 * d
      );
    }

    animateTitleIn(cardRefs.current[nextOrder[0]], 0.25 * d);
    restartAuto();
  }, [animateTitleIn, restartAuto, slotProps]);

  nextRef.current = handleNext;

  const handlePrev = useCallback(() => {
    if (busyRef.current || !deckRef.current) return;
    busyRef.current = true;
    const n = STACK_CARDS.length;
    const order = orderRef.current;
    const backIdx = order[n - 1];
    const backEl = cardRefs.current[backIdx];
    const nextOrder = [backIdx, ...order.slice(0, n - 1)];
    orderRef.current = nextOrder;
    setActiveIndex(nextOrder[0]);

    const H = deckRef.current.offsetHeight || 360;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d = reduce ? 0.01 : 1;

    const tl = gsap.timeline({
      onComplete: () => {
        busyRef.current = false;
      },
    });

    if (backEl) {
      tl.to(
        backEl,
        { y: H * 1.18, rotation: 5, duration: 0.42 * d, ease: 'power3.in' },
        0
      ).set(backEl, { zIndex: n + 1 });
    }

    tl.add(() => {
      nextOrder.slice(1).forEach((cardIdx, k) => {
        const el = cardRefs.current[cardIdx];
        if (el) {
          gsap.to(el, {
            ...slotProps(k + 1, n),
            duration: 0.78 * d,
            ease: 'expo.out',
            delay: k * 0.04 * d,
          });
        }
      });
    }, 0.08 * d);

    if (backEl) {
      tl.to(
        backEl,
        { ...slotProps(0, n), zIndex: n + 1, duration: 0.82 * d, ease: 'expo.out' },
        0.42 * d
      );
    }

    tl.add(() => {
      nextOrder.forEach((cardIdx, k) => {
        const el = cardRefs.current[cardIdx];
        if (el) gsap.set(el, { zIndex: n - k });
      });
    });

    animateTitleIn(backEl, 0.48 * d);
    restartAuto();
  }, [animateTitleIn, restartAuto, slotProps]);

  useEffect(() => {
    placeAll();
    const onResize = () => placeAll();
    window.addEventListener('resize', onResize);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            restartAuto();
          } else {
            stopAuto();
          }
        });
      },
      { threshold: 0.25 }
    );
    if (rootRef.current) observer.observe(rootRef.current);

    return () => {
      window.removeEventListener('resize', onResize);
      observer.disconnect();
      stopAuto();
    };
  }, [placeAll, restartAuto, stopAuto]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busyRef.current) return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    dragRef.current = { active: true, sx: e.clientX, sy: e.clientY };
    stopAuto();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.sx;
    const dy = e.clientY - dragRef.current.sy;
    const frontEl = cardRefs.current[orderRef.current[0]];
    if (frontEl) {
      gsap.to(frontEl, {
        x: dx,
        y: dy,
        rotation: dx * 0.03,
        duration: 0.28,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const dist = Math.hypot(
      e.clientX - dragRef.current.sx,
      e.clientY - dragRef.current.sy
    );
    const H = deckRef.current?.offsetHeight || 360;
    if (dist > H * 0.2) {
      handleNext();
    } else {
      const frontEl = cardRefs.current[orderRef.current[0]];
      if (frontEl) {
        gsap.to(frontEl, {
          ...slotProps(0, STACK_CARDS.length),
          duration: 0.75,
          ease: 'elastic.out(1, 0.6)',
        });
      }
      restartAuto();
    }
  };

  return (
    <section
      ref={rootRef}
      onPointerEnter={stopAuto}
      onPointerLeave={restartAuto}
      className="relative w-full bg-[#152422] text-[#F3F0E7] py-20 sm:py-28 px-4 sm:px-8 lg:px-12 overflow-hidden"
      aria-labelledby="dropping-stack-heading"
    >
      {/* Subtle architectural radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 60% at 75% 45%, rgba(184,134,42,0.16), transparent 70%), radial-gradient(40% 50% at 20% 70%, rgba(31,85,168,0.15), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr] gap-8 sm:gap-12 lg:gap-16 items-center">
        {/* Left Copy & Interactive Controls */}
        <div>
          <p className="font-mono-label text-[10px] text-[#E2B85A] mb-3">
            03 The Eight Houses · Drag or Click to Drop
          </p>
          <h2
            id="dropping-stack-heading"
            className="font-serif-display font-normal leading-[0.96] text-[#F3F0E7]"
            style={{ fontSize: 'clamp(36px, 4.6vw, 64px)', textWrap: 'balance' }}
          >
            Eight couture houses, one tactile archive.
          </h2>
          <p className="mt-4 sm:mt-5 text-[14.5px] sm:text-[15px] leading-[1.62] sm:leading-[1.68] text-[#F3F0E7]/75 max-w-[40ch]">
            Drag any card downward or use the controls to cycle through our
            saree weaves, evening gowns, Anarkali frocks, organza, and modern
            fusion dresses — each opens directly into its live collection.
          </p>

          {/* Controls */}
          <div className="mt-6 sm:mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous craft card"
              className="w-11 h-11 rounded-full border-[1.5px] border-[#E8C35F] hover:border-[#FAF0B8] bg-[#D4AF37]/20 hover:bg-[#D4AF37]/38 text-[#F6DF8F] flex items-center justify-center transition-all hover:scale-105 cursor-pointer shadow-[0_6px_18px_rgba(184,134,42,0.28)]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next craft card"
              className="peacock-gold-btn w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="ml-2 font-mono-label text-[10px] text-[#F3F0E7]/60 tabular-nums">
              0{activeIndex + 1} / 0{STACK_CARDS.length}
            </span>
          </div>
        </div>

        {/* Right Interactive Dropping Deck */}
        <div className="flex flex-col items-center justify-center py-4 sm:py-10 w-full">
          <div
            ref={deckRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative select-none touch-none cursor-grab active:cursor-grabbing w-[min(calc(100%-32px),340px)] h-[246px] sm:w-[clamp(360px,50vw,560px)] sm:h-[clamp(250px,34vw,370px)] mr-[26px] mb-[26px] sm:mr-[clamp(36px,5vw,58px)] sm:mb-[clamp(36px,5vw,58px)]"
            data-testid="dropping-cards-deck"
          >
            {STACK_CARDS.map((card, idx) => (
              <article
                key={card.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{
                  backgroundColor: card.bg,
                  color: card.ink,
                  transformOrigin: '50% 100%',
                  willChange: 'transform',
                }}
                className="absolute inset-0 rounded-[18px] p-4 sm:p-7 grid grid-cols-[auto_1fr] grid-rows-[auto_1fr] gap-x-3.5 sm:gap-x-7 shadow-[0_32px_70px_-24px_rgba(0,0,0,0.65)] border border-black/10"
              >
                <div className="w-[92px] sm:w-[155px] aspect-[1.04] sm:aspect-[1.28] rounded-[11px] overflow-hidden bg-black/10 shrink-0">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[center_22%] pointer-events-none"
                  />
                </div>

                <div className="flex flex-col justify-between min-w-0">
                  <ul className="space-y-1 text-[11px] sm:text-[13px] font-medium leading-[1.32] sm:leading-[1.45] opacity-90">
                    {card.points.map((pt) => (
                      <li key={pt} className="drop-card-li break-words sm:truncate">
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <p className="hidden sm:block font-mono-label text-[8.5px] opacity-65 mt-2">
                    {card.origin}
                  </p>
                </div>

                <div className="col-span-2 self-end flex items-end justify-between gap-2.5 pt-2">
                  <h3 className="drop-card-title font-serif-display text-[28px] sm:text-[46px] leading-[0.95] tracking-[-0.02em]">
                    {card.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(card.category)}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 sm:px-4 py-2 font-mono-label text-[8.5px] sm:text-[9px] font-semibold border-[1.5px] cursor-pointer transition-transform hover:scale-105"
                    style={{
                      borderColor:
                        card.ink === '#F3F0E7' ? '#F6DF8F' : '#B8862A',
                      color: card.ink === '#F3F0E7' ? '#F6DF8F' : '#6E4D11',
                      backgroundColor:
                        card.ink === '#F3F0E7'
                          ? 'rgba(212,175,55,0.22)'
                          : 'rgba(212,175,55,0.2)',
                    }}
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
