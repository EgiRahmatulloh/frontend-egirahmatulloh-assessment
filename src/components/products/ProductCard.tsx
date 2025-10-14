
import React from 'react';
import type { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };
  
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    return (
        <>
            {'★'.repeat(fullStars)}
            {halfStar && '★'}
            {'☆'.repeat(emptyStars)}
        </>
    );
  };

  return (
    <div 
      className="rounded-xl overflow-hidden shadow-md transition-transform duration-300 ease-in-out hover:-translate-y-1 bg-white cursor-pointer"
      onClick={() => onSelect(product)}
      onKeyPress={(e) => e.key === 'Enter' && onSelect(product)}
      role="button"
      tabIndex={0}
      aria-label={`Lihat detail untuk ${product.name}`}
      >
      <img src={product.image} alt={product.name} className="w-full h-44 object-cover bg-gray-100" />
      <div className="p-4">
        <h3 className="text-base font-semibold mb-1 text-brand-text truncate">{product.name}</h3>
        <p className="text-lg font-bold text-indigo-600 mb-2">{formatCurrency(product.price)}</p>
        <div className="flex items-center gap-1.5">
          <span className="text-yellow-400 text-sm">
            {renderStars(product.rating)}
          </span>
          <span className="text-xs text-gray-500">({product.reviewCount})</span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
