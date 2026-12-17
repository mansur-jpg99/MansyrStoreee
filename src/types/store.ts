export type ProductBadge = 'BEST SELLER' | 'POPULAR' | null;
export type ProductStatus = 'available' | 'out_of_stock';

export interface ProductPackage {
  id: string;
  name: string;
  packageType: string;
  duration: string;
  price: number;
  note?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  iconKey: string;
  description: string;
  accountInfo: string;
  warranty: string;
  specialNotes: string;
  badge: ProductBadge;
  status: ProductStatus;
  packages: ProductPackage[];
  createdAt: number;
}

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  adminWhatsapp: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  packageId: string;
  packageName: string;
  duration: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export type OrderStatus = 'Menunggu Konfirmasi' | 'Diproses' | 'Selesai' | 'Dibatalkan';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerWhatsapp: string;
  paymentMethod?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  productName: string;
  category: string;
  iconKey: string;
  packageId: string;
  packageName: string;
  packageType: string;
  duration: string;
  accountInfo: string;
  warranty: string;
  unitPrice: number;
  quantity: number;
}

export interface StorefrontResponse {
  products: Product[];
  categories: CategoryItem[];
  settings: StoreSettings;
}

export interface AdminAuthStatus {
  authenticated: boolean;
  setupRequired: boolean;
  envConfigured: boolean;
}
