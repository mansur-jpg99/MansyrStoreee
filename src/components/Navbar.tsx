import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { ADMIN_WHATSAPP_NUMBER, buildWhatsAppUrl } from '../utils/format.ts';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';

export type ActivePage = 'products' | 'categories' | 'how-to-order' | 'help' | 'admin';

interface NavbarProps {
  activePage: ActivePage | 'checkout';
  onNavigate: (page: ActivePage) => void;
  cartCount: number;
  onOpenCart: () => void;
  adminWhatsapp: string;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const NAV_ITEMS: { id: ActivePage; label: string }[] = [
  { id: 'products', label: 'Semua Produk' },
  { id: 'how-to-order', label: 'Cara Kerja' },
  { id: 'help', label: 'FAQ & Bantuan' },
];

export function Navbar({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  adminWhatsapp,
  isDarkMode,
  onToggleDarkMode,
}: NavbarProps) {
  const helpWhatsappUrl = buildWhatsAppUrl(
    adminWhatsapp || ADMIN_WHATSAPP_NUMBER,
    'Halo Admin MansyrStoree! Saya ingin bertanya mengenai layanan produk digital.'
  );

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#11141D]/95 backdrop-blur-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-colors duration-200">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Bagian Kiri: Kotak Logo #1E45FB + Huruf M Putih + MansyrStoree */}
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB]"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white p-0.5 shadow-xs">
            <img
              src="/assets/aistudio/Mansyr_Storeee_Bubble_Logo_e915d850.png"
              alt="Logo MansyrStoree"
              className="h-full w-full object-contain select-none"
            />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-[#111111] dark:text-white">
            MansyrStoree
          </span>
        </button>

        {/* Bagian Tengah: Navigasi Horizontal Desktop */}
        <nav className="hidden lg:flex items-center justify-center gap-1.5" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activePage === item.id ||
              (item.id === 'products' && activePage === 'categories');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-xl px-4 py-2 text-sm transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB] ${
                  isActive
                    ? 'bg-[#CDF22B] font-bold text-[#111111]'
                    : 'font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/10 hover:text-[#111111] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bagian Kanan: Keranjang + Dark Mode (Ikon Bulan) + Hubungi Bantuan Desktop */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Tombol Keranjang Ringkas */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Buka keranjang belanja, ${cartCount} item`}
            title="Keranjang Belanja"
            className="relative inline-flex h-10 items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#191D2A] px-3 text-xs font-bold text-[#111111] dark:text-white transition-colors hover:border-[#1E45FB] hover:bg-neutral-50 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB]"
          >
            <ShoppingBag className="h-4 w-4 text-[#1E45FB] dark:text-[#CDF22B]" />
            <span className="hidden sm:inline">Keranjang</span>
            <span className="rounded-md bg-[#CDF22B] px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-[#111111]">
              {cartCount}
            </span>
          </button>

          {/* Tombol Dark Mode (Ikon Bulan / Matahari) */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={isDarkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDarkMode ? 'Mode Terang' : 'Mode Gelap'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#191D2A] text-[#111111] dark:text-[#CDF22B] transition-colors hover:border-[#1E45FB] hover:bg-neutral-50 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB]"
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Tombol Hubungi Bantuan Desktop (#1E45FB + WhatsApp Icon + Teks Putih) */}
          <a
            href={helpWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex h-10 items-center gap-2 rounded-xl bg-[#1E45FB] px-4 text-sm font-bold text-white transition-all duration-150 hover:bg-[#1638D6] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB] focus-visible:ring-offset-2"
          >
            <WhatsAppIcon className="h-4 w-4 text-white" />
            <span>Hubungi Bantuan</span>
          </a>
        </div>
      </div>
    </header>
  );
}
