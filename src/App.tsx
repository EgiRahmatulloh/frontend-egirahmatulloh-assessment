import React, { useState, useMemo } from 'react';
import Navbar from './components/Navbar';
import Header from './components/Header';
import FilterSidebar from './components/FilterSidebar';
import ProductGrid from './components/ProductGrid';
import ProductDetail from './components/ProductDetail';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import Payment from './components/Payment';
import Confirmation from './components/Confirmation';
import { initialProducts, filterOptions, addresses, deliveryOptions } from './components/product';

import type { Product, CartItem } from './types';

interface FilterState {
  categories: string[];
  brands: string[];
  price: { min: number | null; max: number | null };
  ratings: number[];
}

const App: React.FC = () => {
  const [products] = useState<Product[]>(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => initialProducts.slice(0,3).map((p, i) => ({...p, quantity: i === 1 ? 2 : 1})));
  type View = 'list' | 'detail' | 'cart' | 'checkout' | 'payment' | 'confirmation';
  const [view, setView] = useState<View>('list');
  const [orderId, setOrderId] = useState<string | null>(null);

  const [selectedAddressId, setSelectedAddressId] = useState<string | undefined>(addresses.find(a => a.isDefault)?.id);
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string>(deliveryOptions[0].id);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('pay1');

  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    brands: [],
    price: { min: null, max: null },
    ratings: [],
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const { categories, brands, ratings } = filters;

      const categoryMatch = categories.length === 0 || categories.includes(product.category);
      const brandMatch = brands.length === 0 || brands.includes(product.brand);
      const ratingMatch = ratings.length === 0 || ratings.some((r: number) => product.rating >= r && product.rating < r + 1);

      const minPriceMatch = filters.price.min === null || product.price >= filters.price.min;
      const maxPriceMatch = filters.price.max === null || product.price <= filters.price.max;

      return categoryMatch && brandMatch && ratingMatch && minPriceMatch && maxPriceMatch;
    });
  }, [products, filters]);
  
  const handleClearFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      price: { min: null, max: null },
      ratings: [],    });
  };

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setView('detail');
    window.scrollTo(0, 0);
  };
  
  const handleBackToList = () => {
    setSelectedProduct(null);
    setView('list');
  };

  const handleBackToHome = () => {
    setSelectedProduct(null);
    setView('list');
  };

  const handleAddToCart = (productToAdd: Product) => {
    setCart(prevCart => {
      const existingProduct = prevCart.find(item => item.id === productToAdd.id);
      if (existingProduct) {
        return prevCart.map(item =>
          item.id === productToAdd.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...productToAdd, quantity: 1 }];
    });
    alert(`${productToAdd.name} berhasil ditambahkan ke keranjang!`);
  };

  const handleShowCart = () => {
    setView('cart');
  };

  const handleGoToCheckout = () => {
    setView('checkout');
  };
  
  const handleGoToPayment = () => {
    setView('payment');
  }
  
  const handleBackToCheckout = () => {
    setView('checkout');
  }

  const handlePaymentSuccess = () => {
    const newOrderId = `SHP-${Date.now()}`;
    setOrderId(newOrderId);
    setCart([]);
    setView('confirmation');
    window.scrollTo(0, 0);
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const renderContent = () => {
    switch (view) {
      case 'detail':
        return selectedProduct ? <ProductDetail product={selectedProduct} onBack={handleBackToList} onAddToCart={handleAddToCart} /> : null;
      case 'cart':
        return <Cart cartItems={cart} setCart={setCart} onBackToShopping={handleBackToList} onGoToCheckout={handleGoToCheckout} />;
      case 'checkout':
        return <Checkout 
                  cartItems={cart} 
                  onBackToCart={handleShowCart} 
                  onGoToPayment={handleGoToPayment}
                  selectedAddressId={selectedAddressId}
                  setSelectedAddressId={setSelectedAddressId}
                  selectedDeliveryId={selectedDeliveryId}
                  setSelectedDeliveryId={setSelectedDeliveryId}
                  selectedPaymentId={selectedPaymentId}
                  setSelectedPaymentId={setSelectedPaymentId}
                />;
      case 'payment':
        return <Payment 
                  cartItems={cart} 
                  onBackToCheckout={handleBackToCheckout}
                  onPaymentSuccess={handlePaymentSuccess}
                  selectedAddressId={selectedAddressId}
                  selectedDeliveryId={selectedDeliveryId}
                  selectedPaymentId={selectedPaymentId}
                />
      case 'confirmation':
        return <Confirmation 
                  orderId={orderId}
                  onBackToHome={handleBackToHome}
                  selectedAddressId={selectedAddressId}
                  selectedPaymentId={selectedPaymentId}
                />
      case 'list':
      default:
        return (
          <>
            <FilterSidebar 
              filters={filters} 
              setFilters={setFilters} 
              options={filterOptions}
              onClearFilters={handleClearFilters}
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
            />
            <ProductGrid 
              products={filteredProducts} 
              onOpenFilters={() => setIsSidebarOpen(true)}
              onProductSelect={handleProductSelect}
            />
          </>
        );
    }
  };

  return (
    <div className="bg-gray-50 font-sans text-brand-text min-h-screen">
      <main className="w-full min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
        <div className="absolute w-[400px] h-[400px] lg:w-[600px] lg:h-[600px] bg-blue-200 rounded-full -top-48 -left-48 filter blur-3xl z-0 opacity-40"></div>
        <div className="absolute w-[350px] h-[350px] lg:w-[500px] lg:h-[500px] bg-indigo-200 rounded-full -bottom-24 -right-24 filter blur-3xl z-0 opacity-20"></div>
        
        <div className="relative z-10 flex flex-col h-screen">
          <Navbar cartItemCount={view === 'confirmation' ? 0 : cartItemCount} onShowCart={handleShowCart} />
          <div className="flex-1 overflow-y-auto">
            {!['checkout', 'payment', 'confirmation'].includes(view) && <Header />}
            <div className="flex flex-col lg:flex-row gap-5 px-4 sm:px-6 lg:px-10 pb-10">
              {renderContent()}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;