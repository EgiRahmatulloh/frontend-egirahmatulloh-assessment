import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Navbar from './components/layout/Navbar';
import Header from './components/layout/Header';
import FilterSidebar from './components/products/FilterSidebar';
import ProductGrid from './components/products/ProductGrid';
import ProductDetail from './components/products/ProductDetail';
import Cart from './components/cart/Cart';
import Checkout from './components/cart/Checkout';
import Payment from './components/cart/Payment';
import Confirmation from './components/cart/Confirmation';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import OrderHistory from './components/orders/OrderHistory';
import AdminDashboard from './components/admin/AdminDashboard';
import Profile from './components/profile/Profile';
import OrderDetail from './components/orders/OrderDetail';
import { filterOptions, deliveryOptions } from './components/products/data';

import type { Product, CartItem, User, Address } from './types';

interface FilterState {
  categories: string[];
  brands: string[];
  price: { min: number | null; max: number | null };
  ratings: number[];
}

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  type View = 'list' | 'detail' | 'cart' | 'checkout' | 'payment' | 'confirmation' | 'login' | 'register' | 'orderHistory' | 'admin' | 'profile' | 'orderDetail';
  const [view, setView] = useState<View>('list');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchProducts = useCallback(async (query: string = '') => {
    try {
      const url = query
        ? `http://localhost:3000/api/products/search?query=${encodeURIComponent(query)}`
        : 'http://localhost:3000/api/products';
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Gagal mengambil data produk dari server');
      }
      const data: Product[] = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Gagal mengambil data produk:", error);
    }
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchProducts(searchQuery);
    }, 300); // Debounce for 300ms

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery, fetchProducts]);

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await fetch('http://localhost:3000/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          if (response.ok) {
            const user = await response.json();
            setCurrentUser(user);
            fetchCart(); // Fetch cart after user is verified
            fetchAddresses();
          } else {
            localStorage.removeItem('token');
          }
        } catch (error) {
          console.error('Session verification failed:', error);
          localStorage.removeItem('token');
        }
      }
    };

    verifyUser();
  }, []);

  const fetchCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) return; // No user logged in

    try {
      const response = await fetch('http://localhost:3000/api/cart', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const cartData = await response.json();
        setCart(cartData);
      }
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  const fetchAddresses = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch('http://localhost:3000/api/addresses', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const addressData = await response.json();
        setAddresses(addressData);
      }
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
    }
  };

  const [selectedAddressId, setSelectedAddressId] = useState<string | undefined>(undefined);
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string>(deliveryOptions[0].id);

  useEffect(() => {
    if (addresses.length > 0) {
      const defaultAddress = addresses.find(a => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddress.id);
    }
  }, [addresses]);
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

  const handleAddToCart = async (productToAdd: Product) => {
    if (!currentUser) {
      setView('login');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) return; // Should not happen if currentUser exists

    try {
      const response = await fetch('http://localhost:3000/api/cart/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: productToAdd.id, quantity: 1 }),
      });

      if (response.ok) {
        const updatedCart = await response.json();
        setCart(updatedCart);
        alert(`${productToAdd.name} berhasil ditambahkan ke keranjang!`);
      } else {
        alert('Gagal menambahkan produk ke keranjang.');
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Terjadi kesalahan saat menambahkan ke keranjang.');
    }
  };

  const handleUpdateCartQuantity = async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(itemId);
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:3000/api/cart/items/${itemId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ quantity }),
        }
      );
      if (response.ok) {
        const updatedCart = await response.json();
        setCart(updatedCart);
      } else {
        alert('Gagal memperbarui kuantitas produk.');
      }
    } catch (error) {
      console.error('Failed to update cart quantity:', error);
    }
  };

  const handleRemoveFromCart = async (itemId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:3000/api/cart/items/${itemId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      if (response.ok) {
        const updatedCart = await response.json();
        setCart(updatedCart);
      } else {
        alert('Gagal menghapus produk dari keranjang.');
      }
    } catch (error) {
      console.error('Failed to remove from cart:', error);
    }
  };

  const handleShowCart = () => {
    if (!currentUser) {
      setView('login');
      return;
    }
    setView('cart');
  };
  
  const handleShowOrderHistory = () => {
    setView('orderHistory');
  };

  const handleShowOrderDetail = (order: any) => {
    setSelectedOrder(order);
    setView('orderDetail');
  };

  const handleShowProfile = () => {
    setView('profile');
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  const handleCreateAddress = async (addressData: Omit<Address, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch('http://localhost:3000/api/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(addressData),
      });

      if (response.ok) {
        fetchAddresses(); // Refetch addresses to get the new one
      } else {
        alert('Gagal menyimpan alamat baru.');
      }
    } catch (error) {
      console.error('Failed to create address:', error);
      alert('Terjadi kesalahan saat menyimpan alamat.');
    }
  };

  const handleUpdateAddress = async (addressId: string, addressData: Partial<Address>) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:3000/api/addresses/${addressId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(addressData),
      });

      if (response.ok) {
        fetchAddresses(); // Refetch to update the list
      } else {
        alert('Gagal memperbarui alamat.');
      }
    } catch (error) {
      console.error('Failed to update address:', error);
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    if (!window.confirm('Apakah Anda yakin ingin menghapus alamat ini?')) return;

    try {
      const response = await fetch(`http://localhost:3000/api/addresses/${addressId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchAddresses(); // Refetch to update the list
      } else {
        alert('Gagal menghapus alamat.');
      }
    } catch (error) {
      console.error('Failed to delete address:', error);
    }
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

  const handlePlaceOrder = async () => {
    const token = localStorage.getItem('token');
    if (!token || !selectedAddressId || !selectedDeliveryId) {
      alert("Informasi tidak lengkap untuk membuat pesanan.");
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ selectedAddressId, selectedDeliveryId }),
      });

      if (response.ok) {
        const newOrder = await response.json();
        setCart([]); // Clear local cart
        setOrderId(newOrder.id);
        setView('confirmation');
        window.scrollTo(0, 0);
      } else {
        alert('Gagal membuat pesanan.');
      }
    } catch (error) {
      console.error('Failed to place order:', error);
      alert('Terjadi kesalahan saat membuat pesanan.');
    }
  };
  
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    fetchCart(); // Fetch cart on successful login
    fetchAddresses();
    setView(user.role === 'ADMIN' ? 'admin' : 'list');
  };
  
  const handleRegisterSuccess = () => {
    setView('login');
  };
  
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('token');
    setCart([]); // Clear cart state on logout
    setAddresses([]); // Clear addresses state on logout
    setView('list');
  };

  const handleAuthClick = () => {
    if (currentUser) {
        handleLogout();
    } else {
        setView('login');
    }
  }
  
  const handleSwitchToRegister = () => setView('register');
  const handleSwitchToLogin = () => setView('login');

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const renderContent = () => {
    switch (view) {
      case 'admin':
        return <AdminDashboard onLogout={handleLogout} />;
      case 'login':
        return <Login onLoginSuccess={handleLoginSuccess} onSwitchToRegister={handleSwitchToRegister} onBackToHome={handleBackToList} />;
      case 'register':
        return <Register onRegisterSuccess={handleRegisterSuccess} onSwitchToLogin={handleSwitchToLogin} onBackToHome={handleBackToList} />;
      case 'detail':
        return selectedProduct ? <ProductDetail product={selectedProduct} onBack={handleBackToList} onAddToCart={handleAddToCart} /> : null;
      case 'cart':
        return <Cart 
                  cartItems={cart} 
                  onUpdateQuantity={handleUpdateCartQuantity}
                  onRemoveItem={handleRemoveFromCart}
                  onBackToShopping={handleBackToList} 
                  onGoToCheckout={handleGoToCheckout} 
                />;
      case 'checkout':
        return <Checkout 
                  cartItems={cart} 
                  addresses={addresses}
                  onCreateAddress={handleCreateAddress}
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
                  onPlaceOrder={handlePlaceOrder}
                  addresses={addresses}
                  selectedAddressId={selectedAddressId}
                  selectedDeliveryId={selectedDeliveryId}
                  selectedPaymentId={selectedPaymentId}
                />
      case 'confirmation':
        return <Confirmation 
                  orderId={orderId}
                  onBackToHome={handleBackToHome}
                  onShowOrderHistory={handleShowOrderHistory}
                  addresses={addresses}
                  selectedAddressId={selectedAddressId}
                  selectedPaymentId={selectedPaymentId}
                />
      case 'orderHistory':
        return <OrderHistory onShowDetail={handleShowOrderDetail} />;
      case 'profile':
        return currentUser ? <Profile 
                          currentUser={currentUser} 
                          onProfileUpdate={handleProfileUpdate} 
                          onBack={handleBackToList} 
                          addresses={addresses}
                          onCreateAddress={handleCreateAddress}
                          onUpdateAddress={handleUpdateAddress}
                          onDeleteAddress={handleDeleteAddress}
                        /> : null;
      case 'orderDetail':
        return selectedOrder ? <OrderDetail order={selectedOrder} onBack={() => setView('orderHistory')} /> : null;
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

  const noScrollViews = ['login', 'register', 'confirmation'];
  const isNoScrollView = noScrollViews.includes(view);
  
  if (view === 'admin') {
    return (
      <div className="h-screen bg-gray-50 font-sans text-brand-text">
        {renderContent()}
      </div>
    );
  }

  return (
    <div className={`bg-gray-50 font-sans text-brand-text ${isNoScrollView ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
      <main className={`w-full bg-gradient-to-br from-gray-100 to-gray-200 relative ${isNoScrollView ? 'h-full' : 'min-h-screen overflow-hidden'}`}>
        <div className="absolute w-[400px] h-[400px] lg:w-[600px] lg:h-[600px] bg-blue-200 rounded-full -top-48 -left-48 filter blur-3xl z-0 opacity-40"></div>
        <div className="absolute w-[350px] h-[350px] lg:w-[500px] lg:h-[500px] bg-indigo-200 rounded-full -bottom-24 -right-24 filter blur-3xl z-0 opacity-20"></div>
        
        <div className={`relative z-10 flex flex-col ${isNoScrollView ? 'h-full' : 'h-screen'}`}>
          {!['login', 'register'].includes(view) && (
            <Navbar 
              cartItemCount={view === 'confirmation' ? 0 : cartItemCount} 
              onShowCart={handleShowCart}
              currentUser={currentUser}
              onAuthClick={handleAuthClick}
              onShowOrders={handleShowOrderHistory}
              onShowProfile={handleShowProfile}
            />
          )}
          <div className={`flex-1 ${noScrollViews.includes(view) ? 'overflow-y-hidden' : 'overflow-y-auto'}`}>
            {!['checkout', 'payment', 'confirmation', 'login', 'register', 'orderHistory'].includes(view) && <Header onSearch={handleSearch} />}
            <div className={`flex flex-col lg:flex-row gap-5 ${!['login', 'register'].includes(view) ? 'px-4 sm:px-6 lg:px-10 pb-10' : ''} ${isNoScrollView ? 'h-full' : ''}`}>
              {renderContent()}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
