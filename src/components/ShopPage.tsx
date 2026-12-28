import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FilterState, SareeCategory, SareeProduct } from '../types/store';
import { filterAndSortProducts } from '../utils/store';
import { SareeCard } from './SareeCard';

interface ShopPageProps {
  products: SareeProduct[];
  filters: FilterState;
  onChangeFilters: (next: FilterState) => void;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (slug: string) => void;
  onQuickAdd: (product: SareeProduct) => void;
  onQuickView: (product: SareeProduct) => void;
}

const CATEGORIES: SareeCategory[] = [
  'All',
  'Kanjeevaram',
  'Banarasi',
  'Chanderi',
  'Organza',
  'Bridal',
  'Gowns',
  'Frocks',
  'Modern',
  'Studio',
];

const OCCASIONS: ('All' | SareeProduct['occasion'])[] = [
  'All',
  'Wedding',
  'Festive',
  'Daytime',
  'Evening',
];

const COLORS = ['All', 'Cobalt', 'Emerald', 'Ivory Sage', 'Bronze', 'Vermilion'];

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  filters,
  onChangeFilters,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onQuickView,
}) => {
  const results = filterAndSortProducts(products, filters);
  const hasActiveFilters =
    filters.category !== 'All' ||
    filters.occasion !== 'All' ||
    filters.color !== 'All' ||
    filters.search.trim() !== '';

  const resetFilters = () =>
    onChangeFilters({
      category: 'All',
      occasion: 'All',
      color: 'All',
      search: '',
      sort: 'featured',
    });

  return (
    <main className="min-h-[80vh] bg-[var(--paper)] py-12 sm:py-16 px-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Page Header */}
        <div className="pb-10 border-b border-[var(--line)]">
          <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
            <span className="text-[var(--gold)]">Archive</span> · Sarees, Gowns, Frocks &amp; Couture Studio
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h1
              className="font-serif-display font-normal text-[var(--ink)] leading-[0.95]"
              style={{ fontSize: 'clamp(40px, 5vw, 68px)' }}
            >
              The Yashika Catalogue
            </h1>
            <p className="text-[14.5px] leading-[1.6] text-[var(--ink-2)] max-w-[40ch]">
              Handloom Kanjeevaram &amp; Banarasi sarees alongside evening gowns,
              Anarkali frocks, modern cape dresses, and bridal studio couture.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="py-7 flex flex-col gap-5 border-b border-[var(--line-soft)]">
          {/* Category Segmented Tabs + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
              role="tablist"
              aria-label="Filter sarees by weave"
            >
              {CATEGORIES.map((category) => {
                const active = filters.category === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeFilters({ ...filters, category })}
                    className={`px-4 py-2 rounded-full border font-mono-label text-[10px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--panel)] border-[#E2B85A]/80 text-[#F3F0E7]'
                        : 'bg-white/60 text-[var(--ink-2)] border-[#C9A043]/75 hover:border-[#E2B85A] hover:bg-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-[290px]">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--ink-3)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filters.search}
                onChange={(e) =>
                  onChangeFilters({ ...filters, search: e.target.value })
                }
                placeholder="Search weave, colour, origin..."
                aria-label="Search sarees"
                className="w-full rounded-full bg-white/75 border border-[var(--line)] pl-10 pr-4 py-2.5 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none focus:border-[var(--cobalt)]"
              />
            </div>
          </div>

          {/* Secondary Selects Row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono-label text-[9.5px] text-[var(--ink-3)]">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Refine
              </span>

              <label className="sr-only" htmlFor="occasion-filter">
                Occasion
              </label>
              <select
                id="occasion-filter"
                value={filters.occasion}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    occasion: e.target.value as FilterState['occasion'],
                  })
                }
                className="rounded-full bg-white/75 border border-[var(--line)] px-3.5 py-1.5 text-[12px] text-[var(--ink)] cursor-pointer focus:outline-none focus:border-[var(--cobalt)]"
              >
                {OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ === 'All' ? 'All occasions' : occ}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="color-filter">
                Colour
              </label>
              <select
                id="color-filter"
                value={filters.color}
                onChange={(e) =>
                  onChangeFilters({ ...filters, color: e.target.value })
                }
                className="rounded-full bg-white/75 border border-[var(--line)] px-3.5 py-1.5 text-[12px] text-[var(--ink)] cursor-pointer focus:outline-none focus:border-[var(--cobalt)]"
              >
                {COLORS.map((col) => (
                  <option key={col} value={col}>
                    {col === 'All' ? 'All colours' : col}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 font-mono-label text-[9.5px] text-[var(--cobalt)] hover:underline cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  Clear filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono-label text-[9.5px] text-[var(--ink-3)] tabular-nums">
                {results.length} {results.length === 1 ? 'piece' : 'pieces'}
              </span>
              <label className="sr-only" htmlFor="sort-sarees">
                Sort collection
              </label>
              <select
                id="sort-sarees"
                value={filters.sort}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    sort: e.target.value as FilterState['sort'],
                  })
                }
                className="rounded-full bg-white/75 border border-[var(--line)] px-3.5 py-1.5 text-[12px] text-[var(--ink)] cursor-pointer focus:outline-none focus:border-[var(--cobalt)]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="weave-desc">Longest Craft Time</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        {results.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
            {results.map((product) => (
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
        ) : (
          <div className="mt-16 rounded-[24px] border border-[var(--line)] bg-white/45 p-12 text-center">
            <h2 className="font-serif-display text-[32px] text-[var(--ink)]">
              No pieces match your current filters
            </h2>
            <p className="mt-2 text-[14px] text-[var(--ink-2)]">
              Try clearing your search or choosing another category.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-full border border-[#E2B85A]/80 hover:border-[#F0CF7A] bg-[var(--panel)] text-[#F3F0E7] px-6 py-2.5 font-mono-label text-[10px] cursor-pointer hover:bg-[var(--panel-2)] transition-colors"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
};
