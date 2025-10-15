import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Truck, PackageCheck, Package, PackageX, Loader, Navigation } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import { apiFetchWithAuth, parseJson } from '../../services/apiClient';
import type { Order, OrderStatus } from '../../types';
import {
  subscribeToOrderUpdates,
  type OrderRealtimeEvent,
} from '../../services/orderUpdates';

const statusMap: Record<OrderStatus, { text: string; bg: string; text_color: string; icon: React.ReactNode }> = {
  PROCESSING: { text: 'Diproses', bg: 'bg-blue-100', text_color: 'text-blue-700', icon: <Package className="w-4 h-4 mr-1.5" /> },
  SHIPPED: { text: 'Dikirim', bg: 'bg-yellow-100', text_color: 'text-yellow-700', icon: <Truck className="w-4 h-4 mr-1.5" /> },
  IN_TRANSIT: { text: 'Dalam Perjalanan', bg: 'bg-purple-100', text_color: 'text-purple-700', icon: <Navigation className="w-4 h-4 mr-1.5" /> },
  DELIVERED: { text: 'Selesai', bg: 'bg-green-100', text_color: 'text-green-700', icon: <PackageCheck className="w-4 h-4 mr-1.5" /> },
  CANCELLED: { text: 'Dibatalkan', bg: 'bg-red-100', text_color: 'text-red-700', icon: <PackageX className="w-4 h-4 mr-1.5" /> },
};

const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const style = statusMap[status] ?? statusMap.PROCESSING;
  return (
    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${style.bg} ${style.text_color}`}>
      {style.icon}
      {style.text}
    </div>
  );
};

const OrderHistory: React.FC<{ onShowDetail: (order: Order) => void }> = ({ onShowDetail }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  type FilterStatus = 'Semua' | 'Diproses' | 'Dikirim' | 'Dalam Perjalanan' | 'Selesai';
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('Semua');

  const getTimestamp = useCallback((value?: string) => {
    if (!value) {
      return 0;
    }
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? 0 : time;
  }, []);

  const sortOrdersByCreatedAt = useCallback(
    (collection: Order[]) =>
      [...collection].sort(
        (left, right) => getTimestamp(right.createdAt) - getTimestamp(left.createdAt),
      ),
    [getTimestamp],
  );

  const fetchOrders = useCallback(async (withLoader: boolean) => {
    if (withLoader) setIsLoading(true);
    try {
      const response = await apiFetchWithAuth('/orders');
      const data = await parseJson<Order[]>(response);
      setOrders(sortOrdersByCreatedAt(data));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengambil riwayat pesanan.');
    } finally {
      if (withLoader) setIsLoading(false);
    }
  }, [sortOrdersByCreatedAt]);

  const handleRealtimeEvent = useCallback(
    (event: OrderRealtimeEvent) => {
      if (!event?.order || !event.order.id) {
        return;
      }

      const normalizedOrder = { ...event.order } as Order;

      setOrders(prevOrders => {
        if (event.type === 'ORDER_DELETED') {
          return prevOrders.filter(order => order.id !== event.order.id);
        }

        const existingIndex = prevOrders.findIndex(order => order.id === event.order.id);

        if (existingIndex === -1) {
          return sortOrdersByCreatedAt([normalizedOrder, ...prevOrders]);
        }

        const next = [...prevOrders];
        next[existingIndex] = { ...next[existingIndex], ...event.order };
        return sortOrdersByCreatedAt(next);
      });

      setIsLoading(false);
      setError(null);
    },
    [sortOrdersByCreatedAt],
  );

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

  const filteredOrders = useMemo(() => {
    if (activeFilter === 'Semua') return orders;
    const backendStatus = (Object.keys(statusMap) as OrderStatus[]).find(
      key => statusMap[key].text === activeFilter
    );
    return backendStatus ? orders.filter(order => order.orderStatus === backendStatus) : orders;
  }, [orders, activeFilter]);

  const TABS: FilterStatus[] = ['Semua', 'Diproses', 'Dikirim', 'Dalam Perjalanan', 'Selesai'];

  if (isLoading) {
    return <div className="flex justify-center items-center p-10"><Loader className="animate-spin w-10 h-10 text-indigo-600"/></div>;
  }

  if (error) {
    return <div className="text-center p-10 bg-red-50 rounded-lg text-red-600">{error}</div>;
  }

  return (
    <section className="flex-1 min-w-0 animate-fade-in w-full">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-brand-text mb-2">Riwayat Pesanan</h1>
        <p className="text-lg text-brand-subtext">Pantau status pesanan dan lihat riwayat pembelian Anda.</p>
      </header>

      <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
              {TABS.map(tab => (
                  <button 
                      key={tab} 
                      onClick={() => setActiveFilter(tab)}
                      className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${activeFilter === tab ? 'bg-indigo-600 text-white' : 'bg-white text-brand-subtext hover:bg-gray-100'}`}
                  >
                      {tab}
                  </button>
              ))}
          </div>

          <div className="space-y-5">
          {filteredOrders.length > 0 ? (
              filteredOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl p-5 shadow-lg">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-2">
                          <div>
                              <h3 className="font-bold text-lg text-brand-text">#{order.id.substring(0, 8)}</h3>
                              <p className="text-sm text-brand-subtext">{new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                          </div>
                          <OrderStatusBadge status={order.orderStatus} />
                      </div>
                      <div className="flex items-center gap-3 my-4">
                          <div className="flex -space-x-4">
                              {(order.orderItems ?? []).slice(0, 4).map((item, index) => (
                                  <img key={`${order.id}-${item.id ?? index}`} src={item.image} alt={item.title} className="w-16 h-16 object-cover rounded-lg bg-gray-100 border-2 border-white"/>
                              ))}
                          </div>
                          {(order.orderItems?.length ?? 0) > 4 && (
                              <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-brand-subtext border-2 border-white">
                                  +{(order.orderItems?.length ?? 0) - 4}
                              </div>
                          )}
                      </div>
                      <div className="border-t border-gray-200 pt-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                          <div>
                              <span className="text-sm text-brand-subtext">Total Belanja</span>
                              <p className="font-bold text-xl text-indigo-600">{formatCurrency(order.totalPrice)}</p>
                          </div>
                          <button onClick={() => onShowDetail(order)} className="px-6 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 text-sm transition-all">Lihat Detail</button>
                      </div>
                  </div>
              ))
          ) : (
               <div className="text-center py-10 bg-white rounded-2xl shadow-lg">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4"/>
                  <h3 className="text-xl font-semibold text-brand-text">Tidak Ada Pesanan</h3>
                  <p className="text-brand-subtext mt-2">Anda belum memiliki pesanan dengan status ini.</p>
              </div>
          )}
          </div>
      </div>
    </section>
  );
};

export default OrderHistory;
