import React from 'react';
import { Package } from 'lucide-react';
import { Order } from '../types/store';
import { formatINR } from '../utils/store';

interface OrdersPageProps {
  orders: Order[];
  onBrowseShop: () => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({
  orders,
  onBrowseShop,
}) => {
  return (
    <main className="min-h-[80vh] bg-[var(--paper)] py-12 sm:py-16 px-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1000px]">
        <div className="pb-8 border-b border-[var(--line)]">
          <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
            <span className="text-[var(--gold)]">Account</span> · Order History & Dispatch
          </p>
          <h1
            className="font-serif-display font-normal text-[var(--ink)] leading-[0.96]"
            style={{ fontSize: 'clamp(38px, 4.5vw, 60px)' }}
          >
            Your Orders
          </h1>
        </div>

        {orders.length === 0 ? (
          <div className="mt-14 rounded-[24px] border border-[var(--line)] bg-white/45 p-12 text-center">
            <Package className="mx-auto w-8 h-8 text-[var(--ink-3)] mb-3" />
            <h2 className="font-serif-display text-[32px] text-[var(--ink)]">
              No orders placed yet
            </h2>
            <p className="mt-2 text-[14px] text-[var(--ink-2)]">
              Orders placed during checkout will appear here with dispatch updates.
            </p>
            <button
              type="button"
              onClick={onBrowseShop}
              className="mt-6 rounded-full border border-[#E2B85A]/80 hover:border-[#F0CF7A] bg-[var(--panel)] text-[#F3F0E7] px-6 py-2.5 font-mono-label text-[10px] cursor-pointer transition-colors"
            >
              Explore sarees
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-[22px] border border-[var(--line)] bg-white/60 p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--line-soft)]">
                  <div>
                    <h2 className="font-serif-display text-[28px] leading-none text-[var(--ink)]">
                      Order #{order.id}
                    </h2>
                    <p className="mt-1.5 text-[12.5px] text-[var(--ink-3)]">
                      Placed on{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}{' '}
                      · Est. delivery: {order.estimatedDelivery}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono-label text-[10px] text-[var(--emerald)]">
                      {order.status} — Preparing Shipment
                    </span>
                    <p className="mt-1 text-[16px] font-semibold text-[var(--ink)] tabular-nums">
                      {formatINR(order.total)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${idx}`}
                      className="flex items-center gap-4"
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-[72px] rounded-[10px] object-cover bg-[#E8E5DC] shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-serif-display text-[21px] text-[var(--ink)] leading-tight">
                          {item.name}
                        </p>
                        <p className="text-[12px] text-[var(--ink-3)]">
                          Qty {item.quantity} · {item.variantLabel} ·{' '}
                          {item.blouseOption}
                          {item.fallAndPico ? ' · Fall & pico' : ''}
                        </p>
                      </div>
                      <span className="text-[14px] font-medium tabular-nums text-[var(--ink)]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--line-soft)] flex flex-wrap justify-between gap-2 text-[12px] text-[var(--ink-3)]">
                  <span>
                    Delivering to {order.shipping.fullName},{' '}
                    {order.shipping.city} ({order.shipping.pincode})
                  </span>
                  <span>Payment: {order.paymentMethod}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
