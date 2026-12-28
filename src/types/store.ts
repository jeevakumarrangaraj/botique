export type SareeCategory =
  | 'All'
  | 'Kanjeevaram'
  | 'Banarasi'
  | 'Chanderi'
  | 'Organza'
  | 'Bridal'
  | 'Gowns'
  | 'Frocks'
  | 'Modern'
  | 'Studio';

export type RoutePath =
  | 'home'
  | 'shop'
  | 'product'
  | 'lookbook'
  | 'studio'
  | 'size-guide'
  | 'about'
  | 'account'
  | 'wishlist'
  | 'checkout'
  | 'orders';

export interface MemberProfile {
  firstName: string;
  lastName: string;
  email: string;
  marketingOptOut: boolean;
  joinedAt: string;
}

export interface SareeVariant {
  id: string;
  label: string;
  swatchHex: string;
  borderNote: string;
}

export interface SareeProduct {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: Exclude<SareeCategory, 'All'>;
  subtitle: string;
  origin: string;
  weaveTimeDays: number;
  price: number;
  compareAtPrice?: number;
  colorName: string;
  colorHex: string;
  occasion: 'Wedding' | 'Festive' | 'Daytime' | 'Evening';
  fabric: string;
  lengthMeters: number;
  blouseIncluded: boolean;
  image: string;
  imagePosition?: string;
  imageFilter?: string;
  featured: boolean;
  tag?: string;
  stock: number;
  description: string;
  craftNotes: string[];
  careInstructions: string[];
  variants: SareeVariant[];
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  variantLabel: string;
  blouseOption: 'Unstitched (Included)' | 'Custom Tailored (+₹1,800)';
  fallAndPico: boolean;
  quantity: number;
  unitPrice: number;
}

export interface ShippingInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentMethod = 'UPI' | 'Card' | 'COD';

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  variantLabel: string;
  blouseOption: string;
  fallAndPico: boolean;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  createdAt: string;
  status: 'Confirmed' | 'Quality Check' | 'Dispatched' | 'Delivered';
  items: OrderItem[];
  shipping: ShippingInfo;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  subtotal: number;
  tailoringTotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  estimatedDelivery: string;
}

export interface AppointmentRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  consultationType: 'Flagship Atelier' | 'Video Styling';
  notes: string;
  createdAt: string;
}

export interface FilterState {
  category: SareeCategory;
  occasion: 'All' | SareeProduct['occasion'];
  color: string;
  search: string;
  sort: 'featured' | 'price-asc' | 'price-desc' | 'weave-desc';
}
