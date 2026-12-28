import React, { useMemo } from 'react';
import { SareeProduct } from '../types/store';
import { formatINR } from '../utils/store';
import { CircularGallery, GalleryItem } from './ui/circular-gallery';

interface CircularGallerySectionProps {
  products: SareeProduct[];
  onOpenProduct: (slug: string) => void;
}

export const CircularGallerySection: React.FC<CircularGallerySectionProps> = ({
  products,
  onOpenProduct,
}) => {
  const galleryItems: GalleryItem[] = useMemo(
    () =>
      products.map((product) => ({
        id: product.id,
        slug: product.slug,
        common: product.name,
        binomial: `${product.category} · ${product.colorName}`,
        priceLabel: formatINR(product.price),
        photo: {
          url: product.image,
          text: `${product.name} — ${product.subtitle}`,
          pos: product.imagePosition || 'center center',
          filter: product.imageFilter,
          by: `${product.origin} · ${product.weaveTimeDays}d craft`,
        },
      })),
    [products]
  );

  const handleSelect = (item: GalleryItem) => {
    if (item.slug) {
      onOpenProduct(item.slug);
    }
  };

  return (
    <section
      id="circular-gallery"
      className="relative w-full bg-[#0F1D1C] text-[#F3F0E7] py-14 sm:py-24 px-4 sm:px-8 overflow-hidden"
      aria-labelledby="circular-gallery-heading"
    >
      {/* Lightweight GPU-composited atmospheric glow (zero extra WebGL scroll lag) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 48% at 50% 50%, rgba(31,85,168,0.28), rgba(14,122,95,0.14) 48%, transparent 76%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] rounded-full border border-[#E2B85A]/15"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full border border-[#E2B85A]/10"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] text-center mb-5 sm:mb-10">
        <p className="font-mono-label text-[10px] text-[#E2B85A] mb-2.5 sm:mb-3">
          02 Interactive 3D Carousel · Drag or Scroll to Orbit
        </p>
        <h2
          id="circular-gallery-heading"
          className="font-serif-display font-normal text-[#F3F0E7] leading-[0.96]"
          style={{ fontSize: 'clamp(34px, 4.6vw, 64px)', textWrap: 'balance' }}
        >
          Walk the circle of heirloom silk
        </h2>
        <p className="mt-2.5 sm:mt-3 text-[13.5px] sm:text-[14.5px] text-[#F3F0E7]/72 max-w-[48ch] mx-auto">
          Scroll the page or drag any silk portrait to spin our 3D archive.
          Click a saree to inspect its weave and tailoring options.
        </p>
      </div>

      <div className="relative z-10 w-full h-[420px] sm:h-[520px] flex items-center justify-center">
        <CircularGallery
          items={galleryItems}
          radius={560}
          autoRotateSpeed={0.09}
          onSelectItem={handleSelect}
        />
      </div>
    </section>
  );
};
