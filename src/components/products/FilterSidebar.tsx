import React from 'react';
import { Filter, X, Check } from 'lucide-react';
import type { FilterOptions } from '../../types';

interface PriceRange {
  min: number | null;
  max: number | null;
}

interface Filters {
  categories: string[];
  brands: string[];
  price: PriceRange;
  ratings: number[];
}

interface FilterSidebarProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  options: FilterOptions;
  onClearFilters: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const FilterGroup: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-6">
    <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{title}</h3>
    <div className="mt-3 space-y-2.5">
      {children}
    </div>
  </div>
);

const CheckboxOption: React.FC<{ label: string; checked: boolean; onChange: () => void; children?: React.ReactNode }> = ({ label, checked, onChange, children }) => (
  <button
    type="button"
    onClick={onChange}
    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition-all ${
      checked
        ? 'border-indigo-200 bg-indigo-50 text-indigo-600 shadow-sm'
        : 'border-transparent text-slate-600 hover:border-indigo-100 hover:bg-indigo-50/60'
    }`}
  >
    <span
      className={`flex h-4 w-4 items-center justify-center rounded border text-[0] ${
        checked ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-gray-300 bg-white text-transparent'
      }`}
    >
      <Check className="h-3 w-3 text-current" />
    </span>
    <span className="flex-1">{children || label}</span>
  </button>
);

const FilterSidebar: React.FC<FilterSidebarProps> = ({ filters, setFilters, options, onClearFilters, isOpen, onClose }) => {
  const handleCategoryChange = (category: string) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const handleBrandChange = (brand: string) => {
    setFilters(prev => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter(b => b !== brand)
        : [...prev.brands, brand]
    }));
  };

  const handleRatingChange = (rating: number) => {
    setFilters(prev => ({
      ...prev,
      ratings: prev.ratings.includes(rating)
        ? prev.ratings.filter(r => r !== rating)
        : [...prev.ratings, rating]
    }));
  };

  const handlePriceChange = (field: 'min' | 'max', value: string) => {
    const numValue = value === '' ? null : parseInt(value, 10);
    setFilters(prev => ({
      ...prev,
      price: { ...prev.price, [field]: numValue }
    }));
  };

  const activeFiltersCount = filters.categories.length + filters.brands.length + filters.ratings.length;
  const fullStar = '\u2605';
  const emptyStar = '\u2606';

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-black/30 backdrop-blur-sm transition-opacity duration-200 lg:hidden ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed top-0 left-0 z-40 h-full w-72 transform bg-white shadow-xl transition-transform duration-300 lg:relative lg:h-auto lg:w-72 lg:translate-x-0 lg:shadow-none ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-full flex-col overflow-hidden lg:sticky lg:top-28 lg:rounded-3xl lg:border lg:border-gray-100 lg:bg-white lg:p-6 lg:shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 lg:border-none lg:px-0 lg:py-0">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                <Filter className="h-4 w-4" />
              </span>
              Filter Produk
            </h2>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
              aria-label="Tutup Sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 lg:mt-6 lg:overflow-visible lg:px-0 lg:py-0">
            <FilterGroup title="Kategori">
              {options.categories.map(category => (
                <CheckboxOption
                  key={category.name}
                  label={category.name}
                  checked={filters.categories.includes(category.name)}
                  onChange={() => handleCategoryChange(category.name)}
                />
              ))}
            </FilterGroup>

            <FilterGroup title="Merek">
              {options.brands.map(brand => (
                <CheckboxOption
                  key={brand.name}
                  label={brand.name}
                  checked={filters.brands.includes(brand.name)}
                  onChange={() => handleBrandChange(brand.name)}
                />
              ))}
            </FilterGroup>

            <FilterGroup title="Rentang Harga">
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder="Min"
                  className="w-24 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-slate-600 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  value={filters.price.min === null ? '' : filters.price.min?.toString()}
                  onChange={event => handlePriceChange('min', event.target.value)}
                />
                <span className="text-sm text-slate-400">-</span>
                <input
                  type="number"
                  placeholder="Maks"
                  className="w-24 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-slate-600 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  value={filters.price.max === null ? '' : filters.price.max?.toString()}
                  onChange={event => handlePriceChange('max', event.target.value)}
                />
              </div>
            </FilterGroup>

            <FilterGroup title="Rating">
              {options.ratings.map(rating => (
                <CheckboxOption
                  key={rating.stars}
                  label={`${rating.stars}+ Bintang`}
                  checked={filters.ratings.includes(rating.stars)}
                  onChange={() => handleRatingChange(rating.stars)}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-semibold text-amber-400">
                      {fullStar.repeat(rating.stars)}
                      <span className="text-amber-200">{emptyStar.repeat(5 - rating.stars)}</span>
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {rating.stars}+ Bintang
                    </span>
                  </span>
                </CheckboxOption>
              ))}
            </FilterGroup>
          </div>

          {activeFiltersCount > 0 && (
            <div className="border-t border-gray-100 px-6 py-4 lg:border-none lg:px-0 lg:pt-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Filter Aktif</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {filters.categories.map(category => (
                  <button
                    type="button"
                    key={category}
                    onClick={() => handleCategoryChange(category)}
                    className="flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-200"
                  >
                    {category}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                {filters.brands.map(brand => (
                  <button
                    type="button"
                    key={brand}
                    onClick={() => handleBrandChange(brand)}
                    className="flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-200"
                  >
                    {brand}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                {filters.ratings.map(rating => (
                  <button
                    type="button"
                    key={rating}
                    onClick={() => handleRatingChange(rating)}
                    className="flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-200"
                  >
                    {rating}+ Bintang
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 underline-offset-4 hover:underline"
                onClick={onClearFilters}
              >
                Hapus Semua Filter
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default FilterSidebar;
