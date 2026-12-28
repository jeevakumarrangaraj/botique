import React from 'react';
import { ArrowRight, X } from 'lucide-react';
import { SareeProduct } from '../types/store';
import { formatINR } from '../utils/store';

interface QuickViewModalProps {
  product: SareeProduct | null;
  onClose: () => void;
  onAddToBag: (product: SareeProduct) => void;
  onOpenProduct: (slug: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  onClose,
  onAddToBag,
  onOpenProduct,
}) => {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.name}`}
    >
      <div
        className="absolute inset-0 bg-[#10201F]/55 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-[820px] max-h-[90svh] overflow-y-auto md:overflow-hidden rounded-[24px] bg-[var(--paper)] border border-[var(--line)] shadow-2xl grid grid-cols-1 md:grid-cols-[0.95fr_1.05fr]">
        <div className="relative aspect-[4/3] md:aspect-auto md:h-full bg-[#E8E5DC] overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
            style={{
              objectPosition: product.imagePosition || 'center 18%',
              filter: product.imageFilter || undefined,
            }}
          />
          <button
            type="button"
            onClick={onClose}
            className="md:hidden absolute top-3 right-3 z-20 w-9 h-9 rounded-full border-[1.5px] border-[#C99A2E] bg-[#FAF4E3]/95 flex items-center justify-center text-[#8C6419] cursor-pointer shadow-md"
            aria-label="Close quick view"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4">
              <p className="font-mono-label text-[9.5px] text-[var(--ink-3)]">
                {product.category} · {product.origin}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="hidden md:flex w-8 h-8 rounded-full border-[1.5px] border-[#C99A2E] hover:border-[#E8C35F] bg-[#FAF4E3] items-center justify-center text-[#8C6419] hover:bg-[#F5E8C0] cursor-pointer transition-colors"
                aria-label="Close quick view"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="mt-2.5 font-serif-display text-[30px] sm:text-[34px] leading-[1.02] text-[var(--ink)]">
              {product.name}
            </h2>
            <p className="mt-1.5 font-serif-display text-[24px] sm:text-[26px] text-[var(--ink)] tabular-nums">
              {formatINR(product.price)}
            </p>
            <p className="mt-3 text-[13.5px] sm:text-[14px] leading-[1.6] text-[var(--ink-2)]">
              {product.description}
            </p>

            <div className="mt-4 pt-3.5 border-t border-[var(--line)] flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-[var(--ink-3)]">
              <span>{product.lengthMeters} m length</span>
              <span>·</span>
              <span>{product.weaveTimeDays} days on loom</span>
              <span>·</span>
              <span>Blouse included</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                onAddToBag(product);
                onClose();
              }}
              className="peacock-gold-btn flex-1 rounded-full py-3 px-6 text-[13px] font-semibold cursor-pointer"
            >
              Add to bag
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProduct(product.slug);
              }}
              className="frosted-pill inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-3 font-mono-label text-[9.5px] font-semibold text-[#6E4D11] hover:text-[#10201F] cursor-pointer transition-all"
            >
              <span>Full details</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
