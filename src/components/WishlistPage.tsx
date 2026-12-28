import React from 'react';
import { Heart } from 'lucide-react';
import { SareeProduct } from '../types/store';
import { SareeCard } from './SareeCard';

interface WishlistPageProps {
  products: SareeProduct[];
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (slug: string) => void;
  onQuickAdd: (product: SareeProduct) => void;
  onBrowseShop: () => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  products,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onBrowseShop,
}) => {
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <main className="min-h-[80vh] bg-[var(--paper)] py-12 sm:py-16 px-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        <div className="pb-8 border-b border-[var(--line)]">
          <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
            <span className="text-[var(--gold)]">Saved</span> · Personal Selection
          </p>
          <h1
            className="font-serif-display font-normal text-[var(--ink)] leading-[0.96]"
            style={{ fontSize: 'clamp(38px, 4.5vw, 60px)' }}
          >
            Your Wishlist
          </h1>
        </div>

        {saved.length === 0 ? (
          <div className="mt-14 rounded-[24px] border border-[var(--line)] bg-white/45 p-12 text-center">
            <Heart className="mx-auto w-8 h-8 text-[var(--ink-3)] mb-3" />
            <h2 className="font-serif-display text-[32px] text-[var(--ink)]">
              No saved sarees yet
            </h2>
            <p className="mt-2 text-[14px] text-[var(--ink-2)]">
              Tap the heart icon on any saree to save it for your next occasion.
            </p>
            <button
              type="button"
              onClick={onBrowseShop}
              className="mt-6 rounded-full border border-[#E2B85A]/80 hover:border-[#F0CF7A] bg-[var(--panel)] text-[#F3F0E7] px-6 py-2.5 font-mono-label text-[10px] cursor-pointer transition-colors"
            >
              Explore catalogue
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {saved.map((product) => (
              <SareeCard
                key={product.id}
                product={product}
                isWishlisted={true}
                onToggleWishlist={onToggleWishlist}
                onOpenProduct={onOpenProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
