import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Box,
  ClipboardList,
  LogOut,
  BarChart2,
  RefreshCw,
  Edit2,
  Trash2,
  Plus,
  X,
} from 'lucide-react';
import { initialOrders } from './product';
import type { AdminProduct } from '../types';

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-xl shadow-md flex items-center gap-4">
    <div className="bg-indigo-100 p-3 rounded-full">{icon}</div>
    <div>
      <p className="text-sm text-brand-subtext">{title}</p>
      <p className="text-2xl font-bold text-brand-text">{value}</p>
    </div>
  </div>
);

const DashboardHome: React.FC<{ productCount: number }> = ({ productCount }) => {
  const totalRevenue = useMemo(() => initialOrders.reduce((sum, order) => sum + order.total, 0), []);
  const totalOrders = initialOrders.length;

  return (
    <div>
      <h2 className="text-3xl font-bold text-brand-text mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total Pendapatan" value={formatCurrency(totalRevenue)} icon={<BarChart2 className="w-6 h-6 text-indigo-600" />} />
        <StatCard title="Total Produk" value={productCount.toString()} icon={<Box className="w-6 h-6 text-indigo-600" />} />
        <StatCard title="Total Pesanan" value={totalOrders.toString()} icon={<ClipboardList className="w-6 h-6 text-indigo-600" />} />
      </div>
    </div>
  );
};

type ProductPayload = {
  name: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  image: string;
};

type ProductFormState = {
  name: string;
  description: string;
  category: string;
  brand: string;
  price: string;
  stock: string;
  image: string;
};

const initialFormState: ProductFormState = {
  name: '',
  description: '',
  category: '',
  brand: '',
  price: '',
  stock: '',
  image: '',
};

