import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import {
  CartItem,
  Order,
  PaymentMethod,
  SareeProduct,
  ShippingInfo,
} from '../types/store';
import {
  buildOrder,
  calculateCartTotals,
  formatINR,
  validateShippingForm,
} from '../utils/store';

interface CheckoutPageProps {
  items: CartItem[];
  products: SareeProduct[];
  promoCode: string;
  orderCount: number;
  onOrderPlaced: (order: Order) => void;
  onBackToShop: () => void;
  onViewOrders: () => void;
}

const INITIAL_SHIPPING: ShippingInfo = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
};

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  items,
  products,
  promoCode,
  orderCount,
  onOrderPlaced,
  onBackToShop,
  onViewOrders,
}) => {
  const [shipping, setShipping] = useState<ShippingInfo>(INITIAL_SHIPPING);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ShippingInfo, string>>
  >({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const totals = calculateCartTotals(items, promoCode);

  const updateField = (field: keyof ShippingInfo, value: string) => {
    setShipping((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateShippingForm(shipping);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    const order = buildOrder(
      items,
      products,
      shipping,
      paymentMethod,
      promoCode,
      orderCount + 1
    );
    setConfirmedOrder(order);
    onOrderPlaced(order);
  };

  if (confirmedOrder) {
    return (
      <main className="min-h-[80vh] bg-[var(--paper)] py-16 px-4 sm:px-8">
        <div className="mx-auto max-w-[680px] rounded-[26px] border border-[var(--line)] bg-white/65 p-8 sm:p-12 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--emerald)]/12 text-[var(--emerald)]">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="font-mono-label text-[10px] text-[var(--gold)]">
            Order Confirmed
          </p>
          <h1 className="mt-2 font-serif-display text-[40px] sm:text-[48px] leading-[1.0] text-[var(--ink)]">
            Order #{confirmedOrder.id} Confirmed
          </h1>
          <p className="mt-3 text-[15px] text-[var(--ink-2)] max-w-[44ch] mx-auto">
            Preparing your heirloom saree for quality inspection and muslin
            packaging at our Delhi NCR atelier. Estimated arrival:{' '}
            <strong className="text-[var(--ink)]">
              {confirmedOrder.estimatedDelivery}
            </strong>
            .
          </p>

          <div className="mt-8 rounded-[18px] bg-[var(--paper)] border border-[var(--line)] p-6 text-left space-y-3">
            <div className="flex justify-between text-[13px] text-[var(--ink-2)]">
              <span>Recipient</span>
              <span className="font-medium text-[var(--ink)]">
                {confirmedOrder.shipping.fullName}
              </span>
            </div>
            <div className="flex justify-between text-[13px] text-[var(--ink-2)]">
              <span>Destination</span>
              <span className="text-right text-[var(--ink)]">
                {confirmedOrder.shipping.city}, {confirmedOrder.shipping.state}{' '}
                {confirmedOrder.shipping.pincode}
              </span>
            </div>
            <div className="flex justify-between text-[13px] text-[var(--ink-2)]">
              <span>Payment Method</span>
              <span className="text-[var(--ink)]">
                {confirmedOrder.paymentMethod === 'COD'
                  ? 'Cash on Delivery'
                  : confirmedOrder.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[var(--line)] text-[15px] font-semibold text-[var(--ink)]">
              <span>Total Paid / Payable</span>
              <span className="tabular-nums">
                {formatINR(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onViewOrders}
              className="peacock-gold-btn rounded-full px-7 py-3 text-[13px] font-semibold cursor-pointer"
            >
              View my orders
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="rounded-full border border-[#C9A043]/85 hover:border-[#E2B85A] bg-white px-6 py-3 font-mono-label text-[10px] text-[var(--ink)] hover:bg-[var(--paper)] cursor-pointer transition-colors"
            >
              Continue shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-[70vh] bg-[var(--paper)] py-20 px-4 text-center">
        <h1 className="font-serif-display text-[40px] text-[var(--ink)]">
          Nothing to check out yet
        </h1>
        <p className="mt-2 text-[14.5px] text-[var(--ink-2)]">
          Add an heirloom saree to your bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 rounded-full border border-[#E2B85A]/80 hover:border-[#F0CF7A] bg-[var(--panel)] text-[#F3F0E7] px-7 py-3 font-mono-label text-[10px] cursor-pointer transition-colors"
        >
          Browse sarees
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--paper)] py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1160px]">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 font-mono-label text-[10px] text-[var(--ink-3)] hover:text-[var(--ink)] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to shop</span>
        </button>

        <h1
          className="font-serif-display font-normal text-[var(--ink)] leading-[0.98] mb-10"
          style={{ fontSize: 'clamp(36px, 4.4vw, 56px)' }}
        >
          Checkout
        </h1>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 items-start"
        >
          {/* Left Form */}
          <div className="space-y-8">
            <section className="rounded-[22px] border border-[var(--line)] bg-white/55 p-6 sm:p-8">
              <h2 className="font-serif-display text-[26px] text-[var(--ink)] mb-5">
                01. Delivery Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="ship-name"
                    className="block font-mono-label text-[9.5px] text-[var(--ink-3)] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="ship-name"
                    type="text"
                    value={shipping.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full rounded-[12px] bg-white border border-[var(--line)] px-4 py-2.5 text-[14px] text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)]"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-[12px] text-[#9B2C2C]">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ship-email"
                    className="block font-mono-label text-[9.5px] text-[var(--ink-3)] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="ship-email"
                    type="email"
                    value={shipping.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="ananya@example.com"
                    className="w-full rounded-[12px] bg-white border border-[var(--line)] px-4 py-2.5 text-[14px] text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)]"
                  />
                  {errors.email && (
                    <p className="mt-1 text-[12px] text-[#9B2C2C]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ship-phone"
                    className="block font-mono-label text-[9.5px] text-[var(--ink-3)] mb-1.5"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="ship-phone"
                    type="tel"
                    value={shipping.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-[12px] bg-white border border-[var(--line)] px-4 py-2.5 text-[14px] text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)] tabular-nums"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-[12px] text-[#9B2C2C]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="ship-address"
                    className="block font-mono-label text-[9.5px] text-[var(--ink-3)] mb-1.5"
                  >
                    Street Address & Landmark
                  </label>
                  <input
                    id="ship-address"
                    type="text"
                    value={shipping.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="14 Heritage Lane, Mehrauli"
                    className="w-full rounded-[12px] bg-white border border-[var(--line)] px-4 py-2.5 text-[14px] text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)]"
                  />
                  {errors.address && (
                    <p className="mt-1 text-[12px] text-[#9B2C2C]">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ship-city"
                    className="block font-mono-label text-[9.5px] text-[var(--ink-3)] mb-1.5"
                  >
                    City
                  </label>
                  <input
                    id="ship-city"
                    type="text"
                    value={shipping.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="New Delhi"
                    className="w-full rounded-[12px] bg-white border border-[var(--line)] px-4 py-2.5 text-[14px] text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)]"
                  />
                  {errors.city && (
                    <p className="mt-1 text-[12px] text-[#9B2C2C]">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="ship-state"
                      className="block font-mono-label text-[9.5px] text-[var(--ink-3)] mb-1.5"
                    >
                      State
                    </label>
                    <input
                      id="ship-state"
                      type="text"
                      value={shipping.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      placeholder="Delhi"
                      className="w-full rounded-[12px] bg-white border border-[var(--line)] px-4 py-2.5 text-[14px] text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)]"
                    />
                    {errors.state && (
                      <p className="mt-1 text-[12px] text-[#9B2C2C]">
                        {errors.state}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ship-pin"
                      className="block font-mono-label text-[9.5px] text-[var(--ink-3)] mb-1.5"
                    >
                      Pincode
                    </label>
                    <input
                      id="ship-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={shipping.pincode}
                      onChange={(e) => updateField('pincode', e.target.value)}
                      placeholder="110030"
                      className="w-full rounded-[12px] bg-white border border-[var(--line)] px-4 py-2.5 text-[14px] text-[var(--ink)] focus:outline-none focus:border-[var(--cobalt)] tabular-nums"
                    />
                    {errors.pincode && (
                      <p className="mt-1 text-[12px] text-[#9B2C2C]">
                        {errors.pincode}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-[22px] border border-[var(--line)] bg-white/55 p-6 sm:p-8">
              <h2 className="font-serif-display text-[26px] text-[var(--ink)] mb-5">
                02. Payment Method
              </h2>

              <div className="space-y-3">
                {(
                  [
                    {
                      id: 'UPI',
                      title: 'UPI Instant Transfer',
                      desc: 'Pay seamlessly via Google Pay, PhonePe, or BHIM at confirmation.',
                    },
                    {
                      id: 'Card',
                      title: 'Credit / Debit Card',
                      desc: 'Visa, Mastercard, RuPay, and American Express accepted.',
                    },
                    {
                      id: 'COD',
                      title: 'Cash on Delivery (COD)',
                      desc: 'Pay on arrival. Available across serviceable Indian pincodes with phone verification.',
                    },
                  ] as const
                ).map((opt) => {
                  const selected = paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3.5 rounded-[16px] border p-4 cursor-pointer transition-colors ${
                        selected
                          ? 'border-[var(--panel)] bg-white shadow-xs'
                          : 'border-[var(--line)] bg-white/40 hover:bg-white/75'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={selected}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="mt-1 accent-[var(--cobalt)]"
                      />
                      <div>
                        <span className="block text-[14px] font-semibold text-[var(--ink)]">
                          {opt.title}
                        </span>
                        <span className="block text-[12.5px] text-[var(--ink-2)] mt-0.5">
                          {opt.desc}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>

              <p className="mt-4 flex items-center gap-2 text-[12px] text-[var(--ink-3)]">
                <Lock className="w-3.5 h-3.5" />
                <span>
                  Demo boutique checkout — no real card or bank charge is processed.
                </span>
              </p>
            </section>
          </div>

          {/* Right Order Summary */}
          <aside className="rounded-[24px] bg-[var(--panel)] text-[#F3F0E7] p-6 sm:p-8 lg:sticky lg:top-[96px]">
            <h2 className="font-serif-display text-[28px] leading-none">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 border-b border-white/10 pb-6">
              {items.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div key={item.key} className="flex items-center gap-3.5">
                    <div className="w-14 h-18 rounded-[10px] overflow-hidden bg-white/10 shrink-0">
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13.5px] font-medium truncate">
                        {product.name}
                      </p>
                      <p className="text-[11.5px] text-[#F3F0E7]/60">
                        Qty {item.quantity} · {item.variantLabel}
                      </p>
                    </div>
                    <span className="text-[13px] tabular-nums shrink-0">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 text-[13px] text-[#F3F0E7]/80">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              {totals.tailoringTotal > 0 && (
                <div className="flex justify-between">
                  <span>Fall, pico & tailoring</span>
                  <span className="tabular-nums">
                    {formatINR(totals.tailoringTotal)}
                  </span>
                </div>
              )}
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#E2B85A]">
                  <span>Discount ({totals.appliedPromo})</span>
                  <span className="tabular-nums">
                    −{formatINR(totals.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Insured delivery</span>
                <span className="tabular-nums">
                  {totals.shippingFee === 0
                    ? 'Complimentary'
                    : formatINR(totals.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-white/15 text-[17px] font-semibold text-[#F3F0E7]">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totals.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="peacock-gold-btn mt-7 w-full rounded-full py-3.5 px-6 text-[13.5px] font-semibold cursor-pointer tabular-nums"
            >
              Place order · {formatINR(totals.total)}
            </button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11.5px] text-[#F3F0E7]/60">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E2B85A]" />
              <span>Silk Mark certificate & muslin box included</span>
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
};
