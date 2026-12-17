import { Lock, MessageCircle } from 'lucide-react';
import type { StoreSettings } from '../types/store.ts';
import { buildWhatsAppUrl } from '../utils/format.ts';
import type { ActivePage } from './Navbar.tsx';

interface FooterProps {
  settings: StoreSettings;
  productCount: number;
  onNavigate: (page: ActivePage) => void;
}

export function Footer({ settings, productCount, onNavigate }: FooterProps) {
  const csUrl = settings.adminWhatsapp
    ? buildWhatsAppUrl(
        settings.adminWhatsapp,
        'Halo Admin MansyrStoree, saya ingin bertanya mengenai layanan produk digital.'
      )
    : null;

  return (
    <footer className="bg-[#1E45FB] text-white">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Brand Identity */}
          <div className="md:col-span-5">
            <p className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-white">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5">
                <img
                  src="/assets/aistudio/Mansyr_Storeee_Bubble_Logo_e915d850.png"
                  alt="Logo MansyrStoree"
                  className="h-full w-full object-contain select-none"
                />
              </span>
              <span>
                Mansyr<span className="text-[#CDF22B]">Storee</span>
              </span>
            </p>
            <p className="mt-2 inline-block rounded-lg bg-[#CDF22B] px-2.5 py-1 text-xs font-extrabold text-[#111111]">
              {settings.tagline}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/85">
              Toko digital profesional yang menyediakan {productCount} produk akun premium, layanan AI, aplikasi editing, streaming, musik, dan produktivitas dengan harga transparan serta garansi jelas.
            </p>
          </div>

          {/* Menu Links */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-extrabold tracking-wider text-[#CDF22B]">Navigasi Toko</h3>
            <ul className="mt-3 space-y-2 text-sm font-medium text-white/90">
              <li>
                <button type="button" onClick={() => onNavigate('products')} className="hover:text-[#CDF22B]">
                  Semua Produk
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('categories')} className="hover:text-[#CDF22B]">
                  Kategori
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('how-to-order')} className="hover:text-[#CDF22B]">
                  Cara Order
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('help')} className="hover:text-[#CDF22B]">
                  Bantuan &amp; FAQ
                </button>
              </li>
            </ul>
          </div>

          {/* CS & Admin Access */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-extrabold tracking-wider text-[#CDF22B]">Layanan &amp; Pengelola</h3>
            {csUrl ? (
              <a
                href={csUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CDF22B] px-4 py-2.5 text-xs font-extrabold text-[#111111] transition-colors hover:bg-[#BFE322]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Customer Service WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('help')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CDF22B] px-4 py-2.5 text-xs font-extrabold text-[#111111] transition-colors hover:bg-[#BFE322]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Pusat Bantuan</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:border-[#CDF22B] hover:bg-white/20"
            >
              <Lock className="h-3.5 w-3.5 text-[#CDF22B]" />
              <span>Dashboard Admin</span>
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/20 pt-6 text-xs text-white/80 sm:flex-row">
          <p>© {new Date().getFullYear()} MansyrStoree — Premium Account &amp; Digital Service.</p>
          <p>Seluruh harga dalam mata uang Rupiah (IDR).</p>
        </div>
      </div>
    </footer>
  );
}
