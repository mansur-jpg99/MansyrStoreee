import {
  CircleHelp,
  ClipboardList,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { ADMIN_WHATSAPP_NUMBER, buildWhatsAppUrl } from '../utils/format.ts';
import type { ActivePage } from './Navbar.tsx';

interface MobileBottomNavProps {
  activePage: ActivePage | 'checkout';
  onNavigate: (page: ActivePage) => void;
  adminWhatsapp: string;
}

export function MobileBottomNav({
  activePage,
  onNavigate,
  adminWhatsapp,
}: MobileBottomNavProps) {
  const whatsappUrl = buildWhatsAppUrl(
    adminWhatsapp || ADMIN_WHATSAPP_NUMBER,
    'Halo Admin MansyrStoree! Saya ingin bertanya atau memesan produk digital.'
  );

  const navItems: {
    id: ActivePage;
    label: string;
    icon: typeof ShoppingBag;
    isActive: boolean;
  }[] = [
    {
      id: 'products',
      label: 'Produk',
      icon: ShoppingBag,
      isActive: activePage === 'products' || activePage === 'categories',
    },
    {
      id: 'how-to-order',
      label: 'Cara Order',
      icon: ClipboardList,
      isActive: activePage === 'how-to-order',
    },
    {
      id: 'help',
      label: 'FAQ',
      icon: CircleHelp,
      isActive: activePage === 'help',
    },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <nav
        aria-label="Navigasi bawah mobile"
        className="pointer-events-auto mx-auto grid max-w-md grid-cols-4 items-center gap-1 rounded-[20px] border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141824] px-2 py-2 shadow-[0_10px_30px_rgba(17,17,17,0.12)] transition-colors duration-200"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={item.isActive ? 'page' : undefined}
              className="group flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB]"
            >
              <span
                className={`flex h-9 w-12 items-center justify-center rounded-xl transition-all duration-150 ${
                  item.isActive
                    ? 'bg-[#CDF22B] text-[#111111] shadow-xs'
                    : 'bg-transparent text-neutral-700 dark:text-neutral-300 group-hover:bg-neutral-100 dark:group-hover:bg-white/10'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={item.isActive ? 2.4 : 2} />
              </span>
              <span
                className={`max-w-full truncate text-[11px] leading-tight transition-colors ${
                  item.isActive
                    ? 'font-bold text-[#111111] dark:text-[#CDF22B]'
                    : 'font-medium text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB]"
        >
          <span className="flex h-9 w-12 items-center justify-center rounded-xl bg-transparent text-neutral-700 dark:text-neutral-300 transition-colors group-hover:bg-[#1E45FB]/10 group-hover:text-[#1E45FB] dark:group-hover:text-[#CDF22B]">
            <MessageCircle className="h-[19px] w-[19px]" strokeWidth={2} />
          </span>
          <span className="max-w-full truncate text-[11px] font-medium leading-tight text-neutral-500 dark:text-neutral-400 group-hover:text-[#1E45FB] dark:group-hover:text-[#CDF22B]">
            WhatsApp
          </span>
        </a>
      </nav>
    </div>
  );
}
