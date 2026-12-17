import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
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

interface CheckoutViewProps {
  items: CartItem[];
  adminWhatsapp: string;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  onBackToCatalog: () => void;
}

export function CheckoutView({
  items,
  adminWhatsapp,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBackToCatalog,
}: CheckoutViewProps) {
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

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const targetWaNumber = adminWhatsapp || ADMIN_WHATSAPP_NUMBER;

  const livePreviewText =
    items.length > 0
      ? buildWhatsAppOrderMessage({
          customerName: customerName.trim() || '[Nama Pembeli]',
          customerWhatsapp: customerWhatsapp.trim() || '[Nomor WhatsApp]',
          paymentMethod,
          items,
          total: subtotal,
        })
      : '';

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Pilih produk dan variasi paket terlebih dahulu sebelum checkout.');
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMsg('Nama pembeli wajib diisi (minimal 2 karakter).');
      return;
    }
    if (customerWhatsapp.replace(/\D/g, '').length < 8) {
      setErrorMsg('Nomor WhatsApp pembeli wajib diisi dengan benar.');
      return;
    }
    if (!confirmedReview) {
      setErrorMsg('Centang konfirmasi ringkasan pesanan sebelum melanjutkan ke WhatsApp.');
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
        setErrorMsg(data.error || 'Gagal menyimpan pesanan. Periksa kembali item pesanan Anda.');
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
      setErrorMsg('Terjadi gangguan jaringan saat mengirim pesanan. Silakan coba lagi.');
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

  if (completedOrder) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl border border-[#25D366]/40 bg-[#25D366]/10 p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 text-[#1EBE5D] shrink-0" />
            <div>
              <h1 className="text-lg font-extrabold text-[#111111] dark:text-white">
                Pesanan Berhasil Dibuat · {completedOrder.order.orderNumber}
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                WhatsApp telah diarahkan ke Admin MansyrStoree (+6281459141989). Jika tab WhatsApp belum terbuka otomatis, klik tombol di bawah.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141824] p-5">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <span className="text-xs font-extrabold text-[#111111] dark:text-white">Pesan Checkout WhatsApp</span>
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#CDF22B] px-3 py-1 text-xs font-bold text-[#111111]"
            >
              {copiedMsg ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedMsg ? 'Tersalin' : 'Salin Pesan'}</span>
            </button>
          </div>
          <pre className="mt-3 whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#111111] dark:text-neutral-200">
            {completedOrder.messageText}
          </pre>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={completedOrder.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#1EBE5D]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span>Pesan Sekarang (Buka WhatsApp)</span>
            <ExternalLink className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="rounded-xl bg-[#1E45FB] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#1638D6]"
          >
            Kembali Belanja
          </button>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141824] text-[#1E45FB] dark:text-[#CDF22B]">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-[#111111] dark:text-white">Keranjang Checkout Masih Kosong</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          Pilih produk dan variasi paket terlebih dahulu sebelum melanjutkan ke halaman checkout.
        </p>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="mt-6 rounded-xl bg-[#1E45FB] px-5 py-3 text-sm font-bold text-white hover:bg-[#1638D6]"
        >
          Lihat Semua Produk
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E45FB] dark:text-[#CDF22B] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Lanjut Belanja Produk Lain</span>
        </button>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111111] dark:text-white sm:text-3xl">
            Halaman Checkout
          </h1>
          <span className="rounded-lg bg-[#CDF22B] px-2.5 py-1 text-xs font-extrabold text-[#111111]">
            ORDER VIA WHATSAPP
          </span>
        </div>
        <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
          Lengkapi data pembeli dan konfirmasi ringkasan pesanan untuk mengirim order ke Admin WhatsApp MansyrStoree (+6281459141989).
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Form & Live Preview */}
        <form id="page-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#111111] dark:text-white">Data Pembeli &amp; Pembayaran</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                  Nama Pembeli *
                </label>
                <input
                  id="chk-name"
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
                <label htmlFor="chk-wa" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                  Nomor WhatsApp *
                </label>
                <input
                  id="chk-wa"
                  type="tel"
                  required
                  maxLength={20}
                  value={customerWhatsapp}
                  onChange={(e) => setCustomerWhatsapp(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0B0D14] px-3.5 py-2.5 font-mono text-sm text-[#111111] dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-[#1E45FB] dark:focus:border-[#CDF22B] focus:outline-none focus:ring-1 focus:ring-[#1E45FB] dark:focus:ring-[#CDF22B]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-payment" className="block text-xs font-bold text-[#111111] dark:text-neutral-200">
                Metode Pembayaran *
              </label>
              <select
                id="chk-payment"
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

          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141824] p-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#1E45FB] dark:text-[#CDF22B]">
              Preview Pesan Otomatis WhatsApp
            </h2>
            <pre className="mt-3 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0B0D14] p-4 font-mono text-xs leading-relaxed text-[#111111] dark:text-neutral-200">
              {livePreviewText}
            </pre>
          </div>

          <label className="flex items-start gap-3 rounded-2xl border border-neutral-200 dark:border-[#CDF22B]/40 bg-[#CDF22B]/30 dark:bg-[#CDF22B]/15 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmedReview}
              onChange={(e) => setConfirmedReview(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-[#1E45FB] focus:ring-[#1E45FB]"
            />
            <span className="text-xs font-bold leading-relaxed text-[#111111] dark:text-white">
              Konfirmasi Pesanan: Saya menyetujui detail produk, variasi paket, jumlah, dan total pembayaran di atas untuk dikirim ke WhatsApp Admin MansyrStoree (+6281459141989).
            </span>
          </label>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-3.5 text-xs font-bold text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}
        </form>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <h2 className="text-base font-extrabold text-[#111111] dark:text-white">Ringkasan Pesanan</h2>
              <span className="rounded-lg bg-[#CDF22B] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#111111] tabular-nums">
                {totalCount} item
              </span>
            </div>

            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.cartKey} className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0B0D14] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <ProductIcon
                        iconKey={item.iconKey}
                        productId={item.productId}
                        productName={item.productName}
                        category={item.category}
                        size="sm"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-[#111111] dark:text-white">{item.productName}</p>
                        <p className="text-[11px] font-semibold text-[#1E45FB] dark:text-[#CDF22B]">
                          {item.packageName} · {item.duration}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartKey)}
                      aria-label={`Hapus ${item.productName}`}
                      className="text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800 pt-2">
                    <div className="inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#141824]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.cartKey, -1)}
                        aria-label="Kurangi jumlah"
                        className="p-1 text-[#111111] dark:text-white hover:text-[#1E45FB] dark:hover:text-[#CDF22B]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[1.75rem] text-center font-mono text-xs font-bold tabular-nums text-[#111111] dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.cartKey, 1)}
                        aria-label="Tambah jumlah"
                        className="p-1 text-[#111111] dark:text-white hover:text-[#1E45FB] dark:hover:text-[#CDF22B]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-mono text-xs font-extrabold text-[#1E45FB] dark:text-[#CDF22B] tabular-nums">
                      {formatIDR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-neutral-200 dark:border-neutral-800 pt-4">
              <div className="flex justify-between text-xs text-neutral-600 dark:text-neutral-400">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-[#111111] dark:text-white tabular-nums">{formatIDR(subtotal)}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-100 dark:border-neutral-800 pt-2">
                <span className="text-sm font-extrabold text-[#111111] dark:text-white">Total Pembayaran</span>
                <span className="font-mono text-lg font-extrabold text-[#1E45FB] dark:text-[#CDF22B] tabular-nums">
                  {formatIDR(subtotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="page-checkout-form"
              disabled={submitting}
              aria-label="Order via WhatsApp - Pesan Sekarang"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#1EBE5D] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses Checkout...</span>
                </>
              ) : (
                <>
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>Pesan Sekarang</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
