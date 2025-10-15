import React from 'react';
import ProductCard from './ProductCard';
import { ArrowDown, Filter } from 'lucide-react';
import type { Product } from '../../types';

interface ProductGridProps {
  products: Product[];
  onOpenFilters: () => void;
  onProductSelect: (product: Product) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({ products, onOpenFilters, onProductSelect }) => {
  return (
    <section className="min-w-0 flex-1 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
          Menampilkan {products.length} produk
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenFilters}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 lg:hidden"
            aria-label="Buka filter"
          >
            <Filter className="h-4 w-4" />
            <span>Filter</span>
          </button>
          <div className="hidden items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600 sm:flex">
            <span>Urutkan</span>
            <span className="font-semibold text-slate-700">Relevansi</span>
            <ArrowDown className="h-4 w-4" />
          </div>
        </div>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {products.map(product => (
          <ProductCard key={product.id} product={product} onSelect={onProductSelect} />
        ))}
        {products.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-gray-50 py-16 text-center text-slate-500">
            <p className="text-sm font-semibold text-slate-600">Produk tidak ditemukan</p>
            <p className="text-xs text-slate-400">Coba ubah kata kunci atau hapus beberapa filter yang aktif.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductGrid;
