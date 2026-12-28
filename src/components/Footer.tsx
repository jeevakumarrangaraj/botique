import React, { useState } from 'react';
import { RoutePath } from '../types/store';

interface FooterProps {
  onNavigate: (route: RoutePath, hash?: string) => void;
  onReplaySplash?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onReplaySplash }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[var(--panel)] text-[#F3F0E7] pt-12 sm:pt-16 pb-8 sm:pb-10 px-4 sm:px-8 lg:px-12 border-t border-white/10">
      <div className="mx-auto max-w-[1280px]">
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.7fr_0.7fr_1.1fr] gap-8 md:gap-10 pb-10 sm:pb-14 border-b border-white/10">
          <div>
            <img
              src="/assets/aistudio/yashika_boutique_no_background_eb08659a.webp"
              alt="Yashika Boutique"
              className="h-16 sm:h-20 w-auto drop-shadow-[0_10px_22px_rgba(226,184,90,0.28)]"
              draggable={false}
            />
            <p className="mt-3.5 sm:mt-4 text-[13.5px] leading-[1.65] text-[#F3F0E7]/65 max-w-[32ch]">
              Heirloom Indian sarees, couture gowns, Anarkali frocks, modern
              fusion dresses, and bridal studio pieces crafted for Delhi NCR.
            </p>
            <p className="mt-3.5 sm:mt-4 font-mono-label text-[9.5px] text-[#E2B85A]/80">
              Code PEACOCK10 for 10% off your first order
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 md:contents">
          <div>
            <p className="font-mono-label text-[9.5px] text-[#F3F0E7]/50 mb-4">
              Boutique
            </p>
            <ul className="space-y-2.5 text-[13.5px] text-[#F3F0E7]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  Shop all collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  3D couture studio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('lookbook')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  Seasonal lookbook
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'circular-gallery')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  3D circular gallery
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono-label text-[9.5px] text-[#F3F0E7]/50 mb-4">
              Client Care
            </p>
            <ul className="space-y-2.5 text-[13.5px] text-[#F3F0E7]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('size-guide')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  Size &amp; fit calculator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  Atelier account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  Book a viewing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  Track an order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('wishlist')}
                  className="hover:text-[#E2B85A] cursor-pointer"
                >
                  Saved wishlist
                </button>
              </li>
              {onReplaySplash && (
                <li>
                  <button
                    type="button"
                    onClick={onReplaySplash}
                    className="hover:text-[#E2B85A] cursor-pointer"
                  >
                    Launch 3D signature
                  </button>
                </li>
              )}
            </ul>
          </div>
          </div>

          <div>
            <p className="font-mono-label text-[9.5px] text-[#F3F0E7]/50 mb-4">
              Seasonal Dispatch
            </p>
            <p className="text-[13px] text-[#F3F0E7]/70 mb-4">
              Receive quiet notes when new loom editions arrive.
            </p>
            {subscribed ? (
              <p className="text-[13px] text-[#E2B85A]">
                Thank you — you’re on the guest list for our next loom release.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  required
                  className="flex-1 min-w-0 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-[12.5px] text-[#F3F0E7] placeholder:text-white/45 focus:outline-none focus:border-[#E2B85A]"
                />
                <button
                  type="submit"
                  className="peacock-gold-btn rounded-full px-5 py-2 font-mono-label text-[9.5px] font-semibold cursor-pointer shrink-0"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 font-mono-label text-[9.5px] text-[#F3F0E7]/45">
          <span>© 2026 Yashika Boutique · All rights reserved</span>
          <span>Mehrauli, New Delhi · 28.61° N</span>
        </div>
      </div>
    </footer>
  );
};
