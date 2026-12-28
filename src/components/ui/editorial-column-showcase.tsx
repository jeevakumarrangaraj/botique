'use client';

import * as React from 'react';
import { useReducedMotion } from 'framer-motion';
import { IMAGES } from '../../data/products';
import { SareeCategory } from '../../types/store';

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export interface ShowcaseSection {
  id: string;
  labelTop: string;
  labelBottom: string;
  description: string;
  backgroundImage: string;
  thumbnailImage: string;
  objectPosition?: string;
  category?: SareeCategory;
}

export interface EditorialColumnShowcaseProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  brandName?: string;
  taglineTop?: string;
  taglineBottom?: string;
  headlineTop?: string;
  headlineBottom?: string;
  ctaLabel?: string;
  scrollHintLabel?: string;
  sections?: ShowcaseSection[];
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveChange?: (id: string | null) => void;
  onExploreCategory?: (category: SareeCategory) => void;
  showCustomCursor?: boolean;
  theme?: 'auto' | 'light' | 'dark';
}

export const DEFAULT_SHOWCASE_SECTIONS: ShowcaseSection[] = [
  {
    id: 'handloom',
    labelTop: 'HANDLOOM',
    labelBottom: 'SAREES',
    description:
      'Pure mulberry Kanjeevaram, luminous jade Banarasi brocades, and dusk-rose organza weaves interlocked by master pit-loom weavers across India.',
    backgroundImage: IMAGES.sareeRoyalPeacock,
    thumbnailImage: IMAGES.sareeJadeBrocade,
    objectPosition: 'center 18%',
    category: 'Kanjeevaram',
  },
  {
    id: 'gowns',
    labelTop: 'EVENING',
    labelBottom: 'GOWNS',
    description:
      'Sculpted floor-length velvet and satin silhouettes enriched with hand-guided antique gold zardozi yokes and sweeping reception trains.',
    backgroundImage: IMAGES.gownEmeraldVelvet,
    thumbnailImage: IMAGES.gownChampagne,
    objectPosition: 'center 16%',
    category: 'Gowns',
  },
  {
    id: 'frocks',
    labelTop: 'ANARKALI',
    labelBottom: 'FROCKS',
    description:
      'Twirl-ready 24-kali ivory and jewel-toned festive frocks edged in fine Rajasthani gota patti work and sheer organza dupattas.',
    backgroundImage: IMAGES.frockIvoryFloral,
    thumbnailImage: IMAGES.modernTeal,
    objectPosition: 'center 18%',
    category: 'Frocks',
  },
  {
    id: 'bridal',
    labelTop: 'BRIDAL',
    labelBottom: 'STUDIO',
    description:
      'Heirloom garnet zardozi drapes, crimson lehengas, and bespoke bridal fittings finished privately inside our Delhi NCR atelier.',
    backgroundImage: IMAGES.bridalGoldZardozi,
    thumbnailImage: IMAGES.studioCrimson,
    objectPosition: 'center 46%',
    category: 'Studio',
  },
];

function DiagonalArrowIcon({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M3.5 3.5L12.5 12.5M12.5 12.5V5.2M12.5 12.5H5.2"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function AsteriskCursorSvg({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <g fill="currentColor">
        <rect x="12.1" y="2.5" width="3.8" height="23" rx="0.4" />
        <rect
          x="12.1"
          y="2.5"
          width="3.8"
          height="23"
          rx="0.4"
          transform="rotate(60 14 14)"
        />
        <rect
          x="12.1"
          y="2.5"
          width="3.8"
          height="23"
          rx="0.4"
          transform="rotate(120 14 14)"
        />
      </g>
    </svg>
  );
}

export const EditorialColumnShowcase = React.forwardRef<
  HTMLElement,
  EditorialColumnShowcaseProps
