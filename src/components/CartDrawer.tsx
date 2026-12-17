import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CartItem, OrderRecord } from '../types/store.ts';
import {
  ADMIN_WHATSAPP_NUMBER,
  PAYMENT_METHODS,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatIDR,
} from '../utils/format.ts';
import { ProductIcon } from './ProductIcon.tsx';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  adminWhatsapp: string;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  onBrowseCatalog: () => void;
  onGoToCheckoutPage: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  adminWhatsapp,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBrowseCatalog,
  onGoToCheckoutPage,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [confirmedReview, setConfirmedReview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedOrder, setCompletedOrder] = useState<{
    order: OrderRecord;
    whatsappUrl: string;
    messageText: string;
  } | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const targetWaNumber = adminWhatsapp || ADMIN_WHATSAPP_NUMBER;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Pilih minimal satu produk dan paket sebelum checkout.');
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMsg('Nama pembeli wajib diisi (minimal 2 karakter).');
      return;
    }
    if (customerWhatsapp.replace(/\D/g, '').length < 8) {
      setErrorMsg('Nomor WhatsApp pembeli wajib diisi dengan format yang valid.');
      return;
    }
    if (!confirmedReview) {
      setErrorMsg('Centang konfirmasi pesanan sebelum melanjutkan ke WhatsApp Admin.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerWhatsapp: customerWhatsapp.trim(),
          paymentMethod,
          items: items.map((item) => ({
            productId: item.productId,
            packageId: item.packageId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        order?: OrderRecord;
        adminWhatsapp?: string;
      };

      if (!response.ok || !data.order) {
        setErrorMsg(data.error || 'Gagal memproses pesanan. Silakan periksa kembali item Anda.');
        return;
      }

      const messageText = buildWhatsAppOrderMessage({
        customerName: customerName.trim(),
        customerWhatsapp: customerWhatsapp.trim(),
        paymentMethod,
        items,
        total: data.order.total,
      });

      const whatsappUrl = buildWhatsAppUrl(data.adminWhatsapp || targetWaNumber, messageText);
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      setCompletedOrder({
        order: data.order,
        whatsappUrl,
        messageText,
      });
      onClearCart();
      setConfirmedReview(false);
    } catch {
      setErrorMsg('Terjadi gangguan jaringan saat menyimpan pesanan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!completedOrder) return;
    try {
      await navigator.clipboard.writeText(completedOrder.messageText);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 1800);
    } catch {
      // Clipboard ignored
    }
  };

  const handleResetAndClose = () => {
    setCompletedOrder(null);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111111]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja dan Checkout WhatsApp"
      onClick={handleResetAndClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#1E45FB] dark:text-[#CDF22B]" />
            <h2 className="text-base font-extrabold text-[#111111] dark:text-white">
              Keranjang Belanja
              {totalCount > 0 && (
                <span className="ml-2 rounded-md bg-[#CDF22B] px-2 py-0.5 font-mono text-xs font-bold text-[#111111] tabular-nums">
                  {totalCount} item
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Tutup keranjang"
            className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1B2030] p-2 text-neutral-600 dark:text-neutral-300 hover:border-[#1E45FB] hover:text-[#111111] dark:hover:border-[#CDF22B] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {completedOrder ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#25D366]/40 bg-[#25D366]/10 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#1EBE5D] shrink-0" />
                  <div>
                    <p className="text-sm font-extrabold text-[#111111] dark:text-white">
                      Pesanan Tercatat · {completedOrder.order.orderNumber}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                      WhatsApp telah dibuka ke nomor Admin (+6281459141989). Jika jendela WhatsApp belum terbuka otomatis, gunakan tombol di bawah ini.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0D14] p-4">
                <div className="flex items-center justify-between gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-2.5">
                  <span className="text-xs font-bold text-[#111111] dark:text-white">Format Pesan WhatsApp</span>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#CDF22B] px-2.5 py-1 text-xs font-bold text-[#111111] hover:bg-[#BFE322]"
                  >
                    {copiedMsg ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1E45FB]" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin Pesan</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-3 whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#111111] dark:text-neutral-200">
                  {completedOrder.messageText}
                </pre>
              </div>

              <a
                href={completedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1EBE5D]"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>Pesan Sekarang (Buka WhatsApp)</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full rounded-xl bg-[#CDF22B] px-4 py-2.5 text-sm font-bold text-[#111111] hover:bg-[#BFE322]"
              >
                Kembali ke Toko
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0B0D14] text-[#1E45FB] dark:text-[#CDF22B]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-[#111111] dark:text-white">Keranjang Anda Masih Kosong</h3>
              <p className="mt-1.5 max-w-xs text-sm text-neutral-600 dark:text-neutral-400">
                Pilih layanan premium dari 21 katalog produk digital MansyrStoree dan pilih paket sesuai kebutuhan Anda.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseCatalog();
                }}
                className="mt-6 rounded-xl bg-[#1E45FB] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1638D6]"
              >
                Jelajahi Produk
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cart Items List */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.cartKey}
                    className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0B0D14] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <ProductIcon
                          iconKey={item.iconKey}
                          productId={item.productId}
                          productName={item.productName}
                          category={item.category}
                          size="sm"
                        />
                        <div>
                          <h3 className="text-sm font-bold text-[#111111] dark:text-white">{item.productName}</h3>
                          <p className="mt-0.5 text-xs font-semibold text-[#1E45FB] dark:text-[#CDF22B]">
                            {item.packageName} · {item.duration}
                          </p>
                          <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                            {item.accountInfo} · {item.warranty}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartKey)}
                        aria-label={`Hapus ${item.productName} dari keranjang`}
                        className="rounded-lg p-1.5 text-neutral-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800 pt-3">
                      <div className="inline-flex items-center rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#141824]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.cartKey, -1)}
                          aria-label="Kurangi jumlah item"
                          className="p-1.5 text-[#111111] dark:text-white hover:text-[#1E45FB] dark:hover:text-[#CDF22B]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[2rem] text-center font-mono text-xs font-bold tabular-nums text-[#111111] dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.cartKey, 1)}
                          aria-label="Tambah jumlah item"
                          className="p-1.5 text-[#111111] dark:text-white hover:text-[#1E45FB] dark:hover:text-[#CDF22B]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
                          {item.quantity} x {formatIDR(item.unitPrice)}
                        </p>
                        <p className="font-mono text-sm font-extrabold tabular-nums text-[#1E45FB] dark:text-[#CDF22B]">
                          {formatIDR(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Link to Full Checkout Page */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToCheckoutPage();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-[#1E45FB]/30 dark:border-[#CDF22B]/40 bg-[#1E45FB]/5 dark:bg-[#1E45FB]/20 px-4 py-3 text-xs font-bold text-[#1E45FB] dark:text-[#CDF22B] transition-colors hover:bg-[#1E45FB]/10 dark:hover:bg-[#1E45FB]/30"
              >
                <span>Ingin tampilan penuh? Buka Halaman Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* Buyer Form & Order Summary */}
              <form id="whatsapp-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#10141E] p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#111111] dark:text-white">Data Pembeli</h3>
                    <span className="rounded-md bg-[#CDF22B] px-2 py-0.5 text-[10px] font-extrabold text-[#111111]">
                      ORDER VIA WHATSAPP
                    </span>
                  </div>

                  <div>
                    <label htmlFor="buyer-name" className="block text-xs font-semibold text-[#111111] dark:text-neutral-200">
                      Nama Pembeli *
                    </label>
                    <input
                      id="buyer-name"
                      type="text"
                      required
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none focus:ring-1 focus:ring-[#1E45FB] dark:focus:ring-[#CDF22B]"
                    />
                  </div>

                  <div>
                    <label htmlFor="buyer-whatsapp" className="block text-xs font-semibold text-[#111111] dark:text-neutral-200">
                      Nomor WhatsApp Pembeli *
                    </label>
                    <input
                      id="buyer-whatsapp"
                      type="tel"
                      required
                      maxLength={20}
                      value={customerWhatsapp}
                      onChange={(e) => setCustomerWhatsapp(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3.5 py-2.5 font-mono text-sm text-[#111111] dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none focus:ring-1 focus:ring-[#1E45FB] dark:focus:ring-[#CDF22B]"
                    />
                  </div>

                  <div>
                    <label htmlFor="buyer-payment" className="block text-xs font-semibold text-[#111111] dark:text-neutral-200">
                      Metode Pembayaran *
                    </label>
                    <select
                      id="buyer-payment"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3.5 py-2.5 text-sm font-medium text-[#111111] dark:text-white focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none focus:ring-1 focus:ring-[#1E45FB] dark:focus:ring-[#CDF22B]"
                    >
                      {PAYMENT_METHODS.map((pm) => (
                        <option key={pm} value={pm}>
                          {pm}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Order Summary Box */}
                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0B0D14] p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                    <span>Subtotal ({totalCount} item)</span>
                    <span className="font-mono font-semibold tabular-nums text-[#111111] dark:text-white">
                      {formatIDR(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800 pt-2.5">
                    <span className="text-sm font-extrabold text-[#111111] dark:text-white">Total Pembayaran</span>
                    <span className="font-mono text-lg font-extrabold tabular-nums text-[#1E45FB] dark:text-[#CDF22B]">
                      {formatIDR(subtotal)}
                    </span>
                  </div>
                </div>

                {/* Confirmation Checkbox */}
                <label className="flex items-start gap-2.5 rounded-xl border border-neutral-200 dark:border-[#CDF22B]/40 bg-[#CDF22B]/30 dark:bg-[#CDF22B]/15 p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmedReview}
                    onChange={(e) => setConfirmedReview(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-[#1E45FB] focus:ring-[#1E45FB]"
                  />
                  <span className="text-xs font-semibold leading-relaxed text-[#111111] dark:text-white">
                    Saya telah memeriksa seluruh daftar produk, paket, dan total harga di atas sebelum melanjutkan ke WhatsApp Admin (+6281459141989).
                  </span>
                </label>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-3 text-xs font-medium text-rose-800 dark:text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Bottom Checkout Button */}
        {!completedOrder && items.length > 0 && (
          <div className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#10141E] px-5 py-4 space-y-2">
            <button
              type="submit"
              form="whatsapp-checkout-form"
              disabled={submitting}
              aria-label="Order via WhatsApp - Pesan Sekarang"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#1EBE5D] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Membuat Pesanan...</span>
                </>
              ) : (
                <>
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>Pesan Sekarang · {formatIDR(subtotal)}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
