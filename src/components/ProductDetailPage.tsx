import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CUSTOM_BLOUSE_FEE, FALL_PICO_FEE } from '../data/products';
import { CartItem, SareeProduct } from '../types/store';
import { estimateDeliveryWindow, formatINR } from '../utils/store';
import { SareeCard } from './SareeCard';

interface ProductDetailPageProps {
  product: SareeProduct;
  relatedProducts: SareeProduct[];
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (item: CartItem) => void;
  onOpenProduct: (slug: string) => void;
  onBackToShop: () => void;
  onQuickAdd: (product: SareeProduct) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  relatedProducts,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onOpenProduct,
  onBackToShop,
  onQuickAdd,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id || ''
  );
  const [blouseOption, setBlouseOption] = useState<CartItem['blouseOption']>(
    'Unstitched (Included)'
  );
  const [fallAndPico, setFallAndPico] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [openAccordion, setOpenAccordion] = useState<'craft' | 'care' | null>(
    'craft'
  );

  useEffect(() => {
    setSelectedVariantId(product.variants[0]?.id || '');
    setBlouseOption('Unstitched (Included)');
    setFallAndPico(true);
    setQuantity(1);
    setDeliveryInfo(null);
  }, [product.id, product.variants]);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];

  const unitWithOptions =
    product.price +
    (fallAndPico ? FALL_PICO_FEE : 0) +
    (blouseOption === 'Custom Tailored (+₹1,800)' ? CUSTOM_BLOUSE_FEE : 0);

  const handleAdd = () => {
    const key = `${product.id}__${activeVariant.id}__${blouseOption}__${fallAndPico}`;
    onAddToBag({
      key,
      productId: product.id,
      variantId: activeVariant.id,
      variantLabel: activeVariant.label,
      blouseOption,
      fallAndPico,
      quantity,
      unitPrice: product.price,
    });
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    setDeliveryInfo(estimateDeliveryWindow(pincode));
  };

  return (
    <main className="min-h-screen bg-[var(--paper)] py-8 sm:py-12 px-4 sm:px-8 lg:px-12 pb-24">
      <div className="mx-auto max-w-[1280px]">
        {/* Breadcrumb Back */}
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 font-mono-label text-[10px] text-[var(--ink-3)] hover:text-[var(--ink)] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to catalogue</span>
        </button>

        {/* Sticky 2-column PDP layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-16 items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:sticky lg:top-[96px]">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-[24px] bg-[#E8E5DC] border border-[var(--line-soft)] shadow-[0_24px_50px_rgba(16,32,31,0.08)]">
              <img
                src={product.image}
                alt={`${product.name} — ${product.subtitle}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                style={{
                  objectPosition: product.imagePosition || 'center center',
                  filter: product.imageFilter || undefined,
                }}
              />
            </div>

            {/* Quiet detail captions below main frame */}
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[
                { label: 'Length', value: `${product.lengthMeters} m` },
                { label: 'Weave Time', value: `${product.weaveTimeDays} days` },
                { label: 'Origin', value: product.origin.split(',')[0] },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-[14px] border border-[var(--line)] bg-white/50 py-3 px-2"
                >
                  <span className="block font-mono-label text-[8.5px] text-[var(--ink-3)]">
                    {spec.label}
                  </span>
                  <span className="mt-1 block text-[13px] font-medium text-[var(--ink)] tabular-nums">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="flex flex-col">
            <p className="font-mono-label text-[10px] text-[var(--ink-3)]">
              {product.category} · {product.sku} · {product.occasion}
            </p>

            <h1
              className="mt-3 font-serif-display font-normal text-[var(--ink)] leading-[0.98]"
              style={{ fontSize: 'clamp(36px, 4.2vw, 56px)' }}
            >
              {product.name}
            </h1>

            <p className="mt-2.5 text-[15px] text-[var(--ink-2)]">
              {product.subtitle}
            </p>

            {/* Price & Availability */}
            <div className="mt-6 pb-6 border-b border-[var(--line)] flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="font-serif-display text-[38px] leading-none text-[var(--ink)] tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-[15px] text-[var(--ink-3)] line-through tabular-nums">
                    {formatINR(product.compareAtPrice)}
                  </span>
                )}
              </div>
              <span className="font-mono-label text-[9.5px] text-[var(--emerald)]">
                {product.stock <= 2
                  ? `Only ${product.stock} left in reserve`
                  : 'Ready to dispatch'}
              </span>
            </div>

            <p className="mt-5 text-[14.5px] leading-[1.68] text-[var(--ink-2)]">
              {product.description}
            </p>

            {/* Variant Swatch Picker */}
            <div className="mt-7">
              <p className="font-mono-label text-[9.5px] text-[var(--ink-3)] mb-3">
                Shade & Border —{' '}
                <span className="text-[var(--ink)]">{activeVariant.label}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`inline-flex items-center gap-2.5 rounded-full px-4 py-2 border text-[12.5px] cursor-pointer transition-colors ${
                        selected
                          ? 'border-[#C9A043] bg-white text-[var(--ink)] font-medium shadow-xs'
                          : 'border-[#C9A043]/60 hover:border-[#E2B85A] bg-white/40 text-[var(--ink-2)] hover:bg-white/80'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15"
                        style={{ backgroundColor: variant.swatchHex }}
                      />
                      <span>{variant.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[12px] text-[var(--ink-3)]">
                {activeVariant.borderNote}
              </p>
            </div>

            {/* Blouse Piece Selection */}
            <div className="mt-6">
              <p className="font-mono-label text-[9.5px] text-[var(--ink-3)] mb-3">
                Blouse Piece
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  [
                    'Unstitched (Included)',
                    'Custom Tailored (+₹1,800)',
                  ] as CartItem['blouseOption'][]
                ).map((opt) => {
                  const selected = blouseOption === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setBlouseOption(opt)}
                      className={`rounded-[14px] border px-4 py-3 text-left text-[13px] cursor-pointer transition-colors ${
                        selected
                          ? 'border-[#E2B85A] bg-[var(--panel)] text-[#F3F0E7]'
                          : 'border-[#C9A043]/65 hover:border-[#E2B85A] bg-white/50 text-[var(--ink-2)] hover:bg-white'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fall & Pico Finishing Checkbox */}
            <label className="mt-4 flex items-center justify-between gap-4 rounded-[14px] border border-[var(--line)] bg-white/50 px-4 py-3.5 cursor-pointer hover:bg-white/80 transition-colors">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={fallAndPico}
                  onChange={(e) => setFallAndPico(e.target.checked)}
                  className="h-4 w-4 accent-[var(--cobalt)]"
                />
                <div>
                  <span className="block text-[13px] font-medium text-[var(--ink)]">
                    Hand-sewn cotton fall & pico finishing
                  </span>
                  <span className="block text-[12px] text-[var(--ink-3)]">
                    Adds 1 day before dispatch from our atelier
                  </span>
                </div>
              </div>
              <span className="text-[13px] font-medium text-[var(--ink)] tabular-nums shrink-0">
                +{formatINR(FALL_PICO_FEE)}
              </span>
            </label>

            {/* Quantity & Primary Purchase Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-white/70 px-1 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink)] hover:bg-black/5 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-[14px] font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock + 2, q + 1))
                  }
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink)] hover:bg-black/5 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="peacock-gold-btn flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[13.5px] font-semibold cursor-pointer tabular-nums"
              >
                <span>
                  Add to bag · {formatINR(unitWithOptions * quantity)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`flex h-12 w-12 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                  isWishlisted
                    ? 'bg-[var(--panel)] border-[#E2B85A] text-[#E2B85A]'
                    : 'bg-white/70 border-[#C9A043]/85 hover:border-[#E2B85A] text-[var(--ink)] hover:bg-white'
                }`}
                aria-label={
                  isWishlisted ? 'Remove from saved sarees' : 'Save this saree'
                }
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Pincode Delivery Estimator */}
            <form
              onSubmit={handleCheckPincode}
              className="mt-7 rounded-[18px] border border-[var(--line)] bg-white/45 p-4"
            >
              <label
                htmlFor="pincode-input"
                className="flex items-center gap-2 font-mono-label text-[9.5px] text-[var(--ink-3)] mb-2.5"
              >
                <Truck className="w-3.5 h-3.5" />
                Check delivery & dispatch
              </label>
              <div className="flex gap-2">
                <input
                  id="pincode-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit pincode (e.g. 110030)"
                  className="flex-1 rounded-full bg-white border border-[var(--line)] px-4 py-2 text-[13px] text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)] tabular-nums"
                />
                <button
                  type="submit"
                  className="rounded-full border border-[#E2B85A]/80 hover:border-[#F0CF7A] bg-[var(--panel)] text-[#F3F0E7] px-5 py-2 font-mono-label text-[9.5px] cursor-pointer hover:bg-[var(--panel-2)] transition-colors"
                >
                  Check
                </button>
              </div>
              {deliveryInfo && (
                <p
                  className={`mt-2.5 text-[12.5px] flex items-center gap-1.5 ${
                    deliveryInfo.valid
                      ? 'text-[var(--emerald)]'
                      : 'text-[#9B2C2C]'
                  }`}
                >
                  {deliveryInfo.valid && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{deliveryInfo.message}</span>
                </p>
              )}
            </form>

            {/* Authenticity assurance line */}
            <div className="mt-5 flex items-center gap-2.5 text-[12.5px] text-[var(--ink-2)]">
              <ShieldCheck className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <span>
                Silk Mark certified · Complimentary insured shipping above ₹15,000
              </span>
            </div>

            {/* Craft & Care Accordions */}
            <div className="mt-8 border-t border-[var(--line)] divide-y divide-[var(--line)]">
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'craft' ? null : 'craft')
                  }
                  className="w-full py-4 flex items-center justify-between font-mono-label text-[10px] text-[var(--ink)] cursor-pointer"
                >
                  <span>Weave & Provenance</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === 'craft' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'craft' && (
                  <ul className="pb-5 space-y-2 text-[13.5px] text-[var(--ink-2)]">
                    <li className="font-medium text-[var(--ink)]">
                      {product.fabric}
                    </li>
                    {product.craftNotes.map((note) => (
                      <li key={note} className="flex items-start gap-2">
                        <span className="text-[var(--gold)]">·</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === 'care' ? null : 'care')
                  }
                  className="w-full py-4 flex items-center justify-between font-mono-label text-[10px] text-[var(--ink)] cursor-pointer"
                >
                  <span>Garment Care & Storage</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === 'care' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'care' && (
                  <ul className="pb-5 space-y-2 text-[13.5px] text-[var(--ink-2)]">
                    {product.careInstructions.map((note) => (
                      <li key={note} className="flex items-start gap-2">
                        <span className="text-[var(--gold)]">·</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Sarees */}
        {relatedProducts.length > 0 && (
          <section className="mt-24 pt-14 border-t border-[var(--line)]">
            <h2 className="font-serif-display text-[36px] text-[var(--ink)] mb-8">
              You may also admire
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {relatedProducts.slice(0, 3).map((rel) => (
                <SareeCard
                  key={rel.id}
                  product={rel}
                  isWishlisted={false}
                  onToggleWishlist={onToggleWishlist}
                  onOpenProduct={onOpenProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