>(function EditorialColumnShowcase(
  {
    brandName = 'Yashika',
    taglineTop = 'Where Heritage',
    taglineBottom = 'Meets Modern Drape',
    headlineTop = 'FOUR HOUSES OF',
    headlineBottom = 'QUIET COUTURE',
    ctaLabel = 'EXPLORE COLLECTION',
    scrollHintLabel = 'Next house',
    sections = DEFAULT_SHOWCASE_SECTIONS,
    activeId: controlledActiveId,
    defaultActiveId = null,
    onActiveChange,
    onExploreCategory,
    showCustomCursor = true,
    theme = 'light',
    className,
    ...rest
  },
  forwardedRef
) {
  const prefersReducedMotion = useReducedMotion();
  const rawId = React.useId();
  const scopeId = React.useMemo(() => rawId.replace(/:/g, ''), [rawId]);

  const [mounted, setMounted] = React.useState(false);
  const [uncontrolledActiveId, setUncontrolledActiveId] = React.useState<string | null>(
    defaultActiveId
  );
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [leavingId, setLeavingId] = React.useState<string | null>(null);
  const [cursorPos, setCursorPos] = React.useState({ x: -100, y: -100, visible: false });
  const [cursorPressed, setCursorPressed] = React.useState(false);

  const stageRef = React.useRef<HTMLElement | null>(null);
  const leaveTimerRef = React.useRef<number | null>(null);

  const setMergedRef = React.useCallback(
    (node: HTMLElement | null) => {
      stageRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef]
  );

  const activeId =
    controlledActiveId !== undefined ? controlledActiveId : uncontrolledActiveId;

  const updateActiveId = React.useCallback(
    (nextId: string | null) => {
      if (controlledActiveId === undefined) {
        setUncontrolledActiveId(nextId);
      }
      onActiveChange?.(nextId);
    },
    [controlledActiveId, onActiveChange]
  );

  React.useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  React.useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  const safeSections = sections.length > 0 ? sections : DEFAULT_SHOWCASE_SECTIONS;
  const colCount = safeSections.length;
  const activeIndex = safeSections.findIndex((s) => s.id === activeId);
  const activeSection = activeIndex >= 0 ? safeSections[activeIndex] : null;
  const isExpanded = activeSection !== null;

  const getNextSectionId = React.useCallback(
    (currentIdx: number) => safeSections[(currentIdx + 1) % colCount].id,
    [safeSections, colCount]
  );

  const handleColumnEnter = React.useCallback(
    (id: string) => {
      if (isExpanded) return;
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
      if (hoveredId && hoveredId !== id) {
        setLeavingId(hoveredId);
        leaveTimerRef.current = window.setTimeout(() => {
          setLeavingId(null);
        }, 620);
      }
      setHoveredId(id);
    },
    [isExpanded, hoveredId]
  );

  const handleGridLeave = React.useCallback(() => {
    if (isExpanded) return;
    if (hoveredId) {
      setLeavingId(hoveredId);
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
      leaveTimerRef.current = window.setTimeout(() => {
        setLeavingId(null);
      }, 620);
    }
    setHoveredId(null);
  }, [isExpanded, hoveredId]);

  const handleSelectSection = React.useCallback(
    (id: string) => {
      updateActiveId(id);
      setHoveredId(id);
      setLeavingId(null);
    },
    [updateActiveId]
  );

  const handleCollapse = React.useCallback(() => {
    updateActiveId(null);
  }, [updateActiveId]);

  const handleExploreClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (activeSection?.category && onExploreCategory) {
        onExploreCategory(activeSection.category);
        return;
      }
      if (!activeSection) {
        handleSelectSection(safeSections[0].id);
      } else {
        handleSelectSection(getNextSectionId(activeIndex));
      }
    },
    [activeSection, activeIndex, safeSections, handleSelectSection, getNextSectionId, onExploreCategory]
  );

  const handleNextStory = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (activeIndex >= 0) {
        handleSelectSection(getNextSectionId(activeIndex));
      }
    },
    [activeIndex, handleSelectSection, getNextSectionId]
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isExpanded) return;
      if (e.key === 'Escape') {
        updateActiveId(null);
      } else if (e.key === 'ArrowRight') {
        handleSelectSection(getNextSectionId(activeIndex));
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = (activeIndex + colCount - 1) % colCount;
        handleSelectSection(safeSections[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExpanded, activeIndex, colCount, safeSections, updateActiveId, handleSelectSection, getNextSectionId]);

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!showCustomCursor || e.pointerType !== 'mouse' || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      setCursorPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        visible: true,
      });
    },
    [showCustomCursor]
  );

  const handlePointerLeave = React.useCallback(() => {
    setCursorPos((prev) => ({ ...prev, visible: false }));
    setCursorPressed(false);
    handleGridLeave();
  }, [handleGridLeave]);

  const getClipPath = (idx: number, id: string): string => {
    const colWidth = 100 / colCount;
    const leftPct = idx * colWidth;
    const rightPct = (colCount - 1 - idx) * colWidth;

    if (activeId === id) {
      return 'inset(0% 0% 0% 0%)';
    }
    if (activeId && activeId !== id) {
      return `inset(100% ${rightPct}% 0% ${leftPct}%)`;
    }
    if (hoveredId === id) {
      return `inset(0% ${rightPct}% 0% ${leftPct}%)`;
    }
    if (leavingId === id) {
      return `inset(0% ${rightPct}% 100% ${leftPct}%)`;
    }
    return `inset(100% ${rightPct}% 0% ${leftPct}%)`;
  };

  const themeSurfaceClasses =
    theme === 'dark'
      ? 'bg-[#0F1D1C] text-[#F3F0E7]'
      : 'bg-[#F3F0E7] text-[#10201F]';

  const dividerClasses =
    theme === 'dark' ? 'bg-white/15' : 'bg-[#10201F]/12';

  const pillIdleClasses =
    theme === 'dark'
      ? 'border-[#E2B85A]/60 text-[#F3F0E7] hover:bg-[#E2B85A] hover:border-[#E2B85A] hover:text-[#10201F]'
      : 'border-[#10201F] text-[#10201F] hover:bg-[#10201F] hover:border-[#10201F] hover:text-[#F3F0E7]';

  const titleIdleClasses =
    theme === 'dark' ? 'text-[#F3F0E7]' : 'text-[#10201F]';

  const dur = prefersReducedMotion ? '0.01ms' : undefined;

  return (
    <div className="w-full">
      {/* Mobile Editorial Stack (readable typography at 390px) */}
      <section
        className="md:hidden bg-[#F3F0E7] text-[#10201F] px-4 py-14 border-t border-[var(--line-soft)]"
        aria-label={`${brandName} couture houses`}
      >
        <div className="mb-8">
          <p className="font-mono-label text-[10px] text-[var(--gold)] mb-2">
            {taglineTop} · {taglineBottom}
          </p>
          <h2 className="font-serif-display text-[38px] leading-[0.98] text-[var(--ink)]">
            {headlineTop} {headlineBottom}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {safeSections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() =>
                section.category && onExploreCategory
                  ? onExploreCategory(section.category)
                  : undefined
              }
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-[18px] text-left cursor-pointer border border-[var(--line-soft)]"
            >
              <img
                src={section.backgroundImage}
                alt={`${section.labelTop} ${section.labelBottom}`}
                className="h-full w-full object-cover"
                style={{ objectPosition: section.objectPosition ?? 'center 25%' }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F1D1C]/88 via-[#0F1D1C]/28 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 text-[#F3F0E7]">
                <p className="font-serif-display text-[26px] leading-[1.02]">
                  {section.labelTop} {section.labelBottom}
                </p>
                <p className="mt-1 text-[12px] text-[#F3F0E7]/80 line-clamp-2">
                  {section.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Desktop Interactive 4-Column Editorial Showcase */}
      <section
        ref={setMergedRef}
        data-scope={scopeId}
        className={cn(
          'hidden md:block relative w-full aspect-[648/360] max-h-[820px] overflow-hidden select-none border-y border-[var(--line-soft)]',
          themeSurfaceClasses,
          showCustomCursor && 'cursor-none',
          className
        )}
        style={{ containerType: 'inline-size' }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={() => setCursorPressed(true)}
        onPointerUp={() => setCursorPressed(false)}
        aria-label={`${brandName} interactive editorial column showcase`}
        {...rest}
      >
        {/* Full-bleed Clipped Photo Layers */}
        {safeSections.map((section, idx) => {
          const isActive = activeId === section.id;
          const isHovered = !isExpanded && hoveredId === section.id;
          return (
            <div
              key={section.id}
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 overflow-hidden will-change-[clip-path]',
                isActive ? 'z-[3]' : isHovered ? 'z-[2]' : 'z-[1]'
              )}
              style={{
                clipPath: getClipPath(idx, section.id),
                transition: `clip-path ${dur ?? '720ms'} cubic-bezier(0.76, 0, 0.24, 1)`,
              }}
            >
              <img
                src={section.backgroundImage}
                alt=""
                className="block h-full w-full object-cover"
                style={{
                  objectPosition: section.objectPosition ?? 'center center',
                  transform: isActive ? 'scale(1)' : 'scale(1.03)',
                  transition: `transform ${dur ?? '900ms'} cubic-bezier(0.22, 1, 0.36, 1)`,
                }}
              />
            </div>
          );
        })}

        {/* Editorial Legibility Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4]"
          style={{
            background: isExpanded
              ? 'linear-gradient(180deg, rgba(15,29,28,0.52) 0%, rgba(15,29,28,0.16) 45%, rgba(15,29,28,0.72) 100%)'
              : 'linear-gradient(180deg, rgba(15,29,28,0.14) 0%, rgba(15,29,28,0.04) 45%, rgba(15,29,28,0.34) 100%)',
            opacity: isExpanded || hoveredId ? 1 : 0,
            transition: `opacity ${dur ?? '520ms'} ease`,
          }}
        />

        {/* Vertical Grid Dividers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            opacity: isExpanded ? 0 : 1,
            transition: `opacity ${dur ?? '420ms'} ease`,
          }}
        >
          {safeSections.slice(1).map((section, i) => (
            <div
              key={section.id}
              className={cn('absolute top-0 bottom-0 w-px', dividerClasses)}
              style={{ left: `${((i + 1) * 100) / colCount}%` }}
            />
          ))}
        </div>

        {/* 4 Interactive Column Hit Areas */}
        {!isExpanded && (
          <div
            className="absolute inset-0 z-[10] grid"
            style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
            role="list"
          >
            {safeSections.map((section) => (
              <button
                key={section.id}
                type="button"
                onMouseEnter={() => handleColumnEnter(section.id)}
                onFocus={() => handleColumnEnter(section.id)}
                onClick={() => handleSelectSection(section.id)}
                aria-label={`${section.labelTop} ${section.labelBottom}`}
                className="relative h-full w-full cursor-inherit border-0 bg-transparent text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B8862A]"
              />
            ))}
          </div>
        )}

        {/* Expanded Backdrop Click-to-Collapse */}
        {isExpanded && (
          <button
            type="button"
            onClick={handleCollapse}
            aria-label="Return to column overview"
            className="absolute inset-0 z-[18] cursor-inherit border-0 bg-transparent p-0"
          />
        )}

        {/* Top Chrome Overlay */}
        <header
          className={cn(
            'pointer-events-none absolute inset-0 z-[20] transition-colors duration-500',
            isExpanded && 'text-[#F3F0E7]'
          )}
        >
          {/* Official Transparent Yashika Brand Lockup */}
          <button
            type="button"
            onClick={handleCollapse}
            aria-label={`${brandName} overview`}
            className="pointer-events-auto absolute inline-flex cursor-inherit items-center border-0 bg-transparent p-0 text-current"
            style={{
              left: '2.78%',
              top: '4.8%',
              gap: '0.65cqw',
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(6px)',
              transition: `opacity ${dur ?? '600ms'} ease 80ms, transform ${
                dur ?? '600ms'
              } cubic-bezier(0.22, 1, 0.36, 1) 80ms`,
            }}
          >
            <img
              src="/assets/aistudio/Yashika_Boutique_Peacock_Emblem__1__12319b0a.png"
              alt="Yashika Boutique"
              draggable={false}
              className={cn(
                'shrink-0 object-contain',
                isExpanded && 'drop-shadow-[0_0_12px_rgba(255,248,225,0.45)]'
              )}
              style={{ height: '3.6cqw', width: 'auto' }}
            />
          </button>

          {/* Tagline (Col 2) */}
          <p
            className="absolute m-0 font-mono-label"
            style={{
              left: '27.2%',
              top: '5.8%',
              fontSize: '0.82cqw',
              lineHeight: 1.5,
              opacity: mounted ? 0.85 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(6px)',
              transition: `opacity ${dur ?? '600ms'} ease 140ms, transform ${
                dur ?? '600ms'
              } cubic-bezier(0.22, 1, 0.36, 1) 140ms`,
            }}
          >
            {taglineTop}
            <br />
            {taglineBottom}
          </p>

          {/* Hero Headline (Col 3-4) */}
          <div
            className="absolute"
            style={{ left: '52.78%', top: '5.4%', width: '44%' }}
          >
            <h2
              className="m-0 uppercase font-serif-display font-normal"
              style={{
                fontSize: '4.2cqw',
                lineHeight: 0.98,
                letterSpacing: '-0.01em',
              }}
            >
              <span className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    opacity: mounted ? 1 : 0,
                    transform: mounted ? 'translateY(0)' : 'translateY(24%)',
                    transition: `opacity ${dur ?? '700ms'} ease 120ms, transform ${
                      dur ?? '750ms'
                    } cubic-bezier(0.22, 1, 0.36, 1) 120ms`,
                  }}
                >
                  {headlineTop}
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    opacity: mounted ? 1 : 0,
                    transform: mounted ? 'translateY(0)' : 'translateY(24%)',
                    transition: `opacity ${dur ?? '700ms'} ease 240ms, transform ${
                      dur ?? '750ms'
                    } cubic-bezier(0.22, 1, 0.36, 1) 240ms`,
                  }}
                >
                  {headlineBottom}
                </span>
              </span>
            </h2>
          </div>

          {/* Pill CTA Button */}
          <button
            type="button"
            onClick={handleExploreClick}
            className={cn(
              'pointer-events-auto absolute inline-flex cursor-inherit items-center justify-center whitespace-nowrap rounded-full border uppercase font-mono-label transition-colors duration-300',
              isExpanded
                ? 'border-[#E2B85A] bg-[#E2B85A] text-[#10201F] hover:bg-[#F3F0E7] hover:border-[#F3F0E7]'
                : cn('bg-transparent', pillIdleClasses)
            )}
            style={{
              left: '52.78%',
              top: '23.8%',
              height: '2.9cqw',
              minWidth: '14.5cqw',
              padding: '0 1.4cqw',
              fontSize: '0.78cqw',
              fontWeight: 500,
              letterSpacing: '0.14em',
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'scaleX(1)' : 'scaleX(0.55)',
              transformOrigin: 'left center',
              transition: `background-color 320ms ease, border-color 320ms ease, color 320ms ease, opacity ${
                dur ?? '550ms'
              } ease 320ms, transform ${dur ?? '650ms'} cubic-bezier(0.22, 1, 0.36, 1) 320ms`,
            }}
          >
            {activeSection?.category ? `SHOP ${activeSection.category.toUpperCase()}` : ctaLabel}
          </button>
        </header>

        {/* Idle 4-Column Bottom Titles */}
        <div
          className="pointer-events-none absolute inset-0 z-[15]"
          aria-hidden={isExpanded}
        >
          {safeSections.map((section, idx) => {
            const isColHovered = hoveredId === section.id;
            return (
              <div
                key={section.id}
                className={cn(
                  'absolute uppercase font-serif-display font-normal transition-colors duration-300',
                  isColHovered ? 'text-[#F3F0E7]' : titleIdleClasses
                )}
                style={{
                  left: `${(idx * 100) / colCount + 2.78}%`,
                  bottom: '6.5%',
                  fontSize: '2.8cqw',
                  lineHeight: 0.98,
                  letterSpacing: '-0.005em',
                  opacity: mounted && !isExpanded ? 1 : 0,
                  transform: mounted && !isExpanded ? 'translateY(0)' : 'translateY(14px)',
                  transition: `color 280ms ease, opacity ${dur ?? '500ms'} ease ${
                    isExpanded ? 0 : 180 + idx * 70
                  }ms, transform ${dur ?? '620ms'} cubic-bezier(0.22, 1, 0.36, 1) ${
                    isExpanded ? 0 : 180 + idx * 70
                  }ms`,
                }}
              >
                <div>{section.labelTop}</div>
                <div>{section.labelBottom}</div>
              </div>
            );
          })}
        </div>

        {/* Expanded Active Title (Bottom-Left) */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute z-[22] uppercase text-[#F3F0E7] font-serif-display font-normal"
          style={{
            left: '2.78%',
            bottom: '6.5%',
            fontSize: '3.6cqw',
            lineHeight: 0.95,
            opacity: isExpanded ? 1 : 0,
            transform: isExpanded ? 'translateY(0)' : 'translateY(16px)',
            transition: `opacity ${dur ?? '550ms'} ease 160ms, transform ${
              dur ?? '650ms'
            } cubic-bezier(0.22, 1, 0.36, 1) 160ms`,
          }}
        >
          {activeSection && (
            <>
              <div>{activeSection.labelTop}</div>
              <div>{activeSection.labelBottom}</div>
            </>
          )}
        </div>

        {/* Expanded Narrative Description (Col 3 Bottom) */}
        <p
          className="pointer-events-none absolute z-[22] m-0 text-[#F3F0E7]/92"
          style={{
            left: '52.1%',
            bottom: '7.2%',
            width: '25.5%',
            fontSize: '1.08cqw',
            fontWeight: 400,
            lineHeight: 1.52,
            opacity: isExpanded ? 1 : 0,
            transform: isExpanded ? 'translateY(0)' : 'translateY(14px)',
            transition: `opacity ${dur ?? '550ms'} ease 220ms, transform ${
              dur ?? '650ms'
            } cubic-bezier(0.22, 1, 0.36, 1) 220ms`,
          }}
        >
          {activeSection ? activeSection.description : ''}
        </p>

        {/* Expanded Circular Preview Bubble */}
        <button
          type="button"
          onClick={handleNextStory}
          tabIndex={isExpanded ? 0 : -1}
          aria-label={
            activeSection
              ? `Next house: ${safeSections[(activeIndex + 1) % colCount].labelTop} ${safeSections[(activeIndex + 1) % colCount].labelBottom}`
              : 'Next house'
          }
          className={cn(
            'group absolute z-[25] cursor-inherit rounded-full border-0 bg-transparent p-0',
            isExpanded ? 'pointer-events-auto' : 'pointer-events-none'
          )}
          style={{
            left: '70.5%',
            top: '38%',
            width: '17.2cqw',
            height: '17.2cqw',
            opacity: isExpanded ? 1 : 0,
            transform: isExpanded ? 'scale(1)' : 'scale(0.76)',
            transition: `opacity ${dur ?? '520ms'} ease 180ms, transform ${
              dur ?? '680ms'
            } cubic-bezier(0.22, 1, 0.36, 1) 180ms`,
          }}
        >
          <div className="h-full w-full overflow-hidden rounded-full bg-[#F3F0E7] shadow-[0_14px_38px_rgba(0,0,0,0.28)] border border-white/25">
            {activeSection && (
              <img
                src={activeSection.thumbnailImage}
                alt={`${activeSection.labelTop} ${activeSection.labelBottom} detail preview`}
                className="block h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
          </div>
          <span
            aria-hidden="true"
            className="absolute right-[1%] bottom-[2%] flex items-center justify-center rounded-full bg-[#E2B85A] text-[#10201F] shadow-md transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:scale-105"
            style={{ width: '4.1cqw', height: '4.1cqw' }}
          >
            <DiagonalArrowIcon style={{ width: '1.45cqw', height: '1.45cqw' }} />
          </span>
        </button>

        {/* Expanded Next-Story Hint CTA (Bottom-Right) */}
        <button
          type="button"
          onClick={handleNextStory}
          tabIndex={isExpanded ? 0 : -1}
          className={cn(
            'group absolute z-[25] inline-flex cursor-inherit items-center border-0 bg-transparent p-0 text-[#F3F0E7] font-mono-label',
            isExpanded ? 'pointer-events-auto' : 'pointer-events-none'
          )}
          style={{
            right: '2.78%',
            bottom: '7.2%',
            gap: '0.45cqw',
            fontSize: '0.82cqw',
            letterSpacing: '0.14em',
            opacity: isExpanded ? 1 : 0,
            transform: isExpanded ? 'translateY(0)' : 'translateY(10px)',
            transition: `opacity ${dur ?? '500ms'} ease 260ms, transform ${
              dur ?? '600ms'
            } cubic-bezier(0.22, 1, 0.36, 1) 260ms`,
          }}
        >
          <span>{scrollHintLabel}</span>
          <DiagonalArrowIcon
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
            style={{ width: '0.95cqw', height: '0.95cqw' }}
          />
        </button>

        {/* Custom Geometric Asterisk Cursor */}
        {showCustomCursor && (
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-0 left-0 z-[50] hidden will-change-transform md:block',
              isExpanded || hoveredId ? 'text-[#E2B85A]' : 'text-[#10201F]'
            )}
            style={{
              width: '2.5cqw',
              height: '2.5cqw',
              opacity: cursorPos.visible ? 1 : 0,
              transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) translate(-50%, -50%)`,
              transition: 'opacity 180ms ease, color 220ms ease',
            }}
          >
            <div
              className="h-full w-full"
              style={{
                transform: cursorPressed
                  ? 'scale(0.84) rotate(60deg)'
                  : hoveredId || isExpanded
                  ? 'scale(1.06) rotate(30deg)'
                  : 'scale(1) rotate(0deg)',
                transition: `transform ${dur ?? '280ms'} cubic-bezier(0.22, 1, 0.36, 1)`,
              }}
            >
              <AsteriskCursorSvg className="h-full w-full" />
            </div>
          </div>
        )}
      </section>
    </div>
  );
});

export const component = EditorialColumnShowcase;
export const Component = EditorialColumnShowcase;
export default EditorialColumnShowcase;
