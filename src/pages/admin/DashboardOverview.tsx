import React from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TrendingUp, Star, PencilLine, Trash as TrashIcon } from 'lucide-react';
import type { AdminProduct } from '../../types';
import { formatCurrency } from './utils';
import type { OverviewDatum, RecentSale, StatsCard } from './types';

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
}) => (
  <div className="grid gap-6 min-h-full">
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
              const descriptionPreview = (product.description || '').slice(0, 60);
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
                          {descriptionPreview}
                          {product.description.length > descriptionPreview.length ? '...' : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-brand-text">{formatCurrency(product.price)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                        inStock ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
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

export default DashboardOverview;
