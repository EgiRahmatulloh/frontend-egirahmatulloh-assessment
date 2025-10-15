import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Navbar from './layouts/Navbar';
import Header from './layouts/Header';
import FilterSidebar from './components/products/FilterSidebar';
import ProductGrid from './components/products/ProductGrid';
import ProductDetail from './pages/products/ProductDetail';
import Cart from './pages/cart/Cart';
import Checkout from './pages/cart/Checkout';
import Payment from './pages/cart/Payment';
import Confirmation from './pages/cart/Confirmation';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import OrderHistory from './pages/orders/OrderHistory';
import AdminDashboard from './pages/admin/AdminDashboard';
import Profile from './pages/profile/Profile';
import OrderDetail from './pages/orders/OrderDetail';
import { filterOptions, deliveryOptions } from './components/products/data';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { apiFetch, apiFetchWithAuth, parseJson } from './services/apiClient';
import {
  createOrderWithPaymentIntent,
  requestOrderPaymentIntent,
  fetchOrderById,
} from './services/orderApi';
import {
  subscribeToInventoryUpdates,
  type InventoryUpdatePayload,
} from './services/inventoryUpdates';

import type { Product, CartItem, User, Address, Order } from './types';
import type { OrderPaymentSession } from './services/orderApi';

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
  type View = 'list' | 'detail' | 'cart' | 'checkout' | 'payment' | 'confirmation' | 'login' | 'register' | 'orderHistory' | 'admin' | 'profile' | 'orderDetail' | 'forgotPassword' | 'resetPassword';
  const [view, setView] = useState<View>('list');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(8); // Adjust as needed for product grid
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchProducts = useCallback(async (page: number, limit: number, query: string = '') => {
    try {
      const searchParam = query ? `&query=${encodeURIComponent(query)}` : '';
      const endpoint = `/products?page=${page}&limit=${limit}${searchParam}`;
      const response = await apiFetch(endpoint);
      const data = await parseJson<{ products: Product[]; totalProducts: number; totalPages: number; currentPage: number }>(response);
      setProducts(data.products);
      setTotalProducts(data.totalProducts);
      setTotalPages(data.totalPages);
      setCurrentPage(data.currentPage);
    } catch (error) {
      console.error('Gagal mengambil data produk:', error);
    }
  }, []);

  useEffect(() => {
    fetchProducts(currentPage, pageSize, debouncedSearchQuery);
  }, [debouncedSearchQuery, fetchProducts, currentPage, pageSize]);

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await apiFetchWithAuth('/auth/me');
          const user = await parseJson<User>(response);
          setCurrentUser(user);
          fetchCart(); // Fetch cart after user is verified
          fetchAddresses();
        } catch (error) {
          console.error('Session verification failed:', error);
          localStorage.removeItem('token');
        }
      }
    };

    verifyUser();
  }, []);

  useEffect(() => {
    if (currentUser?.role === 'ADMIN') {
      return undefined;
    }

    const unsubscribe = subscribeToInventoryUpdates((update: InventoryUpdatePayload) => {
      setProducts(prevProducts => {
        const index = prevProducts.findIndex(product => product.id === update.productId);
        if (index === -1) {
          return prevProducts;
        }

        if (update.deleted) {
          return prevProducts.filter(product => product.id !== update.productId);
        }

        const existing = prevProducts[index];
        if (existing.stock === update.stock) {
          return prevProducts;
        }

        const nextProducts = [...prevProducts];
        nextProducts[index] = { ...existing, stock: update.stock };
        return nextProducts;
      });

      setSelectedProduct(prevSelected => {
        if (!prevSelected || prevSelected.id !== update.productId) {
          return prevSelected;
        }

        if (update.deleted) {
          return null;
        }

        return { ...prevSelected, stock: update.stock };
      });

      setCart(prevCart => {
        const cartIndex = prevCart.findIndex(item => item.id === update.productId);
        if (cartIndex === -1) {
          return prevCart;
        }

        if (update.deleted) {
          return prevCart.filter(item => item.id !== update.productId);
        }

        const existingItem = prevCart[cartIndex];
        if (existingItem.stock === update.stock) {
          return prevCart;
        }

        const nextCart = [...prevCart];
        nextCart[cartIndex] = { ...existingItem, stock: update.stock };
        return nextCart;
      });
    });

    return () => {
      unsubscribe();
    };
  }, [currentUser?.role]);

  const fetchCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) return; // No user logged in

    try {
      const response = await apiFetchWithAuth('/cart');
      const cartData = await parseJson<CartItem[]>(response);
      setCart(cartData);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  const fetchAddresses = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await apiFetchWithAuth('/addresses');
      const addressData = await parseJson<Address[]>(response);
      setAddresses(addressData);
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
  const [paymentSession, setPaymentSession] = useState<OrderPaymentSession | null>(null);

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

  const addProductToCart = async (
    productToAdd: Product,
    options: { showAlert?: boolean } = {},
  ): Promise<boolean> => {
    const { showAlert = false } = options;

    if (!currentUser) {
      setView('login');
      return false;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setView('login');
      return false;
    }

    try {
      const response = await apiFetchWithAuth('/cart/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId: productToAdd.id, quantity: 1 }),
      });

      if (response.ok) {
        const updatedCart = await response.json();
        setCart(updatedCart);
        if (showAlert) {
          alert(`${productToAdd.name} berhasil ditambahkan ke keranjang!`);
        }
        return true;
      }

      if (showAlert) {
        alert('Gagal menambahkan produk ke keranjang.');
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      if (showAlert) {
        alert('Terjadi kesalahan saat menambahkan ke keranjang.');
      }
    }

    return false;
  };

  const handleAddToCart = async (productToAdd: Product) => {
    await addProductToCart(productToAdd, { showAlert: true });
  };

  const handleBuyNow = async (productToAdd: Product) => {
    const success = await addProductToCart(productToAdd);
    if (success) {
      setSelectedProduct(null);
      setView('checkout');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
        const response = await apiFetchWithAuth(`/cart/items/${itemId}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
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
      const response = await apiFetchWithAuth(`/cart/items/${itemId}`,
        {
          method: 'DELETE',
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

  const handleShowOrderDetail = (order: Order) => {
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
      const response = await apiFetchWithAuth('/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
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
      const response = await apiFetchWithAuth(`/addresses/${addressId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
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
      const response = await apiFetchWithAuth(`/addresses/${addressId}`, {
        method: 'DELETE',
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
  
  const handleGoToPayment = async () => {
    if (!selectedAddressId || !selectedDeliveryId) {
      throw new Error('Alamat dan opsi pengiriman harus dipilih sebelum melanjutkan.');
    }

    try {
      const session = await createOrderWithPaymentIntent({
        selectedAddressId,
        selectedDeliveryId,
      });

      setCart([]);
      setPaymentSession(session);
      setOrderId(session.order.id);
      setSelectedOrder(session.order);
      setView('payment');
      window.scrollTo(0, 0);
    } catch (error) {
      console.error('Failed to initialize Stripe payment:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Gagal memulai pembayaran.');
    }
  };
  
  const handleBackToCheckout = () => {
    setPaymentSession(null);
    setView('checkout');
  };

  const handlePaymentSuccess = async () => {
    if (!paymentSession) {
      return;
    }

    try {
      const refreshedOrder = await fetchOrderById(paymentSession.order.id);
      setSelectedOrder(refreshedOrder);
      setOrderId(refreshedOrder.id);
    } catch (error) {
      console.error('Failed to refresh order after payment:', error);
      setSelectedOrder(paymentSession.order);
      setOrderId(paymentSession.order.id);
    } finally {
      setPaymentSession(null);
      setView('confirmation');
      window.scrollTo(0, 0);
    }
  };

  const handleReloadPaymentSession = async () => {
    if (!paymentSession) {
      throw new Error('Tidak ada pembayaran yang dapat dimuat ulang.');
    }

    const session = await requestOrderPaymentIntent(paymentSession.order.id);
    setPaymentSession(session);
    return session;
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
  const handleSwitchToForgotPassword = () => setView('forgotPassword');

  const handleForgotPasswordLinkSent = (token: string) => {
    setResetToken(token);
    setView('resetPassword');
  };

  const handleResetSuccess = () => {
    setResetToken(null);
    setView('login');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page on new search
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo(0, 0); // Scroll to top on page change
    }
  };

  const renderPaginationButtons = () => {
    const buttons = [];
    for (let i = 1; i <= totalPages; i++) {
      buttons.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-1 rounded-md text-sm font-medium ${
            currentPage === i
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {i}
        </button>
      );
    }
    return buttons;
  };

  const renderContent = () => {
    switch (view) {
      case 'login':
        return <Login onLoginSuccess={handleLoginSuccess} onSwitchToRegister={handleSwitchToRegister} onSwitchToForgotPassword={handleSwitchToForgotPassword} onBackToHome={handleBackToList} />;
      case 'register':
        return <Register onRegisterSuccess={handleRegisterSuccess} onSwitchToLogin={handleSwitchToLogin} onBackToHome={handleBackToList} />;
      case 'forgotPassword':
        return <ForgotPassword onBackToLogin={handleSwitchToLogin} onLinkSent={handleForgotPasswordLinkSent} />;
      case 'resetPassword':
        return resetToken ? <ResetPassword token={resetToken} onResetSuccess={handleResetSuccess} /> : <Login onLoginSuccess={handleLoginSuccess} onSwitchToRegister={handleSwitchToRegister} onSwitchToForgotPassword={handleSwitchToForgotPassword} onBackToHome={handleBackToList} />;
      case 'detail':
        return selectedProduct ? (
          <ProductDetail
            product={selectedProduct}
            onBack={handleBackToList}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
          />
        ) : null;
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
        return (
          <Payment
            session={paymentSession}
            onBackToCheckout={handleBackToCheckout}
            onPaymentSuccess={handlePaymentSuccess}
            onReloadPaymentSession={handleReloadPaymentSession}
            selectedPaymentId={selectedPaymentId}
          />
        );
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
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 py-4 mt-4">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sebelumnya
                </button>
                {renderPaginationButtons()}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Berikutnya
                </button>
              </div>
            )}
          </>
        );
    }
  };

  const noScrollViews = ['login', 'register', 'confirmation', 'forgotPassword', 'resetPassword'];
  const isNoScrollView = noScrollViews.includes(view);
  const hideNavbarViews = ['login', 'register', 'forgotPassword', 'resetPassword'];
  const hideHeaderViews = ['checkout', 'payment', 'confirmation', 'login', 'register', 'forgotPassword', 'resetPassword'];
  const hideNavbar = hideNavbarViews.includes(view);
  const hideHeader = hideHeaderViews.includes(view);
  const containerSpacing = hideHeader ? 'pt-8 pb-12' : 'pt-10 pb-16';
  const containerBase = `max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 ${containerSpacing}`;
  const contentWrapperClass =
    view === 'list'
      ? 'mt-8 flex flex-col lg:flex-row gap-8 items-start w-full'
      : isNoScrollView
        ? 'flex-1 flex items-center justify-center w-full'
        : 'mt-8 w-full';
  
  if (currentUser?.role === 'ADMIN') {
    return (
      <div className="min-h-screen bg-neutral-50 text-slate-900">
        <AdminDashboard onLogout={handleLogout} />
      </div>
    );
  }

  return (
    <div className={`bg-neutral-50 text-slate-900 ${isNoScrollView ? 'h-screen overflow-hidden flex flex-col' : 'min-h-screen'}`}>
      {!hideNavbar && (
        <header className="bg-white border-b border-gray-100 shadow-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Navbar 
              cartItemCount={view === 'confirmation' ? 0 : cartItemCount} 
              onShowCart={handleShowCart}
              currentUser={currentUser}
              onAuthClick={handleAuthClick}
              onShowOrders={handleShowOrderHistory}
              onShowProfile={handleShowProfile}
            />
          </div>
        </header>
      )}
      <main className={`flex-1 ${isNoScrollView ? 'overflow-hidden' : ''}`}>
        <div className={`${isNoScrollView ? 'h-full flex flex-col' : ''}`}>
          <div className={`${containerBase} ${isNoScrollView ? 'flex-1 flex flex-col' : ''}`}>
            {view === 'list' && <Header onSearch={handleSearch} />}
            <div className={contentWrapperClass}>
              {renderContent()}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
