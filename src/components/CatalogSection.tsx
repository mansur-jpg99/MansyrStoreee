import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
import type { CategoryItem, Product } from '../types/store.ts';
import { getMinPrice } from '../utils/format.ts';
import { ProductCard } from './ProductCard.tsx';

export type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
export type PriceRangeFilter = 'all' | 'under_10k' | '10k_to_25k' | 'above_25k';

interface CatalogSectionProps {
  products: Product[];
  categories: CategoryItem[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  priceFilter: PriceRangeFilter;
  onPriceFilterChange: (filter: PriceRangeFilter) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (product: Product) => void;
  onCopySuccess: (productName: string) => void;
}

export function CatalogSection({
  products,
  categories,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  priceFilter,
  onPriceFilterChange,
  sortBy,
  onSortChange,
  onSelectProduct,
  onCopySuccess,
}: CatalogSectionProps) {
  const filteredProducts = products
    .filter((product) => {
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const matchName = product.name.toLowerCase().includes(q);
        const matchCategory = product.category.toLowerCase().includes(q);
        const matchDesc = product.description.toLowerCase().includes(q);
        if (!matchName && !matchCategory && !matchDesc) return false;
      }

      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }

      const minPrice = getMinPrice(product);
      if (priceFilter === 'under_10k' && minPrice >= 10000) return false;
      if (priceFilter === '10k_to_25k' && (minPrice < 10000 || minPrice > 25000)) return false;
      if (priceFilter === 'above_25k' && minPrice <= 25000) return false;

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return getMinPrice(a) - getMinPrice(b);
      if (sortBy === 'price_desc') return getMinPrice(b) - getMinPrice(a);
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name, 'id');
      return b.createdAt - a.createdAt;
    });

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'all' || priceFilter !== 'all';

  const resetFilters = () => {
    onSearchChange('');
    onCategoryChange('all');
    onPriceFilterChange('all');
    onSortChange('newest');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-7 sm:py-9 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-block rounded-lg bg-[#CDF22B] px-2.5 py-1 text-xs font-extrabold text-[#111111]">
            MansyrStoree
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#111111] dark:text-white sm:text-3xl">
            Katalog Produk Digital
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
            Menampilkan <span className="font-mono font-bold text-[#1E45FB] dark:text-[#CDF22B] tabular-nums">{filteredProducts.length}</span> dari{' '}
            <span className="font-mono font-bold text-[#111111] dark:text-white tabular-nums">{products.length}</span> produk digital terverifikasi.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari produk (Canva, Netflix...)"
              aria-label="Cari produk berdasarkan nama"
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] py-2.5 pl-10 pr-3.5 text-sm text-[#111111] dark:text-white placeholder-neutral-400 focus:border-[#1E45FB] focus:outline-none focus:ring-1 focus:ring-[#1E45FB]"
            />
          </div>

          <div className="relative">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E45FB] dark:text-[#CDF22B]" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Urutkan produk"
              className="w-full appearance-none rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] py-2.5 pl-10 pr-8 text-sm font-medium text-[#111111] dark:text-white focus:border-[#1E45FB] focus:outline-none focus:ring-1 focus:ring-[#1E45FB] sm:w-auto"
            >
              <option value="newest">Produk Terbaru</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
              <option value="name_asc">Nama A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category & Price Filters */}
      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter kategori">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#1E45FB] text-white'
                : 'border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] text-[#111111] dark:text-neutral-200 hover:border-[#1E45FB]'
            }`}
          >
            Semua Kategori
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.name)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.name
                  ? 'bg-[#1E45FB] text-white'
                  : 'border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] text-[#111111] dark:text-neutral-200 hover:border-[#1E45FB]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Price Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#1E45FB] dark:text-[#CDF22B]" />
            <span>Harga:</span>
          </span>
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'under_10k', label: '< Rp10.000' },
              { id: '10k_to_25k', label: 'Rp10rb - Rp25rb' },
              { id: 'above_25k', label: '> Rp25.000' },
            ] as { id: PriceRangeFilter; label: string }[]
          ).map((pf) => (
            <button
              key={pf.id}
              type="button"
              onClick={() => onPriceFilterChange(pf.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                priceFilter === pf.id
                  ? 'bg-[#CDF22B] text-[#111111]'
                  : 'border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141824] text-[#111111] dark:text-neutral-200 hover:border-[#1E45FB]'
              }`}
            >
              {pf.label}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141824] px-6 py-14 text-center">
          <h3 className="text-base font-extrabold text-[#111111] dark:text-white">Produk Tidak Ditemukan</h3>
          <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
            Tidak ada produk yang sesuai dengan kata kunci atau filter harga yang dipilih.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-xl bg-[#1E45FB] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1638D6]"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onCopySuccess={onCopySuccess}
            />
          ))}
        </div>
      )}
    </section>
  );
}
