import {
  CUSTOM_BLOUSE_FEE,
  FALL_PICO_FEE,
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
  STANDARD_SHIPPING_FEE,
} from '../data/products';
import {
  CartItem,
  FilterState,
  Order,
  PaymentMethod,
  SareeProduct,
  ShippingInfo,
} from '../types/store';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return '₹' + safe.toLocaleString('en-IN');
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  tailoringTotal: number;
  discount: number;
  discountLabel: string | null;
  shippingFee: number;
  freeShippingRemaining: number;
  total: number;
  appliedPromo: string | null;
}

export function calculateCartTotals(
  items: CartItem[],
  promoCodeInput?: string
): CartTotals {
  let itemCount = 0;
  let subtotal = 0;
  let tailoringTotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (qty === 0) continue;
    itemCount += qty;
    subtotal += item.unitPrice * qty;
    const perItemTailoring =
      (item.fallAndPico ? FALL_PICO_FEE : 0) +
      (item.blouseOption === 'Custom Tailored (+₹1,800)' ? CUSTOM_BLOUSE_FEE : 0);
    tailoringTotal += perItemTailoring * qty;
  }

  const normalizedPromo = (promoCodeInput || '').trim().toUpperCase();
  const promo = normalizedPromo ? PROMO_CODES[normalizedPromo] : undefined;
  const discount = promo ? Math.round((subtotal * promo.percent) / 100) : 0;

  const discountedBase = Math.max(0, subtotal - discount);
  const shippingFee =
    itemCount === 0 || discountedBase >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const freeShippingRemaining =
    itemCount === 0
      ? FREE_SHIPPING_THRESHOLD
      : Math.max(0, FREE_SHIPPING_THRESHOLD - discountedBase);

  return {
    itemCount,
    subtotal,
    tailoringTotal,
    discount,
    discountLabel: promo ? promo.label : null,
    shippingFee,
    freeShippingRemaining,
    total: discountedBase + tailoringTotal + shippingFee,
    appliedPromo: promo ? normalizedPromo : null,
  };
}

export function filterAndSortProducts(
  products: SareeProduct[],
  filters: FilterState
): SareeProduct[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== 'All' && product.category !== filters.category) {
      return false;
    }
    if (filters.occasion !== 'All' && product.occasion !== filters.occasion) {
      return false;
    }
    if (filters.color !== 'All' && product.colorName !== filters.color) {
      return false;
    }
    if (query) {
      const haystack = `${product.name} ${product.category} ${product.origin} ${product.colorName} ${product.fabric} ${product.subtitle}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'weave-desc':
      sorted.sort((a, b) => b.weaveTimeDays - a.weaveTimeDays);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
      break;
  }
  return sorted;
}

export interface ShippingValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ShippingInfo, string>>;
}

export function validateShippingForm(info: ShippingInfo): ShippingValidationResult {
  const errors: Partial<Record<keyof ShippingInfo, string>> = {};

  if (!info.fullName.trim() || info.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  const digits = info.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }
  if (!info.address.trim() || info.address.trim().length < 8) {
    errors.address = 'Enter your full street address and landmark.';
  }
  if (!info.city.trim()) {
    errors.city = 'Enter your city.';
  }
  if (!info.state.trim()) {
    errors.state = 'Enter your state.';
  }
  if (!/^\d{6}$/.test(info.pincode.trim())) {
    errors.pincode = 'Enter a valid 6-digit pincode.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function estimateDeliveryWindow(pincode: string): {
  valid: boolean;
  message: string;
  daysRange: string;
} {
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) {
    return {
      valid: false,
      message: 'Please enter a valid 6-digit Indian pincode.',
      daysRange: '',
    };
  }
  // Metro prefixes: Delhi NCR (11, 12, 20), Mumbai (40), Bengaluru (56), Chennai (60), Hyderabad (50), Kolkata (70)
  const metroPrefixes = ['11', '12', '20', '40', '56', '60', '50', '70'];
  const prefix = clean.slice(0, 2);
  if (prefix === '11' || prefix === '12' || prefix === '20') {
    return {
      valid: true,
      message: 'Express courier dispatch from our Delhi NCR atelier in 2–3 business days.',
      daysRange: '2–3 business days',
    };
  }
  if (metroPrefixes.includes(prefix)) {
    return {
      valid: true,
      message: 'Insured air shipping available — arrives in 3–5 business days.',
      daysRange: '3–5 business days',
    };
  }
  return {
    valid: true,
    message: 'Insured pan-India delivery available — arrives in 5–7 business days.',
    daysRange: '5–7 business days',
  };
}

export function buildOrder(
  items: CartItem[],
  products: SareeProduct[],
  shipping: ShippingInfo,
  paymentMethod: PaymentMethod,
  promoCode: string | undefined,
  sequenceNumber: number
): Order {
  const totals = calculateCartTotals(items, promoCode);
  const estimate = estimateDeliveryWindow(shipping.pincode);
  const orderId = `YB-${1040 + sequenceNumber}`;

  const orderItems = items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return {
      productId: item.productId,
      name: product?.name || 'Heirloom Silk Saree',
      image: product?.image || '',
      variantLabel: item.variantLabel,
      blouseOption: item.blouseOption,
      fallAndPico: item.fallAndPico,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    };
  });

  return {
    id: orderId,
    createdAt: new Date().toISOString(),
    status: 'Confirmed',
    items: orderItems,
    shipping,
    paymentMethod,
    promoCode: totals.appliedPromo || undefined,
    subtotal: totals.subtotal,
    tailoringTotal: totals.tailoringTotal,
    discount: totals.discount,
    shippingFee: totals.shippingFee,
    total: totals.total,
    estimatedDelivery: estimate.daysRange || '4–6 business days',
  };
}
