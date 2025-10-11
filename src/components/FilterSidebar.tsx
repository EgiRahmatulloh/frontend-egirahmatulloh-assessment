import React from 'react';
import { FilterListIcon, CloseIcon } from './icons';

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

interface FilterOptionItem {
  name: string;
  count: number;
}

interface RatingOption {
  stars: number;
  count: number;
}

interface FilterOptions {
  categories: FilterOptionItem[];
  brands: FilterOptionItem[];
  ratings: RatingOption[];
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
  <div className="mb-5">
    <h3 className="text-sm font-semibold mb-2.5 text-brand-subtext">{title}</h3>
    {children}
  </div>
);

const CheckboxOption: React.FC<{ label: string; checked: boolean; onChange: () => void; children?: React.ReactNode }> = ({ label, checked, onChange, children }) => (
    <div className="flex items-center mb-2 cursor-pointer" onClick={onChange}>
        <input type="checkbox" checked={checked} readOnly className="mr-2 cursor-pointer accent-brand-primary" />
        <label className="text-sm cursor-pointer">{children || label}</label>
    </div>
);

const FilterSidebar: React.FC<FilterSidebarProps> = ({ filters, setFilters, options, onClearFilters, isOpen, onClose}) => {
    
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
    
  return (
    <>
    <div 
    className={`fixed inset-0 bg-black bg-opacity-50 z-30 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    onClick={onClose}
    aria-hidden="true"
    />
    
    <aside className={`fixed top-0 left-0 w-64 h-full bg-white shadow-lg p-5 z-40 transform transition-transform lg:transform-none lg:static lg:shadow-none lg:w-72 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      <div className='flex justify-between items-center mb-4'>
        <h2 className='text-lg font-semibold text-brand-text flex items-center gap-2'>
        <FilterListIcon className="w-5 h-5" />
        Filter Produk
      </h2>
      <button onClick={onClose} className="lg:hidden text-gray-500 hover:text-gray-800" aria-label="Tutup Sidebar">
        <CloseIcon className="w-6 h-6" />
      </button>
      </div>

      <div className="h-[calc(100%-4rem)] overflow-y-auto lg:h-auto lg:overflow-visible">
      <FilterGroup title="Kategori">
        {options.categories.map(cat => (
          <CheckboxOption 
            key={cat.name} 
            label={`${cat.name} (${cat.count})`}
            checked={filters.categories.includes(cat.name)}
            onChange={() => handleCategoryChange(cat.name)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Merek">
         {options.brands.map(brand => (
          <CheckboxOption 
            key={brand.name} 
            label={`${brand.name} (${brand.count})`}
            checked={filters.brands.includes(brand.name)}
            onChange={() => handleBrandChange(brand.name)}
          />
        ))}
      </FilterGroup>
      
      <FilterGroup title="Rentang Harga">
        <div className="flex gap-2 items-center">
            <input 
                type="number" 
                placeholder="Min" 
                className="w-20 p-1.5 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-brand-primary focus:outline-none"
                value={filters.price.min === null ? '' : filters.price.min?.toString()}
                onChange={e => handlePriceChange('min', e.target.value)}
            />
            <span>-</span>
             <input 
                type="number" 
                placeholder="Max" 
                className="w-20 p-1.5 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-brand-primary focus:outline-none"
                value={filters.price.max === null ? '' : filters.price.max?.toString()}
                onChange={e => handlePriceChange('max', e.target.value)}
            />
        </div>
      </FilterGroup>

      <FilterGroup title="Rating">
        {options.ratings.map(rating => (
            <CheckboxOption 
                key={rating.stars}
                label=""
                checked={filters.ratings.includes(rating.stars)}
                onChange={() => handleRatingChange(rating.stars)}
            >
                <span className="text-yellow-400">{'★'.repeat(rating.stars)}{'☆'.repeat(5 - rating.stars)}</span>
                <span className="ml-1 text-xs">({rating.count})</span>
            </CheckboxOption>
        ))}
      </FilterGroup>
      
      {activeFiltersCount > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-200">
              <h3 className="text-sm font-semibold mb-2.5 text-brand-subtext">Filter Aktif</h3>
              <div className="flex flex-wrap gap-2">
                {filters.categories.map(c => <div key={c} className="inline-flex items-center gap-1 bg-indigo-100 text-brand-primary px-2.5 py-1 rounded-full text-xs font-medium">{c} <CloseIcon className="w-3 h-3 cursor-pointer" onClick={() => handleCategoryChange(c)} /></div>)}
                {filters.brands.map(b => <div key={b} className="inline-flex items-center gap-1 bg-indigo-100 text-brand-primary px-2.5 py-1 rounded-full text-xs font-medium">{b} <CloseIcon className="w-3 h-3 cursor-pointer" onClick={() => handleBrandChange(b)} /></div>)}
                {filters.ratings.map(r => <div key={r} className="inline-flex items-center gap-1 bg-indigo-100 text-brand-primary px-2.5 py-1 rounded-full text-xs font-medium">{r}+ Bintang <CloseIcon className="w-3 h-3 cursor-pointer" onClick={() => handleRatingChange(r)} /></div>)}
              </div>
              <div className="text-xs text-red-500 cursor-pointer mt-3 hover:underline" onClick={onClearFilters}>Hapus Semua Filter</div>
          </div>
      )}
      </div>
    </aside>
    </>
  );
};

export default FilterSidebar;