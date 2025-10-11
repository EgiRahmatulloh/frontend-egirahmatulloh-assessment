import React from 'react';
import { ArrowLeftIcon, ShoppingCartIcon } from './icons';

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  rating: number;
  reviewCount: number;
  category: string;
  brand: string;
  description: string;
}

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ product, onBack, onAddToCart }) => {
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
    <section className="flex-1 bg-white rounded-2xl p-5 sm:p-8 shadow-lg min-w-0 animate-fade-in w-full">
      <div className="mb-6">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors">
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Kembali ke Produk</span>
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <img src={product.image.replace('w=300&h=180', 'w=600&h=400')} alt={product.name} className="w-full h-auto object-cover rounded-lg shadow-md bg-gray-100" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-indigo-600">{product.category}</span>
          <h1 className="text-3xl font-bold text-brand-text mt-1 mb-3">{product.name}</h1>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1.5">
              <span className="text-yellow-400 text-lg">
                {renderStars(product.rating)}
              </span>
              <span className="text-base font-medium">{product.rating}</span>
            </div>
            <span className="text-sm text-gray-500">({product.reviewCount} ulasan)</span>
          </div>
          <p className="text-brand-subtext text-base leading-relaxed mb-6">{product.description}</p>
          
          <div className="mt-auto">
            <p className="text-3xl font-extrabold text-indigo-600 mb-5">{formatCurrency(product.price)}</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onAddToCart(product)}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-opacity-90 transition-all duration-300"
              >
                <ShoppingCartIcon className="w-5 h-5" />
                <span>Tambah ke Keranjang</span>
              </button>
              <button className="flex-1 bg-transparent border-2 border-indigo-600 text-indigo-600 font-semibold py-3 px-6 rounded-lg hover:bg-indigo-50 transition-all duration-300">
                Beli Sekarang
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetail;