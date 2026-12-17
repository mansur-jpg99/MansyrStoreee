import {
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Loader2,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  ReceiptText,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type {
  AdminAuthStatus,
  CategoryItem,
  OrderRecord,
  OrderStatus,
  Product,
  ProductBadge,
  ProductPackage,
  ProductStatus,
  StoreSettings,
} from '../types/store.ts';
import { formatIDR, getMinPrice } from '../utils/format.ts';
import { BRAND_LOGO_OPTIONS, ProductIcon } from './ProductIcon.tsx';

interface AdminDashboardProps {
  onStoreUpdated: () => Promise<void>;
}

type AdminTab = 'orders' | 'products' | 'categories' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Konfirmasi',
  'Diproses',
  'Selesai',
  'Dibatalkan',
];

interface ProductFormState {
  id?: string;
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
}

export function AdminDashboard({ onStoreUpdated }: AdminDashboardProps) {
  // Keep admin token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [dataLoading, setDataLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    storeName: 'MansyrStoree',
    tagline: 'Premium Account & Digital Service',
    adminWhatsapp: '',
  });
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Product Form Modal
  const [editingProduct, setEditingProduct] = useState<ProductFormState | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Settings Form State
  const [waInput, setWaInput] = useState('');
  const [taglineInput, setTaglineInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const checkAuthStatus = useCallback(async (currentToken: string | null) => {
    setAuthLoading(true);
    try {
      const headers: HeadersInit = currentToken
        ? { Authorization: `Bearer ${currentToken}` }
        : {};
      const res = await fetch('/api/admin/auth/status', { headers });
      const data = (await res.json()) as AdminAuthStatus;
      setAuthStatus(data);
      if (!data.authenticated && currentToken) {
        setToken(null);
      }
    } catch {
      setAuthError('Gagal terhubung ke server autentikasi.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const loadDashboardData = useCallback(async (activeToken: string) => {
    setDataLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : prev));
        return;
      }
      const data = (await res.json()) as {
        products: Product[];
        categories: CategoryItem[];
        orders: OrderRecord[];
        settings: StoreSettings;
      };
      setProducts(data.products);
      setCategories(data.categories);
      setOrders(data.orders);
      setSettings(data.settings);
      setWaInput(data.settings.adminWhatsapp || '');
      setTaglineInput(data.settings.tagline || '');
    } catch {
      setBannerMsg({ type: 'err', text: 'Gagal memuat data dashboard admin.' });
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus(token);
  }, [checkAuthStatus, token]);

  useEffect(() => {
    if (token && authStatus?.authenticated) {
      void loadDashboardData(token);
    }
  }, [token, authStatus?.authenticated, loadDashboardData]);

  const showBanner = (type: 'ok' | 'err', text: string) => {
    setBannerMsg({ type, text });
    setTimeout(() => setBannerMsg(null), 4000);
  };

  const handleFirstTimeSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.length < 8) {
      setAuthError('Password admin minimal 8 karakter.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Konfirmasi password tidak cocok.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Gagal menyimpan password admin.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setToken(data.token);
    } catch {
      setAuthError('Terjadi kesalahan jaringan.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Login admin gagal.');
        return;
      }
      setPasswordInput('');
      setToken(data.token);
    } catch {
      setAuthError('Terjadi kesalahan jaringan.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
  };

  const handleToggleProductStock = async (product: Product) => {
    if (!token) return;
    const nextStatus: ProductStatus = product.status === 'available' ? 'out_of_stock' : 'available';
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      await loadDashboardData(token);
      await onStoreUpdated();
      showBanner('ok', `Status ${product.name} diubah ke ${nextStatus === 'available' ? 'Tersedia' : 'Habis'}.`);
    } catch {
      showBanner('err', 'Gagal memperbarui status produk.');
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      await loadDashboardData(token);
      await onStoreUpdated();
      showBanner('ok', `Produk ${product.name} dihapus.`);
    } catch {
      showBanner('err', 'Gagal menghapus produk.');
    }
  };

  const openNewProductForm = () => {
    setEditingProduct({
      name: '',
      category: categories[0]?.name || 'AI & Productivity',
      iconKey: 'custom',
      description: '',
      accountInfo: 'Akun dari seller.',
      warranty: 'Full Garansi.',
      specialNotes: '',
      badge: null,
      status: 'available',
      packages: [
        {
          id: `pkg-${Date.now()}`,
          name: 'Private 1 Bulan',
          packageType: 'Private',
          duration: '1 Bulan',
          price: 10000,
        },
      ],
    });
  };

  const openEditProductForm = (product: Product) => {
    setEditingProduct({
      id: product.id,
      name: product.name,
      category: product.category,
      iconKey: product.iconKey,
      description: product.description,
      accountInfo: product.accountInfo,
      warranty: product.warranty,
      specialNotes: product.specialNotes,
      badge: product.badge,
      status: product.status,
      packages: product.packages.map((p) => ({ ...p })),
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingProduct) return;
    setSavingProduct(true);
    try {
      const url = editingProduct.id
        ? `/api/admin/products/${editingProduct.id}`
        : '/api/admin/products';
      const method = editingProduct.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingProduct),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showBanner('err', data.error || 'Gagal menyimpan produk.');
        return;
      }
      setEditingProduct(null);
      await loadDashboardData(token);
      await onStoreUpdated();
      showBanner('ok', 'Data produk berhasil disimpan.');
    } catch {
      showBanner('err', 'Terjadi kesalahan saat menyimpan produk.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !catName.trim()) return;
    try {
      const url = editingCatId
        ? `/api/admin/categories/${editingCatId}`
        : '/api/admin/categories';
      const method = editingCatId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: catName.trim(), description: catDesc.trim() }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showBanner('err', data.error || 'Gagal menyimpan kategori.');
        return;
      }
      setCatName('');
      setCatDesc('');
      setEditingCatId(null);
      await loadDashboardData(token);
      await onStoreUpdated();
      showBanner('ok', 'Kategori berhasil disimpan.');
    } catch {
      showBanner('err', 'Gagal memproses kategori.');
    }
  };

  const handleDeleteCategory = async (cat: CategoryItem) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showBanner('err', data.error || 'Kategori tidak bisa dihapus.');
        return;
      }
      await loadDashboardData(token);
      await onStoreUpdated();
      showBanner('ok', `Kategori ${cat.name} dihapus.`);
    } catch {
      showBanner('err', 'Gagal menghapus kategori.');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      await loadDashboardData(token);
      showBanner('ok', 'Status pesanan diperbarui.');
    } catch {
      showBanner('err', 'Gagal memperbarui status pesanan.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          adminWhatsapp: waInput.trim(),
          tagline: taglineInput.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showBanner('err', data.error || 'Gagal menyimpan pengaturan.');
        return;
      }
      await loadDashboardData(token);
      await onStoreUpdated();
      showBanner('ok', 'Pengaturan WhatsApp dan toko berhasil disimpan.');
    } catch {
      showBanner('err', 'Terjadi kesalahan saat menyimpan pengaturan.');
    } finally {
      setSavingSettings(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1E45FB] dark:text-[#CDF22B]" />
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">Memeriksa sesi admin...</p>
      </div>
    );
  }

  // Unauthenticated View: Setup or Login
  if (!token || !authStatus?.authenticated) {
    const isSetup = authStatus?.setupRequired;

    return (
      <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-6 shadow-sm sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1E45FB] text-[#CDF22B]">
            <Lock className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-xl font-extrabold text-[#111111] dark:text-white">
            {isSetup ? 'Setup Password Admin Awal' : 'Login Dashboard Admin'}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            {isSetup
              ? 'Buat password admin pertama untuk melindungi manajemen produk, pesanan, dan nomor WhatsApp MansyrStoree.'
              : 'Masukkan password admin untuk mengakses panel pengelola MansyrStoree.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-3 text-xs font-medium text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{authError}</span>
            </div>
          )}

          <form
            onSubmit={isSetup ? handleFirstTimeSetup : handleLogin}
            className="mt-5 space-y-4"
          >
            <div>
              <label htmlFor="admin-password" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                Password Admin
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={isSetup ? 8 : 1}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={isSetup ? 'Minimal 8 karakter' : 'Masukkan password admin'}
                className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none focus:ring-1 focus:ring-[#1E45FB] dark:focus:ring-[#CDF22B]"
              />
            </div>

            {isSetup && (
              <div>
                <label htmlFor="admin-password-confirm" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                  Konfirmasi Password Admin
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Ulangi password admin"
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none focus:ring-1 focus:ring-[#1E45FB] dark:focus:ring-[#CDF22B]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E45FB] px-5 py-3 text-sm font-bold text-white hover:bg-[#1638D6] disabled:opacity-60"
            >
              {authSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>{isSetup ? 'Simpan & Masuk Dashboard' : 'Masuk Dashboard Admin'}</span>
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block rounded-lg bg-[#CDF22B] px-2.5 py-1 text-xs font-extrabold text-[#111111]">
            Area Terproteksi
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-[#111111] dark:text-white">Dashboard Admin MansyrStoree</h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Kelola daftar pesanan, 21+ produk &amp; variasi harga, kategori, serta nomor WhatsApp toko.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl bg-[#CDF22B] px-4 py-2 text-xs font-extrabold text-[#111111] hover:bg-[#BFE322] self-start sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar Sesi Admin</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {bannerMsg && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold ${
            bannerMsg.type === 'ok'
              ? 'border-[#1E45FB]/30 bg-[#CDF22B] text-[#111111]'
              : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200'
          }`}
        >
          {bannerMsg.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 text-[#1E45FB] shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
          )}
          <span>{bannerMsg.text}</span>
        </div>
      )}

      {/* Quick KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-4">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Total Pesanan</p>
          <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#111111] dark:text-white">
            {orders.length}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-4">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Total Produk</p>
          <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#111111] dark:text-white">
            {products.length}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-4">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Kategori Aktif</p>
          <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#111111] dark:text-white">
            {categories.length}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-4">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">WhatsApp Toko</p>
          <p className="mt-1 font-mono text-sm font-extrabold text-[#1E45FB] dark:text-[#CDF22B] truncate">
            {settings.adminWhatsapp || 'Belum Diatur'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
        {(
          [
            { id: 'orders', label: 'Daftar Pesanan', icon: ReceiptText },
            { id: 'products', label: 'Kelola Produk', icon: Package },
            { id: 'categories', label: 'Kategori', icon: FolderKanban },
            { id: 'settings', label: 'Pengaturan WhatsApp', icon: Settings },
          ] as { id: AdminTab; label: string; icon: typeof ReceiptText }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#1E45FB] text-white'
                  : 'border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] text-[#111111] dark:text-neutral-200 hover:border-[#1E45FB] dark:hover:border-[#CDF22B]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {dataLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#1E45FB]" />
        </div>
      ) : (
        <>
          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141824] p-10 text-center">
                  <ReceiptText className="mx-auto h-8 w-8 text-[#1E45FB] dark:text-[#CDF22B]" />
                  <h2 className="mt-3 text-base font-extrabold text-[#111111] dark:text-white">Belum Ada Pesanan Masuk</h2>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                    Pesanan yang dikirim pelanggan melalui Checkout WhatsApp akan muncul otomatis di sini.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-5"
                    >
                      <div className="flex flex-col gap-3 border-b border-neutral-100 dark:border-neutral-800 pb-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#CDF22B] px-2 py-0.5 font-mono text-xs font-extrabold text-[#111111]">
                              {order.orderNumber}
                            </span>
                            <span className="text-neutral-300 dark:text-neutral-600">·</span>
                            <span className="text-sm font-extrabold text-[#111111] dark:text-white">{order.customerName}</span>
                            <span className="text-neutral-300 dark:text-neutral-600">·</span>
                            <span className="font-mono text-xs font-medium text-neutral-600 dark:text-neutral-300">
                              {order.customerWhatsapp}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                            {new Date(order.createdAt).toLocaleString('id-ID')}
                            {order.paymentMethod ? ` · Metode: ${order.paymentMethod}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <select
                            value={order.status}
                            aria-label={`Status pesanan ${order.orderNumber}`}
                            onChange={(e) =>
                              handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-1.5 text-xs font-bold text-[#111111] dark:text-white focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <span className="font-mono text-sm font-extrabold tabular-nums text-[#1E45FB] dark:text-[#CDF22B]">
                            {formatIDR(order.total)}
                          </span>
                        </div>
                      </div>

                      <ul className="mt-3 space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300">
                        {order.items.map((item, idx) => (
                          <li key={`${order.id}-${idx}`} className="flex justify-between gap-2">
                            <span>
                              {item.productName} — {item.packageName} ({item.quantity}x)
                            </span>
                            <span className="font-mono font-bold tabular-nums text-[#111111] dark:text-white">
                              {formatIDR(item.subtotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#111111] dark:text-white">Daftar Produk ({products.length})</h2>
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1E45FB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1638D6]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Produk</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#10141E] text-xs font-bold text-[#111111] dark:text-neutral-200">
                    <tr>
                      <th className="px-4 py-3">Produk</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Mulai Harga</th>
                      <th className="px-4 py-3">Paket</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-neutral-50 dark:hover:bg-white/[0.03]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <ProductIcon
                              iconKey={product.iconKey}
                              productId={product.id}
                              productName={product.name}
                              category={product.category}
                              size="sm"
                            />
                            <div>
                              <p className="font-bold text-[#111111] dark:text-white">{product.name}</p>
                              <p className="text-xs text-neutral-500 dark:text-neutral-400">{product.warranty}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-neutral-600 dark:text-neutral-300">{product.category}</td>
                        <td className="px-4 py-3 font-mono text-xs font-extrabold tabular-nums text-[#1E45FB] dark:text-[#CDF22B]">
                          {formatIDR(getMinPrice(product))}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
                          {product.packages.length} paket
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleProductStock(product)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                              product.status === 'available'
                                ? 'bg-[#CDF22B] text-[#111111]'
                                : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {product.status === 'available' ? 'Tersedia' : 'Habis'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProductForm(product)}
                              aria-label={`Edit ${product.name}`}
                              className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] p-2 text-[#111111] dark:text-white hover:border-[#1E45FB] hover:text-[#1E45FB] dark:hover:border-[#CDF22B] dark:hover:text-[#CDF22B]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product)}
                              aria-label={`Hapus ${product.name}`}
                              className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] p-2 text-neutral-600 dark:text-neutral-300 hover:border-rose-300 hover:text-rose-600 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveCategory}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-5 space-y-4 lg:col-span-5 self-start"
              >
                <h2 className="text-base font-extrabold text-[#111111] dark:text-white">
                  {editingCatId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
                </h2>
                <div>
                  <label htmlFor="cat-name" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                    Nama Kategori
                  </label>
                  <input
                    id="cat-name"
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Contoh: Cloud Storage"
                    className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500"
                  />
                </div>
                <div>
                  <label htmlFor="cat-desc" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                    Deskripsi Kategori
                  </label>
                  <textarea
                    id="cat-desc"
                    rows={3}
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Deskripsi singkat kategori..."
                    className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1E45FB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1638D6]"
                  >
                    <Save className="h-4 w-4" />
                    <span>{editingCatId ? 'Simpan Perubahan' : 'Tambah Kategori'}</span>
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setCatName('');
                        setCatDesc('');
                      }}
                      className="rounded-xl bg-[#CDF22B] px-3 py-2 text-xs font-bold text-[#111111]"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {categories.map((cat) => {
                  const usedCount = products.filter((p) => p.category === cat.name).length;
                  return (
                    <div
                      key={cat.id}
                      className="flex items-start justify-between gap-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-4"
                    >
                      <div>
                        <p className="text-sm font-extrabold text-[#111111] dark:text-white">
                          {cat.name}{' '}
                          <span className="font-mono text-xs font-bold text-[#1E45FB] dark:text-[#CDF22B]">
                            ({usedCount} produk)
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">{cat.description}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setCatName(cat.name);
                            setCatDesc(cat.description);
                          }}
                          aria-label={`Edit kategori ${cat.name}`}
                          className="rounded-lg border border-neutral-200 dark:border-neutral-700 p-2 text-[#111111] dark:text-white hover:border-[#1E45FB] hover:text-[#1E45FB] dark:hover:border-[#CDF22B] dark:hover:text-[#CDF22B]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          aria-label={`Hapus kategori ${cat.name}`}
                          className="rounded-lg border border-neutral-200 dark:border-neutral-700 p-2 text-neutral-600 dark:text-neutral-300 hover:border-rose-300 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-6 space-y-4"
            >
              <h2 className="text-base font-extrabold text-[#111111] dark:text-white">Konfigurasi WhatsApp &amp; Identitas Toko</h2>
              <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                Masukkan nomor WhatsApp Admin MansyrStoree yang akan menerima pesan Checkout WhatsApp dan tombol Customer Service. Gunakan format kode negara, misalnya <span className="font-mono font-bold text-[#1E45FB] dark:text-[#CDF22B]">6281234567890</span>.
              </p>

              <div>
                <label htmlFor="admin-wa" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                  Nomor WhatsApp Admin
                </label>
                <input
                  id="admin-wa"
                  type="tel"
                  value={waInput}
                  onChange={(e) => setWaInput(e.target.value)}
                  placeholder="Contoh: 6281234567890 atau 081234567890"
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3.5 py-2.5 font-mono text-sm text-[#111111] dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="store-tagline" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                  Tagline Toko
                </label>
                <input
                  id="store-tagline"
                  type="text"
                  value={taglineInput}
                  onChange={(e) => setTaglineInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E45FB] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1638D6] disabled:opacity-60"
              >
                {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Simpan Pengaturan</span>
              </button>
            </form>
          )}
        </>
      )}

      {/* Product Add/Edit Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Form Produk"
        >
          <form
            onSubmit={handleSaveProduct}
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 px-6 py-4">
              <h2 className="text-base font-extrabold text-[#111111] dark:text-white">
                {editingProduct.id ? `Edit ${editingProduct.name}` : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-xl border border-neutral-200 dark:border-neutral-700 p-1.5 text-neutral-600 dark:text-neutral-300 hover:text-[#111111] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#111111] dark:text-neutral-200">Nama Produk</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] dark:text-neutral-200">Kategori</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, category: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] dark:text-neutral-200">Logo Brand Produk</label>
                  <div className="mt-1 flex items-center gap-2.5">
                    <ProductIcon
                      iconKey={editingProduct.iconKey}
                      productId={editingProduct.id}
                      productName={editingProduct.name}
                      category={editingProduct.category}
                      size="sm"
                    />
                    <select
                      value={editingProduct.iconKey}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, iconKey: e.target.value })
                      }
                      className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white"
                    >
                      {BRAND_LOGO_OPTIONS.map((option) => (
                        <option key={option.key} value={option.key}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] dark:text-neutral-200">Badge &amp; Status</label>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <select
                      value={editingProduct.badge || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          badge: (e.target.value || null) as ProductBadge,
                        })
                      }
                      className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-2.5 py-2 text-xs text-[#111111] dark:text-white"
                    >
                      <option value="">Tanpa Badge</option>
                      <option value="BEST SELLER">BEST SELLER</option>
                      <option value="POPULAR">POPULAR</option>
                    </select>
                    <select
                      value={editingProduct.status}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          status: e.target.value as ProductStatus,
                        })
                      }
                      className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-2.5 py-2 text-xs text-[#111111] dark:text-white"
                    >
                      <option value="available">Tersedia</option>
                      <option value="out_of_stock">Habis</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] dark:text-neutral-200">Deskripsi Produk</label>
                <textarea
                  rows={2}
                  required
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#111111] dark:text-neutral-200">Informasi Akun</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.accountInfo}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, accountInfo: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] dark:text-neutral-200">Garansi</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.warranty}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, warranty: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] dark:text-neutral-200">Catatan Khusus</label>
                <input
                  type="text"
                  value={editingProduct.specialNotes}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, specialNotes: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3 py-2 text-sm text-[#111111] dark:text-white"
                />
              </div>

              {/* Packages Editor */}
              <div className="space-y-2.5 border-t border-neutral-200 dark:border-neutral-800 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#111111] dark:text-white">Daftar Paket &amp; Harga (IDR)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        packages: [
                          ...editingProduct.packages,
                          {
                            id: `pkg-${Date.now()}`,
                            name: '',
                            packageType: '',
                            duration: '1 Bulan',
                            price: 10000,
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#CDF22B] px-2.5 py-1 text-xs font-bold text-[#111111]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah Paket</span>
                  </button>
                </div>

                {editingProduct.packages.map((pkg, idx) => (
                  <div
                    key={pkg.id}
                    className="grid gap-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0D14] p-3 sm:grid-cols-12"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Nama Paket"
                      value={pkg.name}
                      onChange={(e) => {
                        const copy = [...editingProduct.packages];
                        copy[idx] = { ...copy[idx], name: e.target.value };
                        setEditingProduct({ ...editingProduct, packages: copy });
                      }}
                      className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] px-2.5 py-1.5 text-xs text-[#111111] dark:text-white sm:col-span-4"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Tipe"
                      value={pkg.packageType}
                      onChange={(e) => {
                        const copy = [...editingProduct.packages];
                        copy[idx] = { ...copy[idx], packageType: e.target.value };
                        setEditingProduct({ ...editingProduct, packages: copy });
                      }}
                      className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] px-2.5 py-1.5 text-xs text-[#111111] dark:text-white sm:col-span-3"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Durasi"
                      value={pkg.duration}
                      onChange={(e) => {
                        const copy = [...editingProduct.packages];
                        copy[idx] = { ...copy[idx], duration: e.target.value };
                        setEditingProduct({ ...editingProduct, packages: copy });
                      }}
                      className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] px-2.5 py-1.5 text-xs text-[#111111] dark:text-white sm:col-span-2"
                    />
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="Harga"
                      value={pkg.price}
                      onChange={(e) => {
                        const copy = [...editingProduct.packages];
                        copy[idx] = { ...copy[idx], price: Number(e.target.value) };
                        setEditingProduct({ ...editingProduct, packages: copy });
                      }}
                      className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] px-2.5 py-1.5 font-mono text-xs text-[#1E45FB] dark:text-[#CDF22B] font-bold sm:col-span-2"
                    />
                    <button
                      type="button"
                      disabled={editingProduct.packages.length <= 1}
                      onClick={() => {
                        const copy = editingProduct.packages.filter((_, i) => i !== idx);
                        setEditingProduct({ ...editingProduct, packages: copy });
                      }}
                      aria-label="Hapus paket"
                      className="flex items-center justify-center rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] text-neutral-500 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-30 sm:col-span-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#10141E] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-xl bg-[#CDF22B] px-4 py-2 text-xs font-bold text-[#111111]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E45FB] px-5 py-2 text-xs font-bold text-white hover:bg-[#1638D6] disabled:opacity-60"
              >
                {savingProduct ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Simpan Produk</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
