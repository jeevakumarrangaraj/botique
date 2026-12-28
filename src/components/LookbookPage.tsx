import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LOOKBOOK_STORIES } from '../data/products';

interface LookbookPageProps {
  onOpenProduct: (slug: string) => void;
  onBrowseShop: () => void;
}

export const LookbookPage: React.FC<LookbookPageProps> = ({
  onOpenProduct,
  onBrowseShop,
}) => {
  return (
    <main className="min-h-screen bg-[var(--paper)] py-12 sm:py-16 px-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        <div className="pb-12 border-b border-[var(--line)]">
          <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
            <span className="text-[var(--gold)]">Editorial</span> · Autumn–Wedding 2026
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-end">
            <h1
              className="font-serif-display font-normal text-[var(--ink)] leading-[0.94]"
              style={{ fontSize: 'clamp(42px, 5.2vw, 72px)' }}
            >
              The Peacock Lookbook
            </h1>
            <p className="text-[15px] leading-[1.65] text-[var(--ink-2)] max-w-[42ch]">
              Four visual essays tracing pure silk from the wooden pit loom in
              Kanchipuram to candlelit gatherings in New Delhi.
            </p>
          </div>
        </div>

        <div className="mt-14 space-y-20">
          {LOOKBOOK_STORIES.map((story, idx) => (
            <article
              key={story.id}
              className={`grid grid-cols-1 ${
                story.aspect === 'wide'
                  ? 'lg:grid-cols-[1.35fr_0.65fr]'
                  : idx % 2 === 1
                  ? 'lg:grid-cols-[0.85fr_1.15fr]'
                  : 'lg:grid-cols-[1.15fr_0.85fr]'
              } gap-8 lg:gap-14 items-center`}
            >
              <div
                className={`overflow-hidden rounded-[24px] bg-[#E8E5DC] border border-[var(--line-soft)] ${
                  story.aspect === 'wide' ? 'aspect-[16/9]' : 'aspect-[3/4] max-h-[620px] w-full'
                } ${idx % 2 === 1 && story.aspect !== 'wide' ? 'lg:order-2' : ''}`}
              >
                <img
                  src={story.image}
                  alt={story.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className={idx % 2 === 1 && story.aspect !== 'wide' ? 'lg:order-1' : ''}>
                <p className="font-mono-label text-[10px] text-[var(--gold)] mb-3">
                  {story.chapter}
                </p>
                <h2 className="font-serif-display text-[36px] sm:text-[46px] leading-[0.98] text-[var(--ink)]">
                  {story.title}
                </h2>
                <p className="mt-3 font-serif-display italic text-[22px] text-[var(--cobalt)]">
                  {story.subtitle}
                </p>
                <p className="mt-5 text-[15px] leading-[1.7] text-[var(--ink-2)] max-w-[44ch]">
                  {story.body}
                </p>

                <button
                  type="button"
                  onClick={() => onOpenProduct(story.productSlug)}
                  className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#E2B85A]/80 hover:border-[#F0CF7A] bg-[var(--panel)] text-[#F3F0E7] px-6 py-3 font-mono-label text-[10px] hover:bg-[var(--panel-2)] transition-colors cursor-pointer"
                >
                  <span>Shop featured drape</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-20 pt-10 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <p className="font-serif-display text-[30px] text-[var(--ink)]">
            Ready to drape one in person?
          </p>
          <button
            type="button"
            onClick={onBrowseShop}
            className="peacock-gold-btn rounded-full px-7 py-3 text-[13px] font-semibold cursor-pointer self-start sm:self-auto"
          >
            Open the full catalogue
          </button>
        </div>
      </div>
    </main>
  );
};
