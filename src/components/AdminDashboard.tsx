import React, { useState, useMemo, useEffect, useCallback } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Box,
  ClipboardList,
  LogOut,
  RefreshCw,
  Edit2,
  Trash2,
  Plus,
  X,
  Package,
  DollarSign,
  Users,
  CreditCard,
  TrendingUp,
  Star,
  PencilLine,
  Trash as TrashIcon,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { initialOrders } from './product';
import type { AdminProduct } from '../types';

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

type OverviewDatum = { name: string; total: number };
type RecentSale = { id: string; name: string; email: string; total: number; image: string };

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

const monthMap: Record<string, string> = {
  Januari: 'Jan',
  Februari: 'Feb',
  Maret: 'Mar',
  April: 'Apr',
  Mei: 'May',
  Juni: 'Jun',
  Juli: 'Jul',
  Agustus: 'Aug',
  September: 'Sep',
  Oktober: 'Oct',
  November: 'Nov',
  Desember: 'Dec',
};

const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const buildOverviewData = (orders: typeof initialOrders): OverviewDatum[] => {
  const totals = new Map<string, number>();
  monthOrder.forEach(month => totals.set(month, 0));

  orders.forEach(order => {
    const parts = order.date.split(' ');
    const monthWord = parts[1];
    const monthAbbr = monthMap[monthWord] ?? monthWord?.slice(0, 3) ?? 'Jan';
    totals.set(monthAbbr, (totals.get(monthAbbr) ?? 0) + order.total);
  });

  return monthOrder.map(month => ({
    name: month,
    total: totals.get(month) ?? 0,
  }));
};

const buildRecentSales = (orders: typeof initialOrders): RecentSale[] => {
  return orders.slice(0, 6).map((order, index) => {
    const firstItem = order.items[0];
    return {
      id: order.id,
      name: firstItem?.name ?? `Order ${order.id}`,
      email: `customer${index + 1}@shopku.id`,
      total: order.total,
      image:
        firstItem?.image ??
        `https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=80&h=80&fit=crop&auto=format&sig=${index + 1}`,
    };
  });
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
  onAfterClose?: () => void;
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
  onAfterClose,
}) => {
  if (!isOpen) {
    return null;
  }

  const handleDismiss = () => {
    onClose();
    onAfterClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleDismiss} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-3xl mx-4 bg-white rounded-2xl shadow-2xl p-6"
      >
        <button
          type="button"
          onClick={handleDismiss}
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
              onClick={handleDismiss}
              className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100"
              data-testid="product-form-cancel"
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
  externalEditProduct: AdminProduct | null;
  onClearExternalEdit: () => void;
}