interface ProductFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  formState: ProductFormState;
  submitting: boolean;
  formError: string | null;
  onFieldChange: (
    field: keyof ProductFormState
  ) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  mode,
  formState,
  submitting,
  formError,
  onFieldChange,
  onSubmit,
  onClose,
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-3xl mx-4 bg-white rounded-2xl shadow-2xl p-6"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          aria-label="Tutup form produk"
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-2xl font-semibold text-brand-text mb-2">
          {mode === 'create' ? 'Tambah Produk Baru' : 'Edit Produk'}
        </h3>
        <p className="text-sm text-brand-subtext mb-4">
          Lengkapi informasi produk di bawah ini kemudian simpan untuk memperbarui katalog.
        </p>

        {formError && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{formError}</div>
        )}

        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Nama Produk</label>
            <input
              type="text"
              value={formState.name}
              onChange={onFieldChange('name')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Nama produk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Kategori</label>
            <input
              type="text"
              value={formState.category}
              onChange={onFieldChange('category')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Kategori produk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Brand</label>
            <input
              type="text"
              value={formState.brand}
              onChange={onFieldChange('brand')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Brand produk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Harga</label>
            <input
              type="number"
              min="0"
              step="1000"
              value={formState.price}
              onChange={onFieldChange('price')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Harga produk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">Stok</label>
            <input
              type="number"
              min="0"
              value={formState.stock}
              onChange={onFieldChange('stock')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Jumlah stok"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-subtext mb-1">URL Gambar</label>
            <input
              type="url"
              value={formState.image}
              onChange={onFieldChange('image')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="https://contoh.com/gambar.jpg"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-brand-subtext mb-1">Deskripsi</label>
            <textarea
              rows={4}
              value={formState.description}
              onChange={onFieldChange('description')}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              placeholder="Deskripsi produk"
            />
          </div>
          <div className="md:col-span-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : mode === 'create' ? 'Tambah Produk' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ProductManagementProps {
  products: AdminProduct[];
  loading: boolean;
  error: string | null;
  onCreate: (payload: ProductPayload) => Promise<void>;
  onUpdate: (id: string, payload: ProductPayload) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
}

const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  loading,
  error,
  onCreate,
  onUpdate,
  onDelete,
  onRefresh,
}) => {
  const [formState, setFormState] = useState<ProductFormState>(initialFormState);
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const resetForm = () => {
    setFormState(initialFormState);
    setMode('create');
    setActiveId(null);
    setFormError(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (product: AdminProduct) => {
    setFormState({
      name: product.name,
      description: product.description,
      category: product.category,
      brand: product.brand,
      price: product.price.toString(),
      stock: product.stock.toString(),
      image: product.image || '',
    });
    setMode('edit');
    setActiveId(product.id);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleInputChange =
    (field: keyof ProductFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormState(prev => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = formState.name.trim();
    const trimmedCategory = formState.category.trim();
    const trimmedBrand = formState.brand.trim();
    const priceValue = Number(formState.price);
    const stockValue = Number(formState.stock);

    if (!trimmedName || !trimmedCategory || !trimmedBrand) {
      setFormError('Nama, kategori, dan brand wajib diisi.');
      return;
    }

    if (Number.isNaN(priceValue) || priceValue < 0) {
      setFormError('Harga harus berupa angka positif.');
      return;
    }

    if (!Number.isInteger(stockValue) || stockValue < 0) {
      setFormError('Stok harus berupa bilangan bulat dan tidak boleh negatif.');
      return;
    }

    const payload: ProductPayload = {
      name: trimmedName,
      description: formState.description.trim(),
      category: trimmedCategory,
      brand: trimmedBrand,
      price: priceValue,
      stock: stockValue,
      image: formState.image.trim(),
    };

    setSubmitting(true);
    try {
      if (mode === 'create') {
        await onCreate(payload);
      } else if (activeId) {
        await onUpdate(activeId, payload);
      } else {
        throw new Error('Produk tidak ditemukan.');
      }
      closeModal();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan produk.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      return;
    }
    try {
      await onDelete(id);
      if (activeId === id) {
        closeModal();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus produk.';
      alert(message);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk
        </button>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-indigo-200 text-indigo-600 rounded-lg shadow-sm hover:bg-indigo-50 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      {error && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{error}</div>}

      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        {loading ? (
          <div className="p-6 text-center text-brand-subtext">Memuat data produk...</div>
        ) : products.length === 0 ? (
          <div className="p-6 text-center text-brand-subtext">Belum ada produk yang tersedia.</div>
        ) : (
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Nama Produk
                </th>
                <th scope="col" className="px-6 py-3">
                  Kategori
                </th>
                <th scope="col" className="px-6 py-3">
                  Merek
                </th>
                <th scope="col" className="px-6 py-3">
                  Harga
                </th>
                <th scope="col" className="px-6 py-3">
                  Stok
                </th>
                <th scope="col" className="px-6 py-3">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{product.name}</td>
                  <td className="px-6 py-4">{product.category}</td>
                  <td className="px-6 py-4">{product.brand}</td>
                  <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                  <td className="px-6 py-4">{product.stock}</td>
                  <td className="px-6 py-4 space-x-3">
                    <button
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="inline-flex items-center gap-2 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ProductFormModal
        isOpen={isModalOpen}
        mode={mode}
        formState={formState}
        submitting={submitting}
        formError={formError}
        onFieldChange={handleInputChange}
        onSubmit={handleSubmit}
        onClose={closeModal}
      />
    </div>
  );
};

const statusStyles: { [key: string]: string } = {
  Diproses: 'bg-blue-100 text-blue-700',
  Dikirim: 'bg-yellow-100 text-yellow-700',
  Selesai: 'bg-green-100 text-green-700',
  Dibatalkan: 'bg-red-100 text-red-700',
};

const OrderManagement: React.FC = () => (
  <div>
    <h2 className="text-3xl font-bold text-brand-text mb-6">Manajemen Pesanan</h2>
    <div className="bg-white rounded-xl shadow-md overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-500">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3">
              Order ID
            </th>
            <th scope="col" className="px-6 py-3">
              Tanggal
            </th>
            <th scope="col" className="px-6 py-3">
              Status
            </th>
            <th scope="col" className="px-6 py-3">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {initialOrders.map(order => (
            <tr key={order.id} className="bg-white border-b hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-indigo-600">{order.id}</td>
              <td className="px-6 py-4">{order.date}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[order.status]}`}>
                  {order.status}
                </span>
              </td>
              <td className="px-6 py-4">{formatCurrency(order.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({
  icon,
  label,
  active,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${
      active ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-indigo-100'
    }`}
  >
    {icon}
    <span className="ml-3 font-medium">{label}</span>
  </button>
);

type AdminView = 'dashboard' | 'products' | 'orders';

const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [view, setView] = useState<AdminView>('dashboard');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [productError, setProductError] = useState<string | null>(null);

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
    async (payload: ProductPayload) => {
      const response = await authenticatedFetch('http://localhost:3000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: payload.name,
          description: payload.description,
          categoryName: payload.category,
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
    async (id: string, payload: ProductPayload) => {
      const response = await authenticatedFetch(`http://localhost:3000/api/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: payload.name,
          description: payload.description,
          categoryName: payload.category,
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
          />
        );
      case 'orders':
        return <OrderManagement />;
      case 'dashboard':
      default:
        return <DashboardHome productCount={products.length} />;
    }
  };

  return (
    <div className="w-full flex h-full">
      <aside className="w-64 bg-white p-4 flex flex-col shadow-lg flex-shrink-0">
        <nav className="flex-1 space-y-2">
          <SidebarItem icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
          <SidebarItem icon={<Box className="w-5 h-5" />} label="Produk" active={view === 'products'} onClick={() => setView('products')} />
          <SidebarItem icon={<ClipboardList className="w-5 h-5" />} label="Pesanan" active={view === 'orders'} onClick={() => setView('orders')} />
        </nav>
        <div className="mt-auto">
          <SidebarItem icon={<LogOut className="w-5 h-5" />} label="Logout" active={false} onClick={onLogout} />
        </div>
      </aside>

      <main className="flex-1 p-6 sm:p-10 bg-gray-50 overflow-y-auto">{renderContent()}</main>
    </div>
  );
};

export default AdminDashboard;
