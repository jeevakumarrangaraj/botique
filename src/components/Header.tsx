import React, { useState } from 'react';
import { Heart, Menu, ShoppingBag, User, X } from 'lucide-react';
import { RoutePath } from '../types/store';

interface HeaderProps {
  currentRoute: RoutePath;
  onNavigate: (route: RoutePath, hash?: string) => void;
  bagCount: number;
  wishlistCount: number;
  onOpenBag: () => void;
  memberName?: string;
  isHeroOverlay?: boolean;
  heroRevealed?: boolean;
}

const NAV_ITEMS: { label: string; route: RoutePath; hash?: string }[] = [
  { label: 'Shop', route: 'shop' },
  { label: '3D Studio', route: 'studio' },
  { label: 'Lookbook', route: 'lookbook' },
  { label: 'Size Guide', route: 'size-guide' },
  { label: 'About', route: 'about' },
  { label: 'Orders', route: 'orders' },
];

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  bagCount,
  wishlistCount,
  onOpenBag,
  memberName,
  isHeroOverlay = false,
  heroRevealed = true,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (route: RoutePath, hash?: string) => {
    setMobileOpen(false);
    onNavigate(route, hash);
  };

  return (
    <>
      <header
        className={`w-full z-40 transition-colors duration-300 ${
          isHeroOverlay
            ? `absolute top-0 left-0 right-0 rv ${heroRevealed ? 'is-in' : ''}`
            : 'sticky top-0 bg-[#F3F0E7]/95 backdrop-blur-md border-b border-[var(--line)]'
        }`}
        style={isHeroOverlay ? ({ '--d': 0 } as React.CSSProperties) : undefined}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-4 lg:gap-6 px-3.5 sm:px-6 lg:px-10 h-[64px] sm:h-[72px]">
          {/* Zone 1: Official Transparent Yashika Boutique Peacock Emblem */}
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="flex items-center cursor-pointer group shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--cobalt)] rounded-lg"
            aria-label="Yashika Boutique Home"
          >
            <img
              src="/assets/aistudio/yashika_boutique_no_background_eb08659a.webp"
              alt="Yashika Boutique"
              className="h-11 sm:h-14 w-auto transition-transform duration-300 group-hover:scale-105"
              draggable={false}
            />
          </button>

          {/* Zone 2: Concise single-line nav links (hidden <=900px) */}
          <nav
            className={`hidden min-[901px]:flex items-center gap-4 lg:gap-6 rounded-full border-[1.5px] border-[#C99A2E] px-5 lg:px-6 py-2 transition-colors shadow-[inset_0_1px_0_rgba(255,250,224,0.85),0_6px_22px_rgba(184,134,42,0.18)] ${
              isHeroOverlay
                ? 'bg-[linear-gradient(180deg,rgba(252,247,230,0.92),rgba(238,226,189,0.88))]'
                : 'bg-[linear-gradient(180deg,rgba(253,249,237,0.95),rgba(241,231,198,0.88))]'
            }`}
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentRoute === item.route && !item.hash;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLink(item.route, item.hash)}
                  className={`font-mono-label text-[10px] py-0.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors border-b ${
                    isActive
                      ? 'text-[#6E4D11] border-[#B8862A] font-semibold'
                      : 'text-[#10201F]/90 border-transparent hover:text-[#8C6419] hover:border-[#C99A2E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Account + Wishlist + Dark Bag Pill CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleLink('account')}
              className={`hidden min-[901px]:inline-flex items-center gap-1.5 font-mono-label text-[10px] rounded-full border-[1.5px] border-[#C99A2E] hover:border-[#E8C35F] px-3.5 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-all shadow-[inset_0_1px_0_rgba(255,250,224,0.85),0_4px_14px_rgba(184,134,42,0.16)] bg-[linear-gradient(180deg,rgba(252,247,230,0.94),rgba(238,225,186,0.9))] hover:bg-[linear-gradient(180deg,#FAF0CE,#EED898)] ${
                currentRoute === 'account'
                  ? 'text-[#6E4D11] font-semibold'
                  : 'text-[#10201F] hover:text-[#6E4D11]'
              }`}
              aria-label={memberName ? `Atelier account (${memberName})` : 'Atelier account'}
            >
              <User className="w-3.5 h-3.5 text-[#9A6F18]" strokeWidth={1.8} />
              <span>{memberName || 'Account'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleLink('wishlist')}
              className="hidden min-[901px]:inline-flex items-center gap-1.5 font-mono-label text-[10px] text-[#10201F] hover:text-[#6E4D11] rounded-full border-[1.5px] border-[#C99A2E] hover:border-[#E8C35F] px-3.5 py-2 cursor-pointer whitespace-nowrap shrink-0 transition-all shadow-[inset_0_1px_0_rgba(255,250,224,0.85),0_4px_14px_rgba(184,134,42,0.16)] bg-[linear-gradient(180deg,rgba(252,247,230,0.94),rgba(238,225,186,0.9))] hover:bg-[linear-gradient(180deg,#FAF0CE,#EED898)]"
              aria-label={`Saved wishlist (${wishlistCount} items)`}
            >
              <Heart className="w-3.5 h-3.5 text-[#9A6F18]" strokeWidth={1.8} />
              <span>Saved{wishlistCount > 0 ? ` (${wishlistCount})` : ''}</span>
            </button>

            <button
              type="button"
              onClick={onOpenBag}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[linear-gradient(135deg,#0F1D1C_0%,#1B2F2B_100%)] text-[#F6DF8F] hover:from-[#1B2F2B] hover:to-[#243B35] border-[1.5px] border-[#E8C35F] hover:border-[#FAF0B8] px-3 sm:px-5 py-2 sm:py-2.5 font-mono-label text-[9.5px] sm:text-[10px] font-medium cursor-pointer whitespace-nowrap shrink-0 transition-all shadow-[inset_0_1px_0_rgba(246,223,143,0.34),0_6px_20px_rgba(184,134,42,0.34)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
              aria-label={`Open shopping bag (${bagCount} items)`}
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0 text-[#F6DF8F]" strokeWidth={1.8} />
              <span>Bag ({bagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="min-[901px]:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border-[1.5px] border-[#C99A2E] hover:border-[#E8C35F] text-[#8C6419] bg-[linear-gradient(180deg,rgba(252,247,230,0.94),rgba(238,225,186,0.9))] cursor-pointer shrink-0 transition-colors shadow-[0_4px_12px_rgba(184,134,42,0.2)]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 min-[901px]:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="absolute inset-0 bg-[#10201F]/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-[82vw] max-w-[320px] bg-[var(--paper)] border-l border-[var(--line)] p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[var(--line)]">
                <img
                  src="/assets/aistudio/yashika_boutique_no_background_eb08659a.webp"
                  alt="Yashika Boutique"
                  className="h-12 w-auto"
                  draggable={false}
                />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-9 h-9 rounded-full border-[1.5px] border-[#C99A2E] hover:border-[#E8C35F] bg-[#FAF4E3] flex items-center justify-center text-[#8C6419] cursor-pointer transition-colors"
                  aria-label="Close navigation menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col py-6 gap-2">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleLink(item.route, item.hash)}
                    className="text-left font-serif-display text-[32px] leading-tight text-[var(--ink)] hover:text-[var(--cobalt)] py-1.5 border-b border-[var(--line-soft)] cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleLink('account')}
                  className="text-left font-serif-display text-[32px] leading-tight text-[var(--ink)] hover:text-[var(--cobalt)] py-1.5 border-b border-[var(--line-soft)] cursor-pointer"
                >
                  {memberName ? `Hi, ${memberName}` : 'Account'}
                </button>
                <button
                  type="button"
                  onClick={() => handleLink('wishlist')}
                  className="text-left font-serif-display text-[32px] leading-tight text-[var(--ink)] hover:text-[var(--cobalt)] py-1.5 cursor-pointer"
                >
                  Saved ({wishlistCount})
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--line)]">
              <p className="font-mono-label text-[10px] text-[var(--ink-3)]">
                Delhi NCR Flagship · 28.61° N
              </p>
              <p className="text-[13px] text-[var(--ink-2)] mt-1">
                Mehrauli Heritage Enclave, New Delhi
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
