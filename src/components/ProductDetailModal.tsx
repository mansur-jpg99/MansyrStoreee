import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  UserCheck,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product, ProductPackage } from '../types/store.ts';
import { formatIDR } from '../utils/format.ts';
import { ProductIcon } from './ProductIcon.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    pkg: ProductPackage,
    quantity: number,
    goToCheckoutImmediately?: boolean
  ) => void;
  onCopySuccess?: (productName: string) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onCopySuccess,
}: ProductDetailModalProps) {
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectionWarning, setSelectionWarning] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedPackageId(null);
    setQuantity(1);
    setSelectionWarning(false);
    setCopied(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const isAvailable = product.status === 'available';
  const selectedPkg = product.packages.find((p) => p.id === selectedPackageId) || null;

  const handleCopyName = async () => {
    try {
      await navigator.clipboard.writeText(product.name);
      setCopied(true);
      onCopySuccess?.(product.name);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard ignored
    }
  };

  const handleAction = (goToCheckoutImmediately: boolean) => {
    if (!isAvailable) return;
    if (!selectedPkg) {
      setSelectionWarning(true);
      return;
    }
    onAddToCart(product, selectedPkg, quantity, goToCheckoutImmediately);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#111111]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-up relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3.5">
            <ProductIcon
              iconKey={product.iconKey}
              productId={product.id}
              productName={product.name}
              category={product.category}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                <span>{product.category}</span>
                {product.badge && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="rounded-md bg-[#CDF22B] px-2 py-0.5 text-[11px] font-extrabold text-[#111111]">
                      {product.badge}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    isAvailable ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {isAvailable ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Tersedia</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Habis</span>
                    </>
                  )}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <h2 id="pdp-modal-title" className="text-lg font-extrabold tracking-tight text-[#111111] dark:text-white sm:text-xl">
                  {product.name}
                </h2>
                <button
                  type="button"
                  onClick={handleCopyName}
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#1B2030] px-2.5 py-1 text-xs font-semibold text-[#111111] dark:text-neutral-200 hover:border-[#1E45FB] hover:bg-[#CDF22B]/30 dark:hover:border-[#CDF22B]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1E45FB] dark:text-[#CDF22B]" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail produk"
            className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1B2030] p-2 text-neutral-600 dark:text-neutral-300 transition-colors hover:border-[#1E45FB] hover:text-[#111111] dark:hover:border-[#CDF22B] dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6 space-y-6">
          <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{product.description}</p>

          {/* Account Info, Warranty, Special Notes */}
          <div className="grid gap-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0D14] p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <UserCheck className="mt-0.5 h-4 w-4 text-[#1E45FB] dark:text-[#CDF22B] shrink-0" />
              <div>
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Informasi Akun</p>
                <p className="mt-0.5 text-sm font-bold text-[#111111] dark:text-white">{product.accountInfo}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-[#1E45FB] dark:text-[#CDF22B] shrink-0" />
              <div>
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Ketentuan Garansi</p>
                <p className="mt-0.5 text-sm font-bold text-[#111111] dark:text-white">{product.warranty}</p>
              </div>
            </div>
            {product.specialNotes && (
              <div className="flex items-start gap-2.5 sm:col-span-2 border-t border-neutral-200 dark:border-neutral-800 pt-3">
                <AlertCircle className="mt-0.5 h-4 w-4 text-[#1E45FB] dark:text-[#CDF22B] shrink-0" />
                <div>
                  <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Catatan Khusus</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#111111] dark:text-neutral-200">{product.specialNotes}</p>
                </div>
              </div>
            )}
          </div>

          {/* Package & Duration Selector */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#111111] dark:text-white">Pilih Jenis Paket &amp; Durasi</h3>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Wajib pilih salah satu</span>
            </div>

            {selectionWarning && !selectedPkg && (
              <div
                role="alert"
                className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#1E45FB] bg-[#CDF22B] px-3.5 py-2.5 text-xs font-bold text-[#111111]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#1E45FB]" />
                <span>Silakan pilih paket terlebih dahulu sebelum melanjutkan pemesanan.</span>
              </div>
            )}

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {product.packages.map((pkg) => {
                const isSelected = pkg.id === selectedPackageId;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => {
                      setSelectedPackageId(pkg.id);
                      setSelectionWarning(false);
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB] ${
                      !isAvailable
                        ? 'cursor-not-allowed border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 opacity-50'
                        : isSelected
                          ? 'border-[#1E45FB] dark:border-[#CDF22B] bg-[#1E45FB]/5 dark:bg-[#1E45FB]/20 ring-2 ring-[#CDF22B]'
                          : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] hover:border-[#1E45FB] dark:hover:border-[#CDF22B] hover:bg-neutral-50 dark:hover:bg-[#1B2030]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#111111] dark:text-white">{pkg.name}</p>
                        <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                          {pkg.packageType} · {pkg.duration}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-extrabold tabular-nums text-[#1E45FB] dark:text-[#CDF22B] whitespace-nowrap">
                        {formatIDR(pkg.price)}
                      </span>
                    </div>
                    {pkg.note && (
                      <p className="mt-2 border-t border-neutral-200 dark:border-neutral-800 pt-2 text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {pkg.note}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Purchase Footer (Strictly 2 Buttons: Masukkan Keranjang & Beli Sekarang) */}
        <div className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#10141E] px-5 py-4 sm:px-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14]">
                <button
                  type="button"
                  disabled={!isAvailable || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="p-2.5 text-[#111111] dark:text-white hover:text-[#1E45FB] dark:hover:text-[#CDF22B] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[2.5rem] text-center font-mono text-sm font-bold tabular-nums text-[#111111] dark:text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!isAvailable || quantity >= 99}
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Tambah jumlah"
                  className="p-2.5 text-[#111111] dark:text-white hover:text-[#1E45FB] dark:hover:text-[#CDF22B] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="text-right">
                <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  {selectedPkg ? selectedPkg.name : 'Belum ada paket dipilih'}
                </p>
                <p className="font-mono text-base font-extrabold tabular-nums text-[#1E45FB] dark:text-[#CDF22B]">
                  {selectedPkg ? formatIDR(selectedPkg.price * quantity) : '—'}
                </p>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {/* Primary Secondary Action: Lime Green + Black Text */}
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => handleAction(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#CDF22B] px-4 py-3 text-xs font-extrabold text-[#111111] transition-colors hover:bg-[#BFE322] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Masukkan Keranjang</span>
              </button>

              {/* Primary Checkout Action: Electric Blue + White Text */}
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => handleAction(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E45FB] px-4 py-3 text-xs font-extrabold text-white transition-all hover:bg-[#1638D6] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <Zap className="h-4 w-4" />
                <span>{isAvailable ? 'Beli Sekarang' : 'Stok Habis'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
