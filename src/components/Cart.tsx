import React from 'react';
import { ArrowLeftIcon, TrashIcon } from './icons';

// From ProductDetail.tsx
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

interface CartItem extends Product {
  quantity: number;
}

interface CartProps {
  cartItems: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onBackToShopping: () => void;
}

const Cart: React.FC<CartProps> = ({ cartItems, setCart, onBackToShopping }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleQuantityChange = (productId: number, quantity: number) => {
    if (quantity < 1) {
      handleRemoveItem(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity: quantity } : item
      )
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <section className="flex-1 bg-white rounded-2xl p-8 shadow-lg text-center animate-fade-in w-full">
        <h1 className="text-2xl font-bold text-brand-text mb-4">Keranjang Belanja Anda Kosong</h1>
        <p className="text-brand-subtext mb-6">Sepertinya Anda belum menambahkan produk apa pun</p>
        <button
          onClick={onBackToShopping}
          className="bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-opacity-90 transition-all duration-300"
        >
          Mulai Belanja
        </button>
      </section>
    );
  }

  return (
    <section className="flex-1 bg-white rounded-2xl p-5 sm:p-8 shadow-lg min-w-0 animate-fade-in w-full">
      <div className="mb-6">
        <button onClick={onBackToShopping} className="flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors">
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Lanjutkan Belanja</span>
        </button>
      </div>
      
      <h1 className="text-3xl font-bold text-brand-text mb-6">Keranjang Belanja</h1>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map(item => (
            <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
              <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-md bg-gray-100" />
              <div className="flex-1">
                <h2 className="font-semibold text-brand-text">{item.name}</h2>
                <p className="text-sm text-brand-subtext">{formatCurrency(item.price)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button onClick={() => handleQuantityChange(item.id, item.quantity - 1)} className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-100">-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => handleQuantityChange(item.id, item.quantity + 1)} className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-100">+</button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-indigo-600">{formatCurrency(item.price * item.quantity)}</p>
                <button onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-700 mt-2" aria-label={`Hapus ${item.name} dari keranjang`}>
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="lg:col-span-1">
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-brand-text">Ringkasan Pesanan</h2>
            <div className="flex justify-between mb-2">
              <span className="text-brand-subtext">Subtotal</span>
              <span className="font-medium text-brand-text">{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-brand-subtext">Pengiriman</span>
              <span className="font-medium text-brand-text">Gratis</span>
            </div>
            <div className="border-t my-4"></div>
            <div className="flex justify-between font-bold text-lg">
              <span className="text-brand-text">Total</span>
              <span className="text-indigo-600">{formatCurrency(total)}</span>
            </div>
            <button className="w-full mt-6 bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-opacity-90 transition-all duration-300">
              Lanjut ke Checkout
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Cart;