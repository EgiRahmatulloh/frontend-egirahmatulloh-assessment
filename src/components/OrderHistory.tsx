// Force re-bundle
import React, { useState, useMemo, useEffect } from 'react';
import { Truck, PackageCheck, Package, Check, PackageX, Loader } from 'lucide-react';

const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

const statusMap: { [key: string]: { text: string; bg: string; text_color: string; icon: React.ReactNode } } = {
  PROCESSING: { text: 'Diproses', bg: 'bg-blue-100', text_color: 'text-blue-700', icon: <Package className="w-4 h-4 mr-1.5" /> },
  SHIPPED: { text: 'Dikirim', bg: 'bg-yellow-100', text_color: 'text-yellow-700', icon: <Truck className="w-4 h-4 mr-1.5" /> },
  DELIVERED: { text: 'Selesai', bg: 'bg-green-100', text_color: 'text-green-700', icon: <PackageCheck className="w-4 h-4 mr-1.5" /> },
  CANCELLED: { text: 'Dibatalkan', bg: 'bg-red-100', text_color: 'text-red-700', icon: <PackageX className="w-4 h-4 mr-1.5" /> },
};

const OrderStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const style = statusMap[status] || statusMap.PROCESSING;
  return (
    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${style.bg} ${style.text_color}`}>
      {style.icon}
      {style.text}
    </div>
  );
};

const generateMockTracking = (orderDate: string) => {
    const date = new Date(orderDate);
    return [
        { status: 'Pesanan dibuat', date: date.toLocaleString('id-ID'), location: 'Gudang Penjual', isCompleted: true, isActive: false },
        { status: 'Pesanan diproses oleh penjual', date: new Date(date.getTime() + 3600000).toLocaleString('id-ID'), location: 'Gudang Penjual', isCompleted: true, isActive: false },
        { status: 'Pesanan diserahkan ke kurir', date: new Date(date.getTime() + 7200000).toLocaleString('id-ID'), location: 'Pusat Sortir Jakarta', isCompleted: true, isActive: false },
        { status: 'Pesanan sedang dalam perjalanan', date: new Date(date.getTime() + 86400000).toLocaleString('id-ID'), location: 'Kota Anda', isCompleted: true, isActive: true },
    ];
};

const TrackingStep: React.FC<{ event: any; isLast: boolean }> = ({ event, isLast }) => (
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

const OrderHistory: React.FC<{ onShowDetail: (order: any) => void }> = ({ onShowDetail }) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  type FilterStatus = 'Semua' | 'Diproses' | 'Dikirim' | 'Selesai';
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('Semua');

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Anda harus login untuk melihat riwayat pesanan.');
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch('http://localhost:3000/api/orders', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setOrders(data);
          // Set selected order for tracking view
          const shippedOrder = data.find((o: any) => o.orderStatus === 'SHIPPED');
          setSelectedOrder(shippedOrder || (data.length > 0 ? data[0] : null));
        } else {
          setError('Gagal mengambil riwayat pesanan.');
        }
      } catch (err) {
        setError('Terjadi kesalahan pada jaringan.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    if (activeFilter === 'Semua') return orders;
    const backendStatus = Object.keys(statusMap).find(key => statusMap[key].text === activeFilter);
    return orders.filter(order => order.orderStatus === backendStatus);
  }, [orders, activeFilter]);

  const TABS: FilterStatus[] = ['Semua', 'Diproses', 'Dikirim', 'Selesai'];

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
                                <h3 className="font-bold text-lg text-brand-text">#{order.id.substring(0, 8)}</h3>
                                <p className="text-sm text-brand-subtext">{new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            </div>
                            <OrderStatusBadge status={order.orderStatus} />
                        </div>
                        <div className="flex items-center gap-3 my-4">
                            <div className="flex -space-x-4">
                                {order.orderItems.slice(0, 4).map((item: any, index: number) => (
                                    <img key={index} src={item.image} alt={item.title} className="w-16 h-16 object-cover rounded-lg bg-gray-100 border-2 border-white"/>
                                ))}
                            </div>
                            {order.orderItems.length > 4 && (
                                <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-brand-subtext border-2 border-white">
                                    +{order.orderItems.length - 4}
                                </div>
                            )}
                        </div>
                        <div className="border-t border-gray-200 pt-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                            <div>
                                <span className="text-sm text-brand-subtext">Total Belanja</span>
                                <p className="font-bold text-xl text-indigo-600">{formatCurrency(order.totalPrice)}</p>
                            </div>
                                                        <div className="flex gap-3">
                                                            <button onClick={() => onShowDetail(order)} className="px-4 py-2 rounded-lg bg-gray-100 text-brand-text font-semibold hover:bg-gray-200 text-sm">Lihat Detail</button>
                                                            <button 
                                                                onClick={() => setSelectedOrder(order)}
                                                                className="px-4 py-2 rounded-lg bg-indigo-100 text-indigo-600 font-semibold hover:bg-indigo-200 text-sm"
                                                            >
                                                                Lacak Pesanan
                                                            </button>
                                                        </div>                        </div>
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
            {selectedOrder ? (
                <div className="bg-white rounded-2xl p-6 shadow-lg h-fit sticky top-6">
                    <h2 className="text-xl font-semibold mb-2 text-brand-text flex items-center gap-2"><Truck className="w-6 h-6"/> Detail Status</h2>
                    <p className="text-sm text-brand-subtext mb-6">No. Pesanan: <span className="font-semibold text-gray-800">#{selectedOrder.id.substring(0, 8)}</span></p>
                    {selectedOrder.trackingNumber ? (
                        <>
                            <p className="text-sm text-brand-subtext mb-6">No. Resi: <span className="font-semibold text-indigo-600">{selectedOrder.trackingNumber}</span></p>
                            <div className="space-y-6">
                                {generateMockTracking(selectedOrder.createdAt).map((event, index) => (
                                <TrackingStep key={index} event={event} isLast={index === generateMockTracking(selectedOrder.createdAt).length - 1} />
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="space-y-6 pt-2">
                             <TrackingStep event={{ status: 'Pesanan dibuat', date: new Date(selectedOrder.createdAt).toLocaleString('id-ID'), location: 'Gudang Penjual', isCompleted: true, isActive: true }} isLast={true} />
                             <p className='text-center text-sm text-brand-subtext pt-4'>Nomor resi akan muncul setelah pesanan dikirim oleh penjual.</p>
                        </div>
                    )}
                </div>
            ) : (
                 <div className="bg-white rounded-2xl p-6 shadow-lg h-fit sticky top-6 text-center">
                    <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4"/>
                    <h3 className="text-xl font-semibold text-brand-text">Pilih Pesanan</h3>
                    <p className="text-brand-subtext mt-2">Pilih pesanan untuk melihat status atau detail pelacakan.</p>
                </div>
            )}
        </aside>
      </div>
    </section>
  );
};

export default OrderHistory;