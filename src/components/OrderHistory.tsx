import React, { useState, useMemo } from 'react';
import { initialOrders } from './product';
import type { Order, TrackingEvent } from '../types';
import { Truck, PackageCheck, Package, Check, PackageX } from 'lucide-react';

const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

const statusStyles: { [key: string]: { bg: string; text: string; icon: React.ReactNode } } = {
  Diproses: { bg: 'bg-blue-100', text: 'text-blue-700', icon: <Package className="w-4 h-4 mr-1.5" /> },
  Dikirim: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: <Truck className="w-4 h-4 mr-1.5" /> },
  Selesai: { bg: 'bg-green-100', text: 'text-green-700', icon: <PackageCheck className="w-4 h-4 mr-1.5" /> },
  Dibatalkan: { bg: 'bg-red-100', text: 'text-red-700', icon: <PackageX className="w-4 h-4 mr-1.5" /> },
};

const OrderStatusBadge: React.FC<{ status: Order['status'] }> = ({ status }) => (
  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusStyles[status].bg} ${statusStyles[status].text}`}>
    {statusStyles[status].icon}
    {status}
  </div>
);

const TrackingStep: React.FC<{ event: TrackingEvent; isLast: boolean }> = ({ event, isLast }) => (
  <div className="relative pl-8">
    {!isLast && <div className="absolute left-2 top-4 w-0.5 h-full bg-gray-200"></div>}
    <div className={`absolute left-0 top-2 w-4 h-4 rounded-full ${event.isCompleted || event.isActive ? 'bg-indigo-600' : 'bg-gray-300'}`}>
        {event.isActive && <div className="absolute inset-0 rounded-full bg-indigo-600 animate-ping"></div>}
        {event.isCompleted && !event.isActive && <Check className="w-3 h-3 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"/>}
    </div>
    <p className="text-xs text-brand-subtext">{event.date}</p>
    <p className="text-sm font-semibold text-brand-text">{event.status}</p>
    <p className="text-xs text-brand-subtext">{event.location}</p>
  </div>
);


const OrderHistory: React.FC = () => {
  const [orders] = useState<Order[]>(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | undefined>(orders.find(o => o.status === 'Dikirim') || (orders.length > 0 ? orders[0] : undefined));
  
  type FilterStatus = 'Semua' | 'Diproses' | 'Dikirim' | 'Selesai';
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('Semua');

  const filteredOrders = useMemo(() => {
    if (activeFilter === 'Semua') return orders;
    return orders.filter(order => order.status === activeFilter);
  }, [orders, activeFilter]);

  const TABS: FilterStatus[] = ['Semua', 'Diproses', 'Dikirim', 'Selesai'];

  return (
    <section className="flex-1 min-w-0 animate-fade-in w-full">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-brand-text mb-2">Riwayat Pesanan</h1>
        <p className="text-lg text-brand-subtext">Pantau status pesanan dan lihat riwayat pembelian Anda.</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <main className="lg:col-span-2 space-y-6">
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
                                <h3 className="font-bold text-lg text-brand-text">{order.id}</h3>
                                <p className="text-sm text-brand-subtext">{order.date}</p>
                            </div>
                            <OrderStatusBadge status={order.status} />
                        </div>
                        <div className="flex items-center gap-3 my-4">
                            <div className="flex -space-x-4">
                                {order.items.slice(0, 4).map((item, index) => (
                                    <img key={index} src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg bg-gray-100 border-2 border-white"/>
                                ))}
                            </div>
                            {order.items.length > 4 && (
                                <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-brand-subtext border-2 border-white">
                                    +{order.items.length - 4}
                                </div>
                            )}
                        </div>
                        <div className="border-t border-gray-200 pt-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                            <div>
                                <span className="text-sm text-brand-subtext">Total Belanja</span>
                                <p className="font-bold text-xl text-indigo-600">{formatCurrency(order.total)}</p>
                            </div>
                            <div className="flex gap-3">
                                <button className="px-4 py-2 rounded-lg bg-gray-100 text-brand-text font-semibold hover:bg-gray-200 text-sm">Beli Lagi</button>
                                {order.trackingHistory && (
                                    <button 
                                        onClick={() => setSelectedOrder(order)}
                                        className="px-4 py-2 rounded-lg bg-indigo-100 text-indigo-600 font-semibold hover:bg-indigo-200 text-sm"
                                    >
                                        Lacak Pesanan
                                    </button>
                                )}
                            </div>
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
        </main>

        <aside className="lg:col-span-1">
            {selectedOrder?.trackingHistory ? (
                <div className="bg-white rounded-2xl p-6 shadow-lg h-fit sticky top-6">
                    <h2 className="text-xl font-semibold mb-2 text-brand-text flex items-center gap-2"><Truck className="w-6 h-6"/> Detail Pelacakan</h2>
                    <p className="text-sm text-brand-subtext mb-6">No. Resi: <span className="font-semibold text-indigo-600">{selectedOrder.trackingNumber}</span></p>

                    <div className="space-y-6">
                        {selectedOrder.trackingHistory.map((event, index) => (
                           <TrackingStep key={index} event={event} isLast={index === selectedOrder.trackingHistory!.length - 1} />
                        ))}
                    </div>
                </div>
            ) : (
                 <div className="bg-white rounded-2xl p-6 shadow-lg h-fit sticky top-6 text-center">
                    <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4"/>
                    <h3 className="text-xl font-semibold text-brand-text">Pilih Pesanan</h3>
                    <p className="text-brand-subtext mt-2">Pilih pesanan yang sedang dikirim untuk melihat detail pelacakan.</p>
                </div>
            )}
        </aside>
      </div>
    </section>
  );
};

export default OrderHistory;
