import { Check, CheckCircle2, Copy, ShieldCheck, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types/store.ts';
import { formatPriceRange } from '../utils/format.ts';
import { ProductIcon } from './ProductIcon.tsx';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onCopySuccess?: (productName: string) => void;
}

export function ProductCard({ product, onSelect, onCopySuccess }: ProductCardProps) {
  const [copied, setCopied] = useState(false);
  const isAvailable = product.status === 'available';

  const handleCopyName = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(product.name);
      setCopied(true);
      onCopySuccess?.(product.name);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard ignored
    }
  };

  return (
    <article
      onClick={() => onSelect(product)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Lihat detail ${product.name}`}
      className="group relative flex flex-col justify-between rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1E45FB] hover:ring-2 hover:ring-[#CDF22B] hover:shadow-lg hover:shadow-[#1E45FB]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB] cursor-pointer"
    >
      <div>
        {/* Header Row: Icon + Lime Promo Badge / Copy Button */}
        <div className="flex items-start justify-between gap-3">
          <ProductIcon
            iconKey={product.iconKey}
            productId={product.id}
            productName={product.name}
            category={product.category}
            size="md"
          />

          <div className="flex items-center gap-2">
            {product.badge && (
              <span className="rounded-lg bg-[#CDF22B] px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-[#111111] whitespace-nowrap">
                {product.badge}
              </span>
            )}
            <button
              type="button"
              onClick={handleCopyName}
              title={`Salin nama ${product.name}`}
              aria-label={`Salin nama ${product.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1B2030] text-neutral-600 dark:text-neutral-300 transition-colors hover:border-[#1E45FB] hover:bg-[#CDF22B]/30 hover:text-[#111111] dark:hover:text-[#CDF22B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E45FB]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#1E45FB] dark:text-[#CDF22B]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Clean Unboxed Metadata */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.accountInfo}</span>
        </div>

        {/* Product Title */}
        <h3 className="mt-1.5 text-base font-extrabold tracking-tight text-[#111111] dark:text-white group-hover:text-[#1E45FB] dark:group-hover:text-[#CDF22B] transition-colors">
          {product.name}
        </h3>

        {/* Description */}
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          {product.description}
        </p>

        {/* Warranty & Availability Line */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#111111] dark:text-neutral-200">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1E45FB] dark:text-[#CDF22B] shrink-0" />
            <span className="line-clamp-1">{product.warranty}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${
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
      </div>

      {/* Price & CTA Baseline */}
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-neutral-100 dark:border-neutral-800 pt-4">
        <div>
          <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            {product.packages.length} pilihan paket
          </p>
          <p className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-[#1E45FB] dark:text-[#CDF22B]">
            {formatPriceRange(product)}
          </p>
        </div>

        <span className="inline-flex items-center justify-center rounded-xl bg-[#CDF22B] px-3.5 py-2 text-xs font-bold text-[#111111] transition-colors group-hover:bg-[#1E45FB] group-hover:text-white whitespace-nowrap shrink-0">
          Pilih Paket
        </span>
      </div>
    </article>
  );
}
