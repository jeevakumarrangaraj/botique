import React, { useRef, useState } from 'react';
import { Check, Eye, Heart, Plus } from 'lucide-react';
import { SareeProduct } from '../types/store';
import { pulseBagPill } from '../utils/fx';
import { formatINR } from '../utils/store';

interface SareeCardProps {
  product: SareeProduct;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (slug: string) => void;
  onQuickAdd: (product: SareeProduct, sizeLabel?: string) => void;
  onQuickView?: (product: SareeProduct) => void;
}

const TAILORED_CATEGORIES = new Set(['Gowns', 'Frocks', 'Modern', 'Studio']);
const QUICK_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export const SareeCard: React.FC<SareeCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onQuickView,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [justAddedLabel, setJustAddedLabel] = useState<string | null>(null);
  const [shimmering, setShimmering] = useState(false);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const isTailored = TAILORED_CATEGORIES.has(product.category);

  // Zero-re-render GPU transform tilt on pointer move
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 6.5;
    const ry = (px - 0.5) * 6.5;
    el.style.transition = 'transform 0.1s ease-out, box-shadow 0.25s ease';
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(circle 180px at ${px * 100}% ${py * 100}%, rgba(255,248,225,0.26), transparent 70%)`;
    }
  };

  const handlePointerLeave = () => {
    const el = frameRef.current;
    if (el) {
      el.style.transition = 'transform 0.4s cubic-bezier(0.2, 0.7, 0.1, 1), box-shadow 0.25s ease';
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
    setShowSizePicker(false);
  };

  const confirmAdd = (sizeLabel?: string) => {
    setShowSizePicker(false);
    setJustAddedLabel(sizeLabel ? `Added · ${sizeLabel}` : 'Added to bag');
    setShimmering(true);
    pulseBagPill();
    onQuickAdd(product, sizeLabel);
    window.setTimeout(() => setShimmering(false), 680);
    window.setTimeout(() => setJustAddedLabel(null), 1350);
  };

  const handlePrimaryAction = () => {
    if (isTailored) {
      setShowSizePicker((prev) => !prev);
    } else {
      confirmAdd();
    }
  };

  return (
    <article className="group flex flex-col">
      {/* Uniform 3:4 portrait frame with smooth GPU tilt & shimmer confirmation */}
      <div
        ref={frameRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`relative aspect-[3/4] w-full overflow-hidden rounded-[20px] bg-[#E8E5DC] border transition-shadow ${
          shimmering
            ? 'border-[#E2B85A] shadow-[0_0_0_2px_rgba(226,184,90,0.45),0_20px_42px_rgba(16,32,31,0.18)]'
            : 'border-[var(--line-soft)] group-hover:shadow-[0_20px_40px_rgba(16,32,31,0.15)]'
        }`}
        style={{ willChange: 'transform' }}
      >
        <button
          type="button"
          onClick={() => onOpenProduct(product.slug)}
          className="block h-full w-full cursor-pointer text-left"
          aria-label={`View details for ${product.name}`}
        >
          {!imgFailed ? (
            <img
              src={product.image}
              alt={`${product.name} — ${product.subtitle}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              style={{
                objectPosition: product.imagePosition || 'center center',
                filter: product.imageFilter || undefined,
              }}
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
              style={{
                background: `radial-gradient(circle at 40% 35%, ${product.colorHex}33, var(--paper) 75%)`,
              }}
            >
              <span className="font-serif-display text-[26px] text-[var(--ink)]">
                {product.name}
              </span>
              <span className="mt-2 font-mono-label text-[10px] text-[var(--ink-3)]">
                {product.origin}
              </span>
            </div>
          )}
        </button>

        {/* Cursor-tracked luminous silk sheen overlay (ref-updated, zero React re-renders) */}
        <div
          ref={sheenRef}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
          aria-hidden="true"
        />

        {/* Instant diagonal gold silk sweep on Add-to-Bag */}
        {shimmering && (
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-[#FFF8E1]/55 to-transparent card-silk-sweep"
            aria-hidden="true"
          />
        )}

        {/* Quiet top-left tag */}
        {product.tag && (
          <span className="pointer-events-none absolute left-3.5 top-3.5 bg-[#F3F0E7]/92 px-2.5 py-1 font-mono-label text-[8.5px] text-[var(--ink)] rounded-full border border-[var(--line-soft)]">
            {product.tag}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer shadow-[0_4px_12px_rgba(184,134,42,0.24)] ${
            isWishlisted
              ? 'bg-[var(--panel)] border-[#F6DF8F] text-[#F6DF8F]'
              : 'bg-[linear-gradient(180deg,#FDF8E9,#F2E5BC)] border-[#C99A2E] text-[#8C6419] hover:border-[#E8C35F]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom Action Strip or Inline 1-Tap Quick-Size Picker */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 opacity-100 sm:opacity-0 sm:translate-y-2 transition-all duration-250 sm:group-hover:opacity-100 sm:group-hover:translate-y-0">
          {showSizePicker && isTailored ? (
            <div className="pointer-events-auto rounded-2xl bg-[#0F1D1C]/96 border-[1.5px] border-[#E8C35F] p-2 shadow-xl">
              <p className="font-mono-label text-[8px] text-[#F6DF8F] text-center mb-1.5">
                Pick size to add instantly
              </p>
              <div className="grid grid-cols-5 gap-1">
                {QUICK_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => confirmAdd(sz)}
                    className="rounded-lg border border-[#E8C35F]/85 bg-[#D4AF37]/18 hover:bg-[#E2B85A] text-[#F6DF8F] hover:text-[#10201F] py-1.5 font-mono-label text-[9px] font-semibold cursor-pointer transition-colors"
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrimaryAction}
                className={`pointer-events-auto flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] py-2.5 px-3 font-mono-label text-[9.5px] font-semibold cursor-pointer shadow-[0_8px_22px_rgba(184,134,42,0.34)] transition-all duration-200 active:scale-95 ${
                  justAddedLabel
                    ? 'bg-[#0E7A5F] border-[#F6DF8F] text-[#F6DF8F]'
                    : 'peacock-gold-btn'
                }`}
              >
                {justAddedLabel ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{justAddedLabel}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isTailored ? 'Quick size + bag' : 'Add to bag'}</span>
                  </>
                )}
              </button>
              {onQuickView && (
                <button
                  type="button"
                  onClick={() => onQuickView(product)}
                  className="pointer-events-auto flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[linear-gradient(180deg,#FDF8E9,#F2E5BC)] text-[#8C6419] border-[1.5px] border-[#C99A2E] hover:border-[#E8C35F] hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-[0_6px_16px_rgba(184,134,42,0.28)]"
                  aria-label={`Quick view ${product.name}`}
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Clean unboxed metadata below image */}
      <div className="mt-4 flex flex-col gap-1 px-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-label text-[9.5px] text-[var(--ink-3)]">
            {product.category} · {product.colorName}
          </span>
          <span className="font-mono-label text-[9px] text-[var(--ink-3)] tabular-nums">
            {product.weaveTimeDays}d craft
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product.slug)}
          className="text-left cursor-pointer group/title"
        >
          <h3 className="font-serif-display text-[24px] leading-[1.1] text-[var(--ink)] group-hover/title:text-[var(--cobalt)] transition-colors">
            {product.name}
          </h3>
        </button>

        <div className="mt-1 flex items-baseline gap-2.5">
          <span className="text-[15px] font-semibold text-[var(--ink)] tabular-nums">
            {formatINR(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-[13px] text-[var(--ink-3)] line-through tabular-nums">
              {formatINR(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
