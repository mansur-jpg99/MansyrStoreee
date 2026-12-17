import { ArrowUp, CheckCircle2, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutView } from './components/CheckoutView.tsx';
import {
  CatalogSection,
  type PriceRangeFilter,
  type SortOption,
} from './components/CatalogSection.tsx';
import { Footer } from './components/Footer.tsx';
import { HelpFaqView, HowToOrderView } from './components/GuideAndHelpViews.tsx';
import { MobileBottomNav } from './components/MobileBottomNav.tsx';
import { Navbar, type ActivePage } from './components/Navbar.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { DEFAULT_SETTINGS, INITIAL_CATEGORIES, INITIAL_PRODUCTS } from './data/initialCatalog.ts';
import type {
  CartItem,
  CategoryItem,
  Product,
  ProductPackage,
  StoreSettings,
  StorefrontResponse,
} from './types/store.ts';

const CART_STORAGE_KEY = 'mansyrstoree_cart_v1';
const THEME_STORAGE_KEY = 'mansyrstoree_theme_v1';

function readStoredTheme(): boolean {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage | 'checkout'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'products'
  );
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Catalog Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceFilter, setPriceFilter] = useState<PriceRangeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  // Toast Notification & Scroll-to-Top
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(readStoredTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDarkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDarkMode]);

  const fetchStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) return;
      const data = (await res.json()) as StorefrontResponse;
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (data.settings) setSettings(data.settings);
    } catch {
      // Keep fallback state if server temporarily unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStorefront();
  }, [fetchStorefront]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleNavigate = (page: ActivePage) => {
    setActivePage(page);
    if (page === 'categories') {
      setSelectedCategory('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (
    product: Product,
    pkg: ProductPackage,
    quantity: number,
    goToCheckoutImmediately = false
  ) => {
    const cartKey = `${product.id}::${pkg.id}`;
    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => item.cartKey === cartKey);
      if (existingIdx !== -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: Math.min(99, updated[existingIdx].quantity + quantity),
          unitPrice: pkg.price,
        };
        return updated;
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          productName: product.name,
          category: product.category,
          iconKey: product.iconKey,
          packageId: pkg.id,
          packageName: pkg.name,
          packageType: pkg.packageType,
          duration: pkg.duration,
          accountInfo: product.accountInfo,
          warranty: product.warranty,
          unitPrice: pkg.price,
          quantity,
        },
      ];
    });

    if (goToCheckoutImmediately) {
      setCartOpen(false);
      setActivePage('checkout');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showToast(`${product.name} (${pkg.name}) berhasil ditambahkan ke keranjang.`);
    }
  };

  const handleUpdateCartQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: Math.max(0, Math.min(99, item.quantity + delta)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#0B0D14] text-[#111111] dark:text-slate-100 transition-colors duration-200">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        cartCount={cartTotalCount}
        onOpenCart={() => setCartOpen(true)}
        adminWhatsapp={settings.adminWhatsapp}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
      />

      <main className="flex-1 animate-fade-up">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="h-8 w-8 animate-spin text-[#1E45FB] dark:text-[#CDF22B]" />
            <p className="mt-3 text-sm font-medium text-neutral-600 dark:text-neutral-400">Memuat katalog MansyrStoree...</p>
          </div>
        ) : (
          <>
            {(activePage === 'products' || activePage === 'categories') && (
              <CatalogSection
                products={products}
                categories={categories}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                priceFilter={priceFilter}
                onPriceFilterChange={setPriceFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onSelectProduct={setSelectedProduct}
                onCopySuccess={(name) => showToast(`Nama produk "${name}" tersalin.`)}
              />
            )}

            {activePage === 'how-to-order' && (
              <HowToOrderView onGoToCatalog={() => handleNavigate('products')} />
            )}

            {activePage === 'help' && <HelpFaqView adminWhatsapp={settings.adminWhatsapp} />}

            {activePage === 'checkout' && (
              <CheckoutView
                items={cart}
                adminWhatsapp={settings.adminWhatsapp}
                onUpdateQuantity={handleUpdateCartQuantity}
                onRemoveItem={handleRemoveCartItem}
                onClearCart={() => setCart([])}
                onBackToCatalog={() => handleNavigate('products')}
              />
            )}

            {activePage === 'admin' && <AdminDashboard onStoreUpdated={fetchStorefront} />}
          </>
        )}
      </main>

      <Footer
        settings={settings}
        productCount={products.length}
        onNavigate={handleNavigate}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onCopySuccess={(name) => showToast(`Nama produk "${name}" tersalin.`)}
      />

      {/* Shopping Cart & WhatsApp Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        adminWhatsapp={settings.adminWhatsapp}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onBrowseCatalog={() => handleNavigate('products')}
        onGoToCheckoutPage={() => setActivePage('checkout')}
      />

      {/* Fixed Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activePage={activePage}
        onNavigate={handleNavigate}
        adminWhatsapp={settings.adminWhatsapp}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#1E45FB] bg-[#CDF22B] px-4 py-3 text-xs font-extrabold text-[#111111] shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-[#1E45FB] shrink-0" />
          <span className="whitespace-nowrap">{toastMessage}</span>
        </div>
      )}

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Kembali ke atas"
          className="fixed bottom-24 lg:bottom-5 right-4 lg:right-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1E45FB] text-white shadow-lg transition-all hover:bg-[#1638D6]"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
