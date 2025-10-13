import React from 'react';
import { ArrowLeft, Package, MapPin, CreditCard, Truck, Check } from 'lucide-react';

const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

const statusMap: { [key: string]: { text: string; bg: string; text_color: string; } } = {
  PROCESSING: { text: 'Diproses', bg: 'bg-blue-100', text_color: 'text-blue-700' },
  SHIPPED: { text: 'Dikirim', bg: 'bg-yellow-100', text_color: 'text-yellow-700' },
  DELIVERED: { text: 'Selesai', bg: 'bg-green-100', text_color: 'text-green-700' },
  CANCELLED: { text: 'Dibatalkan', bg: 'bg-red-100', text_color: 'text-red-700' },
};

const InfoCard = ({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) => (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h2 className="text-xl font-semibold text-brand-text mb-4 flex items-center gap-2">{icon} {title}</h2>
        <div className="space-y-2 text-sm text-brand-subtext">{children}</div>
    </div>
);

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

const OrderDetail = ({ order, onBack }: { order: any, onBack: () => void }) => {
  if (!order) {
    return <div>Pesanan tidak ditemukan.</div>;
  }

  const statusStyle = statusMap[order.orderStatus] || statusMap.PROCESSING;

  return (
    <section className="flex-1 min-w-0 animate-fade-in w-full">
        <header className="mb-8 flex items-center gap-4">
            <button onClick={onBack} className="text-gray-500 hover:text-indigo-600">
                <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
                <h1 className="text-4xl font-bold text-brand-text">Detail Pesanan</h1>
                <p className="text-lg text-brand-subtext">ID Pesanan: #{order.id.substring(0, 8)}</p>
            </div>
      </header>

      <div className="space-y-8">
        <div className={`p-4 rounded-lg flex justify-between items-center ${statusStyle.bg}`}>
            <span className={`font-bold text-lg ${statusStyle.text_color}`}>Status: {statusStyle.text}</span>
            <span className="text-sm text-brand-subtext">Tanggal Pesan: {new Date(order.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold mb-4 text-brand-text flex items-center gap-2"><Truck className="w-6 h-6"/> Detail Status</h2>
            {order.trackingNumber ? (
                <>
                    <p className="text-sm text-brand-subtext mb-6">No. Resi: <span className="font-semibold text-indigo-600">{order.trackingNumber}</span></p>
                    <div className="space-y-6">
                        {generateMockTracking(order.createdAt).map((event, index) => (
                        <TrackingStep key={index} event={event} isLast={index === generateMockTracking(order.createdAt).length - 1} />
                        ))}
                    </div>
                </>
            ) : (
                <div className="space-y-6 pt-2">
                     <TrackingStep event={{ status: 'Pesanan dibuat', date: new Date(order.createdAt).toLocaleString('id-ID'), location: 'Gudang Penjual', isCompleted: true, isActive: true }} isLast={true} />
                     <p className='text-center text-sm text-brand-subtext pt-4'>Nomor resi akan muncul setelah pesanan dikirim oleh penjual.</p>
                </div>
            )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
            <InfoCard icon={<Package className="w-6 h-6" />} title="Ringkasan Produk">
                {order.orderItems.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-4 py-2 border-b last:border-none">
                        <img src={item.image} alt={item.title} className="w-12 h-12 rounded-md bg-gray-100" />
                        <div>
                            <p className="font-semibold text-brand-text">{item.title}</p>
                            <p className="text-xs">{item.quantity} x {formatCurrency(item.price)}</p>
                        </div>
                        <p className="font-semibold ml-auto">{formatCurrency(item.quantity * item.price)}</p>
                    </div>
                ))}
            </InfoCard>

            <InfoCard icon={<MapPin className="w-6 h-6" />} title="Info Pengiriman">
                <p><strong className="font-semibold text-brand-text">Penerima:</strong> {order.shippingInfo.fullName}</p>
                <p><strong className="font-semibold text-brand-text">Telepon:</strong> {order.shippingInfo.phone}</p>
                <p className="whitespace-pre-line"><strong className="font-semibold text-brand-text">Alamat:</strong> {`${order.shippingInfo.address}, ${order.shippingInfo.city}, ${order.shippingInfo.state} ${order.shippingInfo.pincode}`}</p>
            </InfoCard>
        </div>
        
        <InfoCard icon={<CreditCard className="w-6 h-6" />} title="Ringkasan Pembayaran">
            <div className="flex justify-between"><p>Subtotal:</p> <p>{formatCurrency(order.totalPrice - order.shippingPrice - order.taxPrice)}</p></div>
            <div className="flex justify-between"><p>Pengiriman:</p> <p>{formatCurrency(order.shippingPrice)}</p></div>
            <div className="flex justify-between"><p>Pajak:</p> <p>{formatCurrency(order.taxPrice)}</p></div>
            <div className="border-t my-2"></div>
            <div className="flex justify-between font-bold text-lg"><p>Total:</p> <p>{formatCurrency(order.totalPrice)}</p></div>
            <div className="flex justify-between"><p>Metode:</p> <p>{order.payment.paymentType}</p></div>
            <div className="flex justify-between"><p>Status:</p> <p className={`font-semibold ${order.payment.paymentStatus === 'PAID' ? 'text-green-600' : 'text-yellow-600'}`}>{order.payment.paymentStatus}</p></div>
        </InfoCard>
      </div>
    </section>
  );
};

export default OrderDetail;
