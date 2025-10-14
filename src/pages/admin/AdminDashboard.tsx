import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { LayoutDashboard, Box, ClipboardList, LogOut, Package, DollarSign, Users, CreditCard } from 'lucide-react';
import { initialOrders } from '../../components/products/data';
import type { AdminProduct, Order } from '../../types';
import AdminSidebar from './AdminSidebar';
import ProductManagement from './ProductManagement';
import DashboardOverview from './DashboardOverview';
import OrderManagement from './OrderManagement';
import { buildOverviewData, buildRecentSales } from './utils';
import type { ProductPayload, StatsCard } from './types';

type AdminView = 'dashboard' | 'products' | 'orders';

const dashboardOrders: Order[] = initialOrders;

const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [view, setView] = useState<AdminView>('dashboard');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [productError, setProductError] = useState<string | null>(null);
  const [pendingEditProduct, setPendingEditProduct] = useState<AdminProduct | null>(null);

  const overviewData = useMemo(() => buildOverviewData(dashboardOrders), []);
  const recentSales = useMemo(() => buildRecentSales(dashboardOrders), []);
  const totalRevenue = useMemo(() => dashboardOrders.reduce((sum, order) => sum + order.total, 0), []);
  const totalPaidOrders = dashboardOrders.length;
  const totalCustomers = useMemo(() => Math.max(dashboardOrders.length * 3, 12), []);
  const totalSales = useMemo(() => dashboardOrders.reduce((sum, order) => sum + order.items.length, 0), []);

  const topProducts = useMemo(() => {
    if (!products.length) {
      return [];
    }
    return [...products]
      .sort(
        (a, b) =>
          (b.rating ?? 0) - (a.rating ?? 0) ||
          (b.reviewCount ?? 0) - (a.reviewCount ?? 0) ||
          b.price - a.price,
      )
      .slice(0, 6);
  }, [products]);

  const statsCards: StatsCard[] = useMemo(
    () => [
      {
        label: 'Total Produk',
        value: products.length.toLocaleString('id-ID'),
        icon: Package,
        change: '+25%',
      },
      {
        label: 'Total Pesanan Dibayar',
        value: totalPaidOrders.toLocaleString('id-ID'),
        icon: DollarSign,
        change: '+12%',
      },
      {
        label: 'Total Pelanggan',
        value: totalCustomers.toLocaleString('id-ID'),
        icon: Users,
        change: '+15%',
      },
      {
        label: 'Total Penjualan',
        value: totalSales.toLocaleString('id-ID'),
        icon: CreditCard,
        change: '+19%',
      },
    ],
    [products.length, totalPaidOrders, totalCustomers, totalSales],
  );

  const extractErrorMessage = async (response: Response) => {
    try {
      const payload = await response.json();
      return payload?.message || payload?.error || response.statusText || 'Terjadi kesalahan.';
    } catch {
      return response.statusText || 'Terjadi kesalahan.';
    }
  };

  const authenticatedFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const token = localStorage.getItem('token');
      if (!token) {
        onLogout();
        throw new Error('Sesi berakhir. Silakan login kembali.');
      }

      const response = await fetch(input, {
        ...init,
        headers: {
          ...(init.headers || {}),
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        onLogout();
        throw new Error('Sesi berakhir. Silakan login kembali.');
      }

      return response;
    },
    [onLogout],
  );

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const response = await authenticatedFetch('http://localhost:3000/api/products/admin');
      if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
      }
      const data: AdminProduct[] = await response.json();
      setProducts(data);
      setProductError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memuat data produk.';
      setProductError(message);
    } finally {
      setLoadingProducts(false);
    }
  }, [authenticatedFetch]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleCreateProduct = useCallback(
    async (payload: ProductPayload | FormData) => {
      const headers: HeadersInit = {};
      if (!(payload instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await authenticatedFetch('http://localhost:3000/api/products', {
        method: 'POST',
        headers: headers,
        body: payload instanceof FormData ? payload : JSON.stringify({
          name: payload.name,
          description: payload.description,
          categoryName: (payload as ProductPayload).categoryName,
          brand: payload.brand,
          price: payload.price,
          stock: payload.stock,
          image: payload.image,
        }),
      });

      if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
      }

      const created: AdminProduct = await response.json();
      setProducts(prev => [created, ...prev]);
    },
    [authenticatedFetch],
  );

  const handleUpdateProduct = useCallback(
    async (id: string, payload: ProductPayload | FormData) => {
      const headers: HeadersInit = {};
      if (!(payload instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await authenticatedFetch(`http://localhost:3000/api/products/${id}`, {
        method: 'PUT',
        headers: headers,
        body: payload instanceof FormData ? payload : JSON.stringify({
          name: payload.name,
          description: payload.description,
          categoryName: (payload as ProductPayload).categoryName,
          brand: payload.brand,
          price: payload.price,
          stock: payload.stock,
          image: payload.image,
        }),
      });

      if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
      }

      const updated: AdminProduct = await response.json();
      setProducts(prev => prev.map(product => (product.id === id ? updated : product)));
    },
    [authenticatedFetch],
  );

  const handleDeleteProduct = useCallback(
    async (id: string) => {
      const response = await authenticatedFetch(`http://localhost:3000/api/products/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok && response.status !== 204) {
        throw new Error(await extractErrorMessage(response));
      }

      setProducts(prev => prev.filter(product => product.id !== id));
    },
    [authenticatedFetch],
  );

  const handleEditFromDashboard = useCallback((product: AdminProduct) => {
    setPendingEditProduct(product);
    setView('products');
  }, []);

  const clearPendingEdit = useCallback(() => setPendingEditProduct(null), []);

  const sidebarItems = useMemo(
    () => [
      { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', viewKey: 'dashboard' },
      { icon: <Box className="w-5 h-5" />, label: 'Produk', viewKey: 'products' },
      { icon: <ClipboardList className="w-5 h-5" />, label: 'Pesanan', viewKey: 'orders' },
    ],
    [],
  );

  const logoutItem = useMemo(
    () => ({ icon: <LogOut className="w-5 h-5" />, label: 'Logout', viewKey: 'logout' }),
    [],
  );

  const renderContent = () => {
    switch (view) {
      case 'products':
        return (
          <ProductManagement
            products={products}
            loading={loadingProducts}
            error={productError}
            onCreate={handleCreateProduct}
            onUpdate={handleUpdateProduct}
            onDelete={handleDeleteProduct}
            onRefresh={fetchProducts}
            externalEditProduct={pendingEditProduct}
            onClearExternalEdit={clearPendingEdit}
          />
        );
      case 'orders':
        return <OrderManagement orders={dashboardOrders} />;
      case 'dashboard':
      default:
        return (
          <DashboardOverview
            statsCards={statsCards}
            overviewData={overviewData}
            totalRevenue={totalRevenue}
            recentSales={recentSales}
            topProducts={topProducts}
            onEditProduct={handleEditFromDashboard}
            onDeleteProduct={handleDeleteProduct}
          />
        );
    }
  };

  return (
    <div className="w-full flex h-full">
      <AdminSidebar
        items={sidebarItems}
        logoutItem={logoutItem}
        activeView={view}
        onChangeView={nextView => setView(nextView as AdminView)}
        onLogout={onLogout}
      />

      <main className="flex-1 p-6 sm:p-10 bg-gray-50 overflow-y-auto">{renderContent()}</main>
    </div>
  );
};

export default AdminDashboard;
