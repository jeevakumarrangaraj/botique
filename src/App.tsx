import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { BagDrawer } from './components/BagDrawer';
import { CheckoutPage } from './components/CheckoutPage';
import { CircularGallerySection } from './components/CircularGallerySection';
import { DroppingCardsStack } from './components/DroppingCardsStack';
import { FeaturedSareesSection } from './components/FeaturedSareesSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LookbookPage } from './components/LookbookPage';
import { OrdersPage } from './components/OrdersPage';
import { PeacockHero } from './components/PeacockHero';
import { ProductDetailPage } from './components/ProductDetailPage';
import { QuickViewModal } from './components/QuickViewModal';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { ShopPage } from './components/ShopPage';
import { SizeGuidePage } from './components/SizeGuidePage';
import { SplashScreen } from './components/SplashScreen';
import { Studio3DPage } from './components/Studio3DPage';
import { WhyPeacockSection } from './components/WhyPeacockSection';
import { WishlistPage } from './components/WishlistPage';
import AuthSectionTwo from './components/ui/auth-section-2';
import { EditorialColumnShowcase } from './components/ui/editorial-column-showcase';
import { SAREE_PRODUCTS } from './data/products';
import {
  AppointmentRequest,
  CartItem,
  FilterState,
  MemberProfile,
  Order,
  RoutePath,
  SareeCategory,
  SareeProduct,
} from './types/store';
import { pulseBagPill } from './utils/fx';
import { calculateCartTotals, formatINR } from './utils/store';