const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  loading,
  error,
  onCreate,
  onUpdate,
  onDelete,
  onRefresh,
  externalEditProduct,
  onClearExternalEdit,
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
    onClearExternalEdit();
  };

  const handleInputChange =
    (field: keyof ProductFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormState(prev => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  useEffect(() => {
    if (externalEditProduct) {
      openEditModal(externalEditProduct);
      onClearExternalEdit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalEditProduct]);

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
        onAfterClose={onClearExternalEdit}
      />
    </div>
  );
};

const statusStyles: Record<string, string> = {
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

type StatsCard = { label: string; value: string; change: string; icon: LucideIcon };

interface DashboardOverviewProps {
  statsCards: StatsCard[];
  overviewData: OverviewDatum[];
  totalRevenue: number;
  recentSales: RecentSale[];
  topProducts: AdminProduct[];
  onEditProduct: (product: AdminProduct) => void;
  onDeleteProduct: (productId: string) => void;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  statsCards,
  overviewData,
  totalRevenue,
  recentSales,
  topProducts,
  onEditProduct,
  onDeleteProduct,
}) => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-y-2">
        <h2 className="text-3xl font-bold text-brand-text">Dashboard</h2>
        <p className="text-brand-subtext">Pantau performa toko Anda dengan ringkasan metrik penting.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statsCards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <card.icon size={26} />
              </div>
              <span className="flex items-center gap-1 rounded-full border border-indigo-200 px-3 py-1 text-sm font-medium text-indigo-600">
                <TrendingUp size={18} />
                {card.change}
              </span>
            </div>
            <div>
              <p className="text-sm text-brand-subtext">{card.label}</p>
              <p className="text-3xl font-semibold text-brand-text">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 col-span-1 lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-brand-subtext">Ringkasan Penjualan</p>
              <p className="text-xl font-semibold text-brand-text">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={overviewData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  cursor={{ stroke: '#6366f1', strokeWidth: 1, strokeOpacity: 0.2 }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  tickFormatter={(value: number) =>
                    new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
                  }
                  tickLine={false}
                  axisLine={false}
                />
                <Area type="monotone" dataKey="total" stroke="#4f46e5" fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 col-span-1 lg:col-span-3 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-lg font-semibold text-brand-text">Penjualan Terbaru</p>
            <span className="text-sm text-brand-subtext">{recentSales.length} transaksi</span>
          </div>
          <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1">
            {recentSales.length === 0 && (
              <p className="text-sm text-brand-subtext italic">Belum ada data penjualan.</p>
            )}
            {recentSales.map(sale => (
              <div key={sale.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <img className="h-12 w-12 rounded-full object-cover" src={sale.image} alt={sale.name} loading="lazy" />
                  <div>
                    <p className="font-medium text-brand-text">{sale.name}</p>
                    <p className="text-sm text-brand-subtext">{sale.email}</p>
                  </div>
                </div>
                <p className="font-medium text-brand-text">{formatCurrency(sale.total)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-lg font-semibold text-brand-text">Produk Teratas</p>
            <p className="text-sm text-brand-subtext">Pantau performa produk dengan rating dan stok.</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left text-gray-600">
            <thead className="uppercase text-xs text-gray-500 bg-gray-50">
              <tr>
                <th className="px-4 py-3 font-medium text-gray-500">#</th>
                <th className="px-4 py-3 font-medium text-gray-500">Produk</th>
                <th className="px-4 py-3 font-medium text-gray-500">Harga</th>
                <th className="px-4 py-3 font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 font-medium text-gray-500">Rating</th>
                <th className="px-4 py-3 font-medium text-gray-500 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {topProducts.map((product, index) => {
                const inStock = product.stock > 0;
                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-500">{index + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-4">
                        <img
                          src={
                            product.image ||
                            `https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=80&h=80&fit=crop&auto=format&sig=${index}`
                          }
                          alt={product.name}
                          className="h-14 w-14 rounded-lg object-cover flex-shrink-0"
                          loading="lazy"
                        />
                        <div>
                          <p className="font-medium text-brand-text">{product.name}</p>
                          <p className="text-sm text-brand-subtext">
                            {(product.description || '').slice(0, 60)}
                            {product.description.length > 60 ? '...' : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-brand-text">{formatCurrency(product.price)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                          inStock
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                            : 'bg-rose-50 text-rose-600 border border-rose-100'
                        }`}
                      >
                        {inStock ? 'Tersedia' : 'Stok Habis'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2 text-brand-text font-medium">
                        <Star className="w-4 h-4 fill-yellow-400 stroke-yellow-400" />
                        {product.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 justify-center">
                        <button
                          onClick={() => onEditProduct(product)}
                          className="text-indigo-600 hover:text-indigo-700 transition-colors"
                          aria-label={`Edit ${product.name}`}
                        >
                          <PencilLine size={18} />
                        </button>
                        <button
                          onClick={() => onDeleteProduct(product.id)}
                          className="text-rose-500 hover:text-rose-600 transition-colors"
                          aria-label={`Hapus ${product.name}`}
                        >
                          <TrashIcon size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!topProducts.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-brand-subtext italic">
                    Belum ada data produk untuk ditampilkan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

type AdminView = 'dashboard' | 'products' | 'orders';

const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [view, setView] = useState<AdminView>('dashboard');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [productError, setProductError] = useState<string | null>(null);
  const [pendingEditProduct, setPendingEditProduct] = useState<AdminProduct | null>(null);

  const dashboardOrders = initialOrders;

  const overviewData = useMemo(() => buildOverviewData(dashboardOrders), [dashboardOrders]);
  const recentSales = useMemo(() => buildRecentSales(dashboardOrders), [dashboardOrders]);

  const totalRevenue = useMemo(() => dashboardOrders.reduce((sum, order) => sum + order.total, 0), [dashboardOrders]);
  const totalPaidOrders = dashboardOrders.length;
  const totalCustomers = useMemo(() => Math.max(dashboardOrders.length * 3, 12), [dashboardOrders.length]);
  const totalSales = useMemo(
    () => dashboardOrders.reduce((sum, order) => sum + order.items.length, 0),
    [dashboardOrders],
  );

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

  const handleEditFromDashboard = useCallback((product: AdminProduct) => {
    setPendingEditProduct(product);
    setView('products');
  }, []);

  const clearPendingEdit = useCallback(() => setPendingEditProduct(null), []);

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
      <aside className="w-64 bg-white p-4 flex flex-col shadow-lg flex-shrink-0">
        <nav className="flex-1 space-y-2">
          <SidebarItem
            icon={<LayoutDashboard className="w-5 h-5" />}
            label="Dashboard"
            active={view === 'dashboard'}
            onClick={() => setView('dashboard')}
          />
          <SidebarItem
            icon={<Box className="w-5 h-5" />}
            label="Produk"
            active={view === 'products'}
            onClick={() => setView('products')}
          />
          <SidebarItem
            icon={<ClipboardList className="w-5 h-5" />}
            label="Pesanan"
            active={view === 'orders'}
            onClick={() => setView('orders')}
          />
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
