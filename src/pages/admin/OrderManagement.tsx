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
    return <div>Memuat...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-brand-text mb-6">Manajemen Pesanan</h2>
      <div className="bg-white rounded-xl shadow-md overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">Order ID</th>
              <th scope="col" className="px-6 py-3">Tanggal</th>
              <th scope="col" className="px-6 py-3">Status</th>
              <th scope="col" className="px-6 py-3">Total</th>
              <th scope="col" className="px-6 py-3">Pelanggan</th>
              <th scope="col" className="px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-indigo-600">{order.id}</td>
                <td className="px-6 py-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[order.orderStatus]}`}>
                    {order.orderStatus}
                  </span>
                </td>
                <td className="px-6 py-4">{formatCurrency(order.totalPrice)}</td>
                <td className="px-6 py-4">{order.user?.name ?? 'N/A'}</td>
                <td className="px-6 py-4">
                  <select
                    value={order.orderStatus}
                    onChange={e => handleStatusChange(order.id, e.target.value)}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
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
      </div>
    </div>
  );
};

export default OrderManagement;
