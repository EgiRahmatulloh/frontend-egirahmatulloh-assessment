import React, { useCallback, useEffect, useState } from 'react';
import type { Order } from '../../types';
import { formatCurrency } from './utils';
import { apiFetchWithAuth, parseJson } from '../../services/apiClient';
import {
  subscribeToOrderUpdates,
  type OrderRealtimeEvent,
} from '../../services/orderUpdates';

const statusStyles: Record<string, string> = {
  Diproses: 'bg-blue-100 text-blue-700',
  Dikirim: 'bg-yellow-100 text-yellow-700',
  'Dalam Perjalanan': 'bg-purple-100 text-purple-700',
  Selesai: 'bg-green-100 text-green-700',
  Dibatalkan: 'bg-red-100 text-red-700',
  PROCESSING: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-yellow-100 text-yellow-700',
  IN_TRANSIT: 'bg-purple-100 text-purple-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const getTimestamp = (value?: string) => {
  if (!value) {
    return 0;
  }

  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const sortOrdersByCreatedAt = (collection: Order[]) =>
  [...collection].sort((left, right) => getTimestamp(right.createdAt) - getTimestamp(left.createdAt));

const OrderManagement: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (withLoader = true) => {
    try {
      if (withLoader) {
        setLoading(true);
      }
      const response = await apiFetchWithAuth('/orders/all');
      const data = await parseJson<Order[]>(response);
      console.log('Fetched orders:', data);
      setOrders(sortOrdersByCreatedAt(data));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengambil pesanan');
    } finally {
      if (withLoader) {
        setLoading(false);
      }
    }
  }, []);

  const handleRealtimeEvent = useCallback((event: OrderRealtimeEvent) => {
    if (!event?.order || !event.order.id) {
      return;
    }

    const normalizedOrder = { ...event.order } as Order;

    setOrders(prev => {
      if (event.type === 'ORDER_DELETED') {
        return prev.filter(order => order.id !== event.order.id);
      }

      const existingIndex = prev.findIndex(order => order.id === event.order.id);

      if (existingIndex === -1) {
        return sortOrdersByCreatedAt([normalizedOrder, ...prev]);
      }

      const next = [...prev];
      next[existingIndex] = { ...next[existingIndex], ...event.order };
      return sortOrdersByCreatedAt(next);
    });

    setLoading(false);
    setError(null);
  }, []);

  useEffect(() => {
    let active = true;

    fetchOrders(true);

    const unsubscribe = subscribeToOrderUpdates(handleRealtimeEvent, {
      onFallbackPoll: () => {
        if (active) {
          void fetchOrders(false);
        }
      },
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [fetchOrders, handleRealtimeEvent]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const response = await apiFetchWithAuth(`/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Gagal memperbarui status pesanan');
      }

      const updatedOrder = await parseJson<Order>(response);

      setOrders(prevOrders =>
        prevOrders.map(order => (order.id === orderId ? updatedOrder : order))
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status pesanan');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Memuat data pesanan...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">Error: {error}</div>;
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Pesanan</h1>
        <p className="mt-1 text-sm text-gray-600">Lacak dan kelola semua pesanan pelanggan.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          {orders.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Belum ada pesanan yang tersedia.</div>
          ) : (
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold">Pelanggan</th>
                  <th scope="col" className="px-6 py-4 font-semibold hidden md:table-cell">Tanggal</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Status</th>
                  <th scope="col" className="px-6 py-4 font-semibold hidden sm:table-cell">Total</th>
                  <th scope="col" className="px-6 py-4 font-semibold text-center">Ubah Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      <div className="flex items-center gap-3">
                        <img src={order.user?.avatar || `https://ui-avatars.com/api/?name=${order.user?.name?.charAt(0)}&color=7F9CF5&background=EBF4FF`} alt={order.user?.name || 'Avatar'} className="w-10 h-10 rounded-full object-cover" />
                        <div>
                          <div>{order.user?.name ?? 'N/A'}</div>
                          <div className="text-xs text-gray-500">{order.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700 hidden md:table-cell">{new Date(order.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${statusStyles[order.orderStatus]}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-800 hidden sm:table-cell">{formatCurrency(order.totalPrice)}</td>
                    <td className="px-6 py-4 text-center">
                      <select
                        value={order.orderStatus}
                        onChange={e => handleStatusChange(order.id, e.target.value)}
                        className="bg-white border border-gray-300 text-gray-800 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2 transition-colors hover:bg-gray-50"
                      >
                        <option value="PROCESSING">Processing</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="IN_TRANSIT">In Transit</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;
