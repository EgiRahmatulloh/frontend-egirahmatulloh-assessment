import React, { useState } from 'react';
import { ArrowLeftIcon, TrashIcon, ShoppingCartIcon, AddIcon, RemoveIcon, LockIcon } from './icons';
import CheckoutSteps from './CheckoutSteps';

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
  onGoToCheckout: () => void;
}

const Cart: React.FC<CartProps> = ({ cartItems, setCart, onBackToShopping, onGoToCheckout }) => {
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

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

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleApplyPromo = () => {
    if (promoCode.toUpperCase() === 'HEMAT10') {
        const newDiscount = subtotal * 0.1;
        setDiscount(newDiscount);
        alert('Kode promo HEMAT10 berhasil diterapkan!');
    } else {
        setDiscount(0);
        alert('Kode promo tidak valid.');
    }
  };

  const total = subtotal - discount;

  if (cartItems.length === 0) {
    return (
      <section className="flex-1 bg-white rounded-2xl p-8 shadow-lg text-center animate-fade-in w-full flex flex-col items-center justify-center">
        <ShoppingCartIcon className="w-24 h-24 text-gray-300 mb-6" />
        <h1 className="text-2xl font-bold text-brand-text mb-4">Keranjang Belanja Anda Kosong</h1>
        <p className="text-brand-subtext mb-6">Sepertinya Anda belum menambahkan produk apa pun.</p>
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
    <section className="flex-1 min-w-0 animate-fade-in w-full">
      <header className="mb-8">
          <h1 className="text-4xl font-bold text-brand-text mb-2">Keranjang Belanja</h1>
          <p className="text-lg text-brand-subtext">Kelola produk yang akan Anda beli.</p>
      </header>
      
      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <main className="lg:col-span-2 space-y-6">
          <CheckoutSteps currentStep="Keranjang" />
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-brand-text">Keranjang Saya ({cartItems.length})</h2>
            </div>
            <div className="space-y-4">
              {cartItems.map(item => (
                <div key={item.id} className="flex flex-col sm:flex-row items-center gap-4 py-4 border-b border-gray-200 last:border-b-0">
                  <img src={item.image} alt={item.name} className="w-28 h-28 object-cover rounded-lg bg-gray-100" />
                  <div className="flex-1">
                    <h2 className="font-semibold text-brand-text text-lg">{item.name}</h2>
                    <p className="text-sm text-brand-subtext mb-2">{formatCurrency(item.price)}</p>
                    <div className="flex items-center gap-3">
                      <button onClick={() => handleQuantityChange(item.id, item.quantity - 1)} className="w-8 h-8 rounded-full border flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors" aria-label="Kurangi kuantitas">
                        <RemoveIcon className="w-4 h-4" />
                      </button>
                      <span className="font-semibold w-6 text-center">{item.quantity}</span>
                      <button onClick={() => handleQuantityChange(item.id, item.quantity + 1)} className="w-8 h-8 rounded-full border flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors" aria-label="Tambah kuantitas">
                        <AddIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right self-end sm:self-center">
                    <p className="font-bold text-indigo-600 text-lg">{formatCurrency(item.price * item.quantity)}</p>
                    <button onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-700 mt-2 text-sm flex items-center gap-1" aria-label={`Hapus ${item.name} dari keranjang`}>
                      <TrashIcon className="w-4 h-4" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
        
        <aside className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-lg h-fit sticky top-6">
            <h2 className="text-xl font-semibold mb-5 pb-4 border-b border-gray-200 text-brand-text">Ringkasan Pesanan</h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-brand-subtext">Subtotal</span>
                <span className="font-medium text-brand-text">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-subtext">Pengiriman</span>
                <span className="font-medium text-brand-text">Gratis</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span className="text-brand-subtext">Diskon</span>
                  <span className="font-medium">-{formatCurrency(discount)}</span>
                </div>
              )}
            </div>
            <div className="border-t border-gray-200 my-4"></div>
            <div className="flex justify-between font-bold text-lg mb-4">
              <span className="text-brand-text">Total</span>
              <span className="text-indigo-600">{formatCurrency(total)}</span>
            </div>
            <div className="flex gap-2 mb-4">
              <input 
                type="text" 
                placeholder="Kode promo" 
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="flex-1 w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-indigo-600 focus:outline-none" 
              />
              <button onClick={handleApplyPromo} className="px-4 bg-gray-100 text-brand-text rounded-lg font-semibold hover:bg-gray-200 text-sm">Terapkan</button>
            </div>
            <button onClick={onGoToCheckout} className="w-full mt-2 bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-opacity-90 transition-all duration-300 flex items-center justify-center gap-2">
              <LockIcon className="w-5 h-5"/>
              Lanjut ke Checkout
            </button>
             <button onClick={onBackToShopping} className="w-full flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors mt-4">
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Lanjutkan Belanja</span>
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Cart;