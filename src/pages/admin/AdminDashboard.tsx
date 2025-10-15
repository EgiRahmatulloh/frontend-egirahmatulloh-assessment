import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { LayoutDashboard, Box, ClipboardList, LogOut, Package, DollarSign, Users, CreditCard } from 'lucide-react';
import type { AdminProduct, Order } from '../../types';
import type { OverviewDatum, RecentSale, ProductPayload, StatsCard, AdminView } from './types';
import { formatCurrency } from '../../utils/currency';
import { buildOverviewData, buildRecentSales } from './utils';
import {
  subscribeToInventoryUpdates,
  type InventoryUpdatePayload,
} from '../../services/inventoryUpdates';
import { apiFetchWithAuth } from '../../services/apiClient';

import ProductManagement from './ProductManagement';
import OrderManagement from './OrderManagement';
import DashboardOverview from './DashboardOverview';
import AdminSidebar, { SidebarItemConfig } from './AdminSidebar';

const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [view, setView] = useState<AdminView>('dashboard');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [productError, setProductError] = useState<string | null>(null);
  const [stats, setStats] = useState({ totalPaidOrders: 0, totalCustomers: 0, totalSales: 0 });
  const [pendingEditProduct, setPendingEditProduct] = useState<AdminProduct | null>(null);

  const [overviewData, setOverviewData] = useState<OverviewDatum[]>([]);
  const [recentSales, setRecentSales] = useState<RecentSale[]>([]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await apiFetchWithAuth('/admin/stats');
      if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
      }
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error("Gagal memuat statistik dashboard:", err);
    }
  }, []);

  const fetchOverviewData = useCallback(async () => {
    try {
      const response = await apiFetchWithAuth('/admin/stats/overview');
      if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
      }
      const data = await response.json();
      setOverviewData(buildOverviewData(data));
    } catch (err) {
      console.error("Gagal memuat data ringkasan penjualan:", err);
    }
  }, []);

  const fetchRecentSales = useCallback(async () => {
    try {
      const response = await apiFetchWithAuth('/admin/stats/recent-sales');
      if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
      }
      const data = await response.json();
      setRecentSales(buildRecentSales(data));
    } catch (err) {
      console.error("Gagal memuat data penjualan terbaru:", err);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    fetchOverviewData();
    fetchRecentSales();
  }, [fetchStats, fetchOverviewData, fetchRecentSales]);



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
        value: stats.totalPaidOrders.toLocaleString('id-ID'),
        icon: DollarSign,
        change: '+12%',
      },
      {
        label: 'Total Pelanggan',
        value: stats.totalCustomers.toLocaleString('id-ID'),
        icon: Users,
        change: '+15%',
      },
      {
        label: 'Total Penjualan',
        value: formatCurrency(stats.totalSales),
        icon: CreditCard,
        change: '+19%',
      },
    ],
    [products.length, stats],
  );

  const extractErrorMessage = async (response: Response) => {
    try {
      const payload = await response.json();
      return payload?.message || payload?.error || response.statusText || 'Terjadi kesalahan.';
    } catch {
      return response.statusText || 'Terjadi kesalahan.';
    }
  };

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const response = await apiFetchWithAuth('/products/admin');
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
  }, [onLogout]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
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

      setPendingEditProduct(prev =>
        prev && prev.id === update.productId ? { ...prev, stock: update.stock } : prev,
      );
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleCreateProduct = useCallback(
    async (payload: ProductPayload | FormData) => {
      const headers: HeadersInit = {};
      if (!(payload instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await apiFetchWithAuth('/products', {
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
    [],
  );

  const handleUpdateProduct = useCallback(
    async (id: string, payload: ProductPayload | FormData) => {
      const headers: HeadersInit = {};
      if (!(payload instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await apiFetchWithAuth(`/products/${id}`, {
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
    [],
  );

  const handleDeleteProduct = useCallback(
    async (id: string) => {
      const response = await apiFetchWithAuth(`/products/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok && response.status !== 204) {
        throw new Error(await extractErrorMessage(response));
      }

      setProducts(prev => prev.filter(product => product.id !== id));
    },
    [],
  );

  const handleEditFromDashboard = useCallback((product: AdminProduct) => {
    setPendingEditProduct(product);
    setView('products');
  }, []);

  const clearPendingEdit = useCallback(() => setPendingEditProduct(null), []);

  const sidebarItems: SidebarItemConfig[] = useMemo(
    () => [
      { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', viewKey: 'dashboard' },
      { icon: <Box className="w-5 h-5" />, label: 'Produk', viewKey: 'products' },
      { icon: <ClipboardList className="w-5 h-5" />, label: 'Pesanan', viewKey: 'orders' },
    ],
    [],
  );

  const logoutItem = useMemo(
    () => ({ icon: <LogOut className="w-5 h-5" />, label: 'Logout' }),
    [],
  );

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
        return <OrderManagement />;
      case 'dashboard':
      default:
        return (
          <DashboardOverview
            statsCards={statsCards}
            overviewData={overviewData}
            totalRevenue={stats.totalSales}
            recentSales={recentSales}
            topProducts={topProducts}
            onEditProduct={handleEditFromDashboard}
            onDeleteProduct={handleDeleteProduct}
          />
        );
    }
  };

  return (
    <div className="w-full flex h-screen bg-gray-50">
      <AdminSidebar
        items={sidebarItems}
        logoutItem={logoutItem}
        activeView={view}
        onChangeView={(nextView: AdminView) => setView(nextView)}
        onLogout={onLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col">
        <header className="flex items-center justify-between p-4 bg-white shadow-md md:hidden">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-xl font-bold">{view.charAt(0).toUpperCase() + view.slice(1)}</h1>
        </header>
        <div className="flex-1 p-6 sm:p-10 overflow-y-auto flex-grow">{renderContent()}</div>
      </main>
    </div>
  );
};

export default AdminDashboard;
