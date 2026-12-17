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
  const normalized = validDigits.startsWith('0') ? `62${validDigits.slice(1)}` : validDigits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
