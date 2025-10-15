import React from 'react';
import { Star } from 'lucide-react';
import type { Product } from '../../types';
import { formatCurrency } from '../../utils/currency';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const roundedRating = Math.min(5, Math.max(0, Math.round(product.rating ?? 0)));

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-gray-100 bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-within:ring-2 focus-within:ring-indigo-400">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative overflow-hidden rounded-2xl bg-gray-50"
        aria-label={`Lihat detail untuk ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-48 w-full rounded-2xl object-cover transition duration-300 group-hover:scale-105"
        />
      </button>

      <div className="flex flex-1 flex-col space-y-3 p-3">
        <div className="space-y-1">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-700">{product.name}</h3>
          <p className="text-lg font-bold text-indigo-600">{formatCurrency(product.price)}</p>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                className={`h-4 w-4 transition ${index < roundedRating ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-amber-200'}`}
                fill={index < roundedRating ? 'currentColor' : 'none'}
                strokeWidth={index < roundedRating ? 0 : 1.5}
              />
            ))}
          </div>
          <span className="font-medium text-slate-500">({product.reviewCount})</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-auto inline-flex items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Lihat Detail
        </button>
      </div>
    </article>
  );
};

export default ProductCard;
