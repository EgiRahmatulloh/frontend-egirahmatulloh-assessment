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
    <section className="flex-1 bg-white rounded-2xl p-5 shadow-lg min-w-0">
      <header className="flex justify-between items-center mb-5 flex-wrap gap-y-2">
        <div className="text-base text-brand-subtext">
          Menampilkan {products.length} produk
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={onOpenFilters}
            className="lg:hidden flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg bg-white cursor-pointer hover:bg-gray-100"
            aria-label="Buka filter"
          >
            <Filter className="w-5 h-5" />
            <span>Filter</span>
          </button>
          <div className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg bg-white cursor-pointer">
            <span>Urutkan:</span>
            <span className="font-medium">Relevansi</span>
            <ArrowDown className="w-5 h-5" />
          </div>
        </div>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
        {products.map(product => (
          <ProductCard key={product.id} product={product} onSelect={onProductSelect} />
        ))}
        {products.length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-10">
                <p>Tidak ada produk yang cocok dengan filter Anda.</p>
                <p className="text-sm">Coba hapus beberapa filter.</p>
            </div>
        )}
      </div>
    </section>
  );
};

export default ProductGrid;
