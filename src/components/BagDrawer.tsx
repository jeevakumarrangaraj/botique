import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, Tag, Trash2, X } from 'lucide-react';
import {
  CUSTOM_BLOUSE_FEE,
  FALL_PICO_FEE,
  FREE_SHIPPING_THRESHOLD,
} from '../data/products';
import { CartItem, SareeProduct } from '../types/store';
import { calculateCartTotals, formatINR } from '../utils/store';

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  products: SareeProduct[];
  promoCode: string;
  onChangePromoCode: (code: string) => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
  onBrowseShop: () => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  open,
  onClose,
  items,
  products,
  promoCode,
  onChangePromoCode,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onBrowseShop,
}) => {
  const [promoDraft, setPromoDraft] = useState(promoCode);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  if (!open) return null;

  const totals = calculateCartTotals(items, promoCode);
  const progressPct = Math.min(
    100,
    Math.round(
      ((FREE_SHIPPING_THRESHOLD - totals.freeShippingRemaining) /
        FREE_SHIPPING_THRESHOLD) *
        100
    )
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoDraft.trim().toUpperCase();
    if (!clean) {
      onChangePromoCode('');
      setPromoMessage(null);
      return;
    }
    const test = calculateCartTotals(items, clean);
    if (test.appliedPromo) {
      onChangePromoCode(clean);
      setPromoMessage(`Applied ${test.appliedPromo} — ${test.discountLabel}`);
    } else {
      setPromoMessage('Invalid code. Try PEACOCK10 for 10% off.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="absolute inset-0 bg-[#10201F]/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col bg-[var(--paper)] border-l border-[var(--line)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--line)]">
          <div>
            <h2 className="font-serif-display text-[28px] leading-none text-[var(--ink)]">
              Your Bag
            </h2>
            <p className="font-mono-label text-[9.5px] text-[var(--ink-3)] mt-1 tabular-nums">
              {totals.itemCount} {totals.itemCount === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#C9A043]/85 hover:border-[#E2B85A] flex items-center justify-center text-[var(--ink)] hover:bg-white cursor-pointer transition-colors"
            aria-label="Close shopping bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-white/45 border-b border-[var(--line-soft)]">
            <p className="text-[12px] text-[var(--ink-2)]">
              {totals.freeShippingRemaining > 0 ? (
                <>
                  Add{' '}
                  <strong className="tabular-nums text-[var(--ink)]">
                    {formatINR(totals.freeShippingRemaining)}
                  </strong>{' '}
                  more for complimentary insured shipping.
                </>
              ) : (
                <span className="text-[var(--emerald)] font-medium">
                  Complimentary insured shipping unlocked.
                </span>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--line-soft)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--emerald)] to-[var(--gold)] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Itemized List */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <p className="font-serif-display text-[30px] text-[var(--ink)]">
                Your bag is quiet
              </p>
              <p className="mt-2 text-[14px] text-[var(--ink-2)] max-w-[28ch]">
                Explore our handwoven Kanjeevaram, Banarasi, and Chanderi sarees.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseShop();
                }}
                className="mt-6 rounded-full border border-[#E2B85A]/80 hover:border-[#F0CF7A] bg-[var(--panel)] text-[#F3F0E7] px-6 py-2.5 font-mono-label text-[10px] cursor-pointer hover:bg-[var(--panel-2)] transition-colors"
              >
                Explore collection
              </button>
            </div>
          ) : (
            items.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const extras =
                (item.fallAndPico ? FALL_PICO_FEE : 0) +
                (item.blouseOption === 'Custom Tailored (+₹1,800)'
                  ? CUSTOM_BLOUSE_FEE
                  : 0);

              return (
                <div
                  key={item.key}
                  className="flex gap-4 pb-5 border-b border-[var(--line-soft)]"
                >
                  <div className="w-[82px] h-[108px] shrink-0 overflow-hidden rounded-[12px] bg-[#E8E5DC] border border-[var(--line-soft)]">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      style={{
                        objectPosition: product.imagePosition || 'center center',
                        filter: product.imageFilter || undefined,
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif-display text-[20px] leading-tight text-[var(--ink)]">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="text-[var(--ink-3)] hover:text-[#9B2C2C] p-1 cursor-pointer"
                          aria-label={`Remove ${product.name} from bag`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11.5px] text-[var(--ink-3)] mt-0.5">
                        {item.variantLabel}
                      </p>
                      <p className="text-[11.5px] text-[var(--ink-3)]">
                        {item.blouseOption}
                        {item.fallAndPico ? ' · Fall & pico' : ''}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-white/70">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-[var(--ink)] cursor-pointer"
                          aria-label={`Decrease quantity for ${product.name}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-[12px] font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-[var(--ink)] cursor-pointer"
                          aria-label={`Increase quantity for ${product.name}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-[14px] font-semibold text-[var(--ink)] tabular-nums">
                        {formatINR((item.unitPrice + extras) * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Totals & Checkout */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[var(--line)] bg-white/55">
            <form onSubmit={handleApplyPromo} className="mb-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--ink-3)]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={promoDraft}
                    onChange={(e) => setPromoDraft(e.target.value)}
                    placeholder="Promo code (e.g. PEACOCK10)"
                    aria-label="Promo code"
                    className="w-full rounded-full bg-white border border-[var(--line)] pl-9 pr-3 py-2 text-[12px] uppercase text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)]"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full border border-[#C9A043]/90 hover:border-[#E2B85A] px-4 py-2 font-mono-label text-[9.5px] text-[var(--ink)] hover:bg-[var(--panel)] hover:text-[#F3F0E7] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p
                  className={`mt-1.5 text-[11.5px] ${
                    totals.appliedPromo ? 'text-[var(--emerald)]' : 'text-[#9B2C2C]'
                  }`}
                >
                  {promoMessage}
                </p>
              )}
            </form>

            <div className="space-y-1.5 text-[13px] mb-4">
              <div className="flex justify-between text-[var(--ink-2)]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              {totals.tailoringTotal > 0 && (
                <div className="flex justify-between text-[var(--ink-2)]">
                  <span>Fall, pico & tailoring</span>
                  <span className="tabular-nums">
                    {formatINR(totals.tailoringTotal)}
                  </span>
                </div>
              )}
              {totals.discount > 0 && (
                <div className="flex justify-between text-[var(--emerald)]">
                  <span>Privilege ({totals.appliedPromo})</span>
                  <span className="tabular-nums">
                    −{formatINR(totals.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[var(--ink-2)]">
                <span>Insured shipping</span>
                <span className="tabular-nums">
                  {totals.shippingFee === 0
                    ? 'Complimentary'
                    : formatINR(totals.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[var(--line)] text-[15px] font-semibold text-[var(--ink)]">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totals.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="peacock-gold-btn w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-[13.5px] font-semibold cursor-pointer"
            >
              <span>Proceed to checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
