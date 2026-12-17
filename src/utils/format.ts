import type { CartItem, Product } from '../types/store.ts';

export const ADMIN_WHATSAPP_NUMBER = '6281459141989';

export const PAYMENT_METHODS = [
  'QRIS (Semua E-Wallet & Bank)',
  'Transfer Bank (BCA / BRI / Mandiri)',
  'DANA',
  'GoPay',
  'OVO',
  'ShopeePay',
] as const;

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp${new Intl.NumberFormat('id-ID').format(safe)}`;
}

export function getMinPrice(product: Product): number {
  if (!product.packages || product.packages.length === 0) return 0;
  return Math.min(...product.packages.map((p) => p.price));
}

export function getMaxPrice(product: Product): number {
  if (!product.packages || product.packages.length === 0) return 0;
  return Math.max(...product.packages.map((p) => p.price));
}

export function formatPriceRange(product: Product): string {
  const min = getMinPrice(product);
  const max = getMaxPrice(product);
  if (min === max) return formatIDR(min);
  return `${formatIDR(min)} - ${formatIDR(max)}`;
}

export function buildWhatsAppOrderMessage(params: {
  customerName: string;
  customerWhatsapp: string;
  paymentMethod: string;
  items: CartItem[];
  total: number;
}): string {
  const detailBlocks = params.items.map((item, idx) => {
    return [
      `${idx + 1}. ${item.productName}`,
      `Paket: ${item.packageName}`,
      `Durasi: ${item.duration}`,
      `Harga: ${formatIDR(item.unitPrice)}`,
      `Jumlah: ${item.quantity}`,
    ].join('\n');
  });

  const subtotalText = formatIDR(params.total);

  return [
    '🛍️ PESANAN BARU - MANSYRSTOREE',
    '',
    'Halo Admin MansyrStoree!',
    '',
    'Saya ingin melakukan pemesanan.',
    '',
    '👤 DATA PEMBELI',
    `Nama: ${params.customerName.trim()}`,
    `Nomor WhatsApp: ${params.customerWhatsapp.trim()}`,
    '',
    '📦 DETAIL PESANAN',
    '',
    detailBlocks.join('\n\n'),
    '',
    '💰 RINGKASAN PEMBAYARAN',
    '',
    `Subtotal: ${subtotalText}`,
    `Total: ${subtotalText}`,
    '',
    `Metode Pembayaran: ${params.paymentMethod}`,
    '',
    'Mohon konfirmasi ketersediaan produk dan proses pesanan saya.',
    '',
    'Terima kasih!',
    'MANSYRSTOREE',
  ].join('\n');
}

export function buildWhatsAppUrl(rawAdminNumber: string, message: string): string {
  const digits = (rawAdminNumber || ADMIN_WHATSAPP_NUMBER).replace(/[^\d]/g, '');
  const validDigits = digits.length >= 9 ? digits : ADMIN_WHATSAPP_NUMBER;
  const normalized = validDigits.startsWith('0')
    ? `62${validDigits.slice(1)}`
    : validDigits.startsWith('8')
      ? `62${validDigits}`
      : validDigits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function openWhatsAppDirect(whatsappUrl: string): boolean {
  try {
    const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (opened) {
      return true;
    }
  } catch {
    // Fallback to anchor element below
  }

  try {
    const anchor = document.createElement('a');
    anchor.href = whatsappUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return true;
  } catch {
    return false;
  }
}

export function createLocalOrderNumber(): string {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `MS-${ymd}-${suffix}`;
}

export function syncOrderBestEffort(payload: {
  customerName: string;
  customerWhatsapp: string;
  paymentMethod: string;
  items: { productId: string; packageId: string; quantity: number }[];
}): void {
  try {
    void fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {
      // Optional backend sync: ignored cleanly when deployed on static hosting
    });
  } catch {
    // Ignored
  }
}