const STORAGE_KEYS = {
  bag: 'yb_bag_v1',
  wishlist: 'yb_wishlist_v1',
  orders: 'yb_orders_v1',
  appointments: 'yb_appointments_v1',
  promo: 'yb_promo_v1',
  member: 'yb_member_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function shouldSkipSplash(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return true;
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => !shouldSkipSplash());
  const [route, setRoute] = useState<RoutePath>('home');
  const [selectedSlug, setSelectedSlug] = useState<string>(
    SAREE_PRODUCTS[0].slug
  );
  const [bagOpen, setBagOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<SareeProduct | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [bagToast, setBagToast] = useState<{
    product: SareeProduct;
    label?: string;
  } | null>(null);

  const [bag, setBag] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.bag, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, [])
  );
  const [appointments, setAppointments] = useState<AppointmentRequest[]>(() =>
    readStorage<AppointmentRequest[]>(STORAGE_KEYS.appointments, [])
  );
  const [promoCode, setPromoCode] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.promo, '')
  );
  const [member, setMember] = useState<MemberProfile | null>(() =>
    readStorage<MemberProfile | null>(STORAGE_KEYS.member, null)
  );

  const [filters, setFilters] = useState<FilterState>({
    category: 'All',
    occasion: 'All',
    color: 'All',
    search: '',
    sort: 'featured',
  });

  // Persist store state
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bag, JSON.stringify(bag));
    } catch {
      // ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.wishlist,
        JSON.stringify(wishlist)
      );
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.appointments,
        JSON.stringify(appointments)
      );
    } catch {
      // ignore
    }
  }, [appointments]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.promo, JSON.stringify(promoCode));
    } catch {
      // ignore
    }
  }, [promoCode]);

  useEffect(() => {
    try {
      if (member) {
        window.localStorage.setItem(STORAGE_KEYS.member, JSON.stringify(member));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.member);
      }
    } catch {
      // ignore
    }
  }, [member]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  const bagTotals = useMemo(
    () => calculateCartTotals(bag, promoCode),
    [bag, promoCode]
  );

  const navigate = useCallback((nextRoute: RoutePath, hash?: string) => {
    setRoute(nextRoute);
    if (hash) {
      window.setTimeout(() => {
        const target = document.getElementById(hash);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenProduct = useCallback((slug: string) => {
    setSelectedSlug(slug);
    setRoute('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const product = SAREE_PRODUCTS.find((p) => p.id === productId);
        if (exists) {
          if (product) showToast(`Removed ${product.name} from saved list`);
          return prev.filter((id) => id !== productId);
        }
        if (product) showToast(`Saved ${product.name} to wishlist`);
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const showBagToast = useCallback((product: SareeProduct, label?: string) => {
    setBagToast({ product, label });
    window.setTimeout(() => {
      setBagToast((prev) => (prev?.product.id === product.id ? null : prev));
    }, 3600);
  }, []);

  const handleAddItem = useCallback(
    (newItem: CartItem, openDrawer = true) => {
      setBag((prev) => {
        const idx = prev.findIndex((i) => i.key === newItem.key);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + newItem.quantity,
          };
          return updated;
        }
        return [...prev, newItem];
      });
      const product = SAREE_PRODUCTS.find((p) => p.id === newItem.productId);
      if (product) {
        showBagToast(product, newItem.variantLabel);
      }
      if (openDrawer) {
        pulseBagPill();
        window.setTimeout(() => setBagOpen(true), 240);
      }
    },
    [showBagToast]
  );

  const handleQuickAdd = useCallback(
    (product: SareeProduct, sizeLabel?: string) => {
      const variant = product.variants[0];
      const variantLabel = sizeLabel
        ? `${variant.label} · Size ${sizeLabel}`
        : variant.label;
      handleAddItem(
        {
          key: `${product.id}__${variant.id}__${sizeLabel || 'std'}__Unstitched (Included)__false`,
          productId: product.id,
          variantId: variant.id,
          variantLabel,
          blouseOption: 'Unstitched (Included)',
          fallAndPico: false,
          quantity: 1,
          unitPrice: product.price,
        },
        false
      );
    },
    [handleAddItem]
  );

  const handleUpdateQty = useCallback((key: string, nextQty: number) => {
    if (nextQty <= 0) {
      setBag((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setBag((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i))
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setBag((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const handleOrderPlaced = useCallback(
    (order: Order) => {
      setOrders((prev) => [order, ...prev]);
      setBag([]);
      setPromoCode('');
      showToast(`Order #${order.id} confirmed`);
    },
    [showToast]
  );

  const handleBookAppointment = useCallback(
    (req: AppointmentRequest) => {
      setAppointments((prev) => [req, ...prev]);
      showToast(`Appointment requested for ${req.preferredDate}`);
    },
    [showToast]
  );

  const handleSelectCraftCategory = useCallback((category: SareeCategory) => {
    setFilters((prev) => ({ ...prev, category, search: '' }));
    setRoute('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentProduct =
    SAREE_PRODUCTS.find((p) => p.slug === selectedSlug) || SAREE_PRODUCTS[0];
  const relatedProducts = SAREE_PRODUCTS.filter(
    (p) => p.id !== currentProduct.id
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--ink)]">
      {/* Slim fixed scroll progress rail across all pages */}
      <ScrollProgressRail />

      {/* Full-motion fast 3D signature splash screen (3.6s total) */}
      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      )}

      {/* Non-hero pages display the persistent sticky header */}
      {route !== 'home' && (
        <Header
          currentRoute={route}
          onNavigate={navigate}
          bagCount={bagTotals.itemCount}
          wishlistCount={wishlist.length}
          onOpenBag={() => setBagOpen(true)}
          memberName={member?.firstName}
        />
      )}

      {/* Active View */}
      <div className="flex-1">
        {route === 'home' && (
          <>
            <PeacockHero
              active={!showSplash}
              onNavigate={navigate}
              bagCount={bagTotals.itemCount}
              wishlistCount={wishlist.length}
              onOpenBag={() => setBagOpen(true)}
              memberName={member?.firstName}
            />
            <FeaturedSareesSection
              products={SAREE_PRODUCTS}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onOpenProduct={handleOpenProduct}
              onQuickAdd={handleQuickAdd}
              onQuickView={setQuickViewProduct}
              onViewAll={() => navigate('shop')}
            />
            <EditorialColumnShowcase
              onExploreCategory={handleSelectCraftCategory}
            />
            <CircularGallerySection
              products={SAREE_PRODUCTS}
              onOpenProduct={handleOpenProduct}
            />
            <DroppingCardsStack onSelectCategory={handleSelectCraftCategory} />
            <WhyPeacockSection onNavigate={navigate} />
          </>
        )}

        {route === 'shop' && (
          <ShopPage
            products={SAREE_PRODUCTS}
            filters={filters}
            onChangeFilters={setFilters}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={handleOpenProduct}
            onQuickAdd={handleQuickAdd}
            onQuickView={setQuickViewProduct}
          />
        )}

        {route === 'product' && (
          <ProductDetailPage
            product={currentProduct}
            relatedProducts={relatedProducts}
            isWishlisted={wishlist.includes(currentProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddItem}
            onOpenProduct={handleOpenProduct}
            onBackToShop={() => navigate('shop')}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route === 'lookbook' && (
          <LookbookPage
            onOpenProduct={handleOpenProduct}
            onBrowseShop={() => navigate('shop')}
          />
        )}

        {route === 'studio' && (
          <Studio3DPage onShopCategory={handleSelectCraftCategory} />
        )}

        {route === 'size-guide' && (
          <SizeGuidePage onBrowseShop={() => navigate('shop')} />
        )}

        {route === 'about' && (
          <AboutPage
            onBookAppointment={handleBookAppointment}
            appointments={appointments}
          />
        )}

        {route === 'wishlist' && (
          <WishlistPage
            products={SAREE_PRODUCTS}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onOpenProduct={handleOpenProduct}
            onQuickAdd={handleQuickAdd}
            onBrowseShop={() => navigate('shop')}
          />
        )}

        {route === 'checkout' && (
          <CheckoutPage
            items={bag}
            products={SAREE_PRODUCTS}
            promoCode={promoCode}
            orderCount={orders.length}
            onOrderPlaced={handleOrderPlaced}
            onBackToShop={() => navigate('shop')}
            onViewOrders={() => navigate('orders')}
          />
        )}

        {route === 'orders' && (
          <OrdersPage
            orders={orders}
            onBrowseShop={() => navigate('shop')}
          />
        )}

        {route === 'account' && (
          <AuthSectionTwo
            member={member}
            onAuthenticate={(profile) => {
              setMember(profile);
              showToast(`Welcome to Yashika Atelier, ${profile.firstName}`);
            }}
            onSignOut={() => {
              setMember(null);
              showToast('Signed out of atelier account');
            }}
            onBrowseShop={() => navigate('shop')}
          />
        )}
      </div>

      {/* Footer on all views */}
      <Footer
        onNavigate={navigate}
        onReplaySplash={() => {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          setShowSplash(true);
        }}
      />

      {/* Slide-over Shopping Bag Drawer */}
      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bag}
        products={SAREE_PRODUCTS}
        promoCode={promoCode}
        onChangePromoCode={setPromoCode}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setBagOpen(false);
          navigate('checkout');
        }}
        onBrowseShop={() => navigate('shop')}
      />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={handleQuickAdd}
        onOpenProduct={handleOpenProduct}
      />

      {/* Rich Interactive Added-to-Bag Toast Card */}
      {bagToast && !bagOpen && (
        <div
          role="status"
          aria-live="polite"
          className="toast-card-enter fixed bottom-5 right-5 z-[65] flex items-center gap-3.5 rounded-2xl bg-[var(--panel)] text-[#F3F0E7] border border-[#E2B85A]/45 pl-2.5 pr-3.5 py-2.5 shadow-[0_18px_46px_rgba(16,32,31,0.34)] max-w-[390px]"
        >
          <img
            src={bagToast.product.image}
            alt={bagToast.product.name}
            className="w-11 h-14 rounded-lg object-cover border border-white/15 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="font-mono-label text-[8.5px] text-[#E2B85A]">
              Added to bag
            </p>
            <p className="font-serif-display text-[17px] leading-tight truncate">
              {bagToast.product.name}
            </p>
            <p className="text-[11px] text-[#F3F0E7]/75 truncate tabular-nums">
              {bagToast.label && bagToast.label.includes('Size ')
                ? `Size ${bagToast.label.split('Size ')[1]} · `
                : ''}
              {formatINR(bagToast.product.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setBagToast(null);
              setBagOpen(true);
            }}
            className="rounded-full border border-[#F0CF7A]/90 bg-[#E2B85A] hover:bg-[#B8862A] text-[#10201F] hover:text-[#F3F0E7] px-3 py-1.5 font-mono-label text-[9px] font-semibold cursor-pointer transition-colors shrink-0 whitespace-nowrap"
          >
            View bag
          </button>
        </div>
      )}

      {/* Subtle Toast Confirmation */}
      {toast && !bagToast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-card-enter fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-[var(--panel)] text-[#F3F0E7] border border-[#E2B85A]/30 px-5 py-2.5 text-[12.5px] shadow-xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
