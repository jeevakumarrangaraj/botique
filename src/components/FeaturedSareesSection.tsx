import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SareeProduct } from '../types/store';
import { SareeCard } from './SareeCard';

interface FeaturedSareesSectionProps {
  products: SareeProduct[];
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (slug: string) => void;
  onQuickAdd: (product: SareeProduct) => void;
  onQuickView: (product: SareeProduct) => void;
  onViewAll: () => void;
}

export const FeaturedSareesSection: React.FC<FeaturedSareesSectionProps> = ({
  products,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onQuickView,
  onViewAll,
}) => {
  const featured = products
    .filter((p) => p.featured)
    .sort((a, b) => {
      const aModern = ['Gowns', 'Frocks', 'Modern', 'Studio'].includes(a.category) ? 1 : 0;
      const bModern = ['Gowns', 'Frocks', 'Modern', 'Studio'].includes(b.category) ? 1 : 0;
      if (aModern !== bModern) return bModern - aModern;
      return 0;
    })
    .slice(0, 6);

  return (
    <section
      className="w-full bg-[var(--paper)] py-20 sm:py-24 px-4 sm:px-8 lg:px-12 border-t border-[var(--line-soft)]"
      aria-labelledby="featured-sarees-heading"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
              <span className="text-[var(--gold)]">01</span> Signature Collection — Sarees, Gowns &amp; Frocks
            </p>
            <h2
              id="featured-sarees-heading"
              className="font-serif-display font-normal text-[var(--ink)] leading-[0.98]"
              style={{
                fontSize: 'clamp(36px, 4.2vw, 60px)',
                textWrap: 'balance',
              }}
            >
              Handloom heritage meets modern couture
            </h2>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-2 font-mono-label text-[10px] text-[var(--ink)] border-b border-[var(--ink)] pb-1 hover:text-[var(--cobalt)] hover:border-[var(--cobalt)] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>View all {products.length} creations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
          {featured.map((product) => (
            <SareeCard
              key={product.id}
              product={product}
              isWishlisted={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onOpenProduct={onOpenProduct}
              onQuickAdd={onQuickAdd}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
