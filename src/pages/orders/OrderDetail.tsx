import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Package, MapPin, CreditCard, Truck, Check, RefreshCw, XCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import { apiFetchWithAuth, parseJson } from '../../services/apiClient';
import type { Order, OrderStatus } from '../../types';

type TrackingTimelineStep = {
  status: OrderStatus;
  label: string;
  timestamp: string | null;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
  isCancelled?: boolean;
  hasOccurred: boolean;
};

const STATUS_FLOW: OrderStatus[] = ['PROCESSING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'];

const statusMap: Record<OrderStatus, { text: string; bg: string; textColor: string }> = {
  PROCESSING: { text: 'Diproses', bg: 'bg-blue-100', textColor: 'text-blue-700' },
  SHIPPED: { text: 'Dikirim', bg: 'bg-yellow-100', textColor: 'text-yellow-700' },
  IN_TRANSIT: { text: 'Dalam Perjalanan', bg: 'bg-purple-100', textColor: 'text-purple-700' },
  DELIVERED: { text: 'Selesai', bg: 'bg-green-100', textColor: 'text-green-700' },
  CANCELLED: { text: 'Dibatalkan', bg: 'bg-red-100', textColor: 'text-red-700' },
};

const STATUS_DESCRIPTIONS: Record<OrderStatus, string> = {
  PROCESSING: 'Pesanan diterima dan sedang diproses oleh penjual.',
  SHIPPED: 'Pesanan sudah dikirim dan menunggu penjemputan kurir.',
  IN_TRANSIT: 'Pesanan dalam perjalanan menuju alamat tujuan.',
  DELIVERED: 'Pesanan berhasil diterima oleh pembeli.',
  CANCELLED: 'Pesanan dibatalkan oleh penjual atau pembeli.',
};

const formatTimelineDate = (value?: string | null) => {
  if (!value) return null;
  return new Date(value).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const InfoCard = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl p-6 shadow-lg">
    <h2 className="text-xl font-semibold text-brand-text mb-4 flex items-center gap-2">
      {icon} {title}
    </h2>
    <div className="space-y-2 text-sm text-brand-subtext">{children}</div>
  </div>
);

const buildTimelineSteps = (order: Order | null): TrackingTimelineStep[] => {
  if (!order) return [];

  const updates = [...(order.trackingUpdates ?? [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const updatesByStatus = new Map<OrderStatus, typeof updates[number]>();
  updates.forEach((update) => {
    if (!updatesByStatus.has(update.status)) {
      updatesByStatus.set(update.status, update);
    }
  });

  const activeIndex = STATUS_FLOW.indexOf(order.orderStatus);
  const reachedIndex = STATUS_FLOW.reduce(
    (max, status, idx) => (updatesByStatus.has(status) ? Math.max(max, idx) : max),
    -1
  );
  const completedIndex = activeIndex >= 0 ? Math.max(activeIndex, reachedIndex) : reachedIndex;

    const steps: TrackingTimelineStep[] = STATUS_FLOW.map((status, index) => {
      const update = updatesByStatus.get(status);
      const isCurrentStatus = order.orderStatus === status;
      const hasOccurred = Boolean(update);
      let isCompleted =
        hasOccurred &&
        (index < completedIndex || (index === completedIndex && completedIndex !== -1 && !isCurrentStatus));
      if (isCurrentStatus && order.orderStatus === 'DELIVERED') {
        isCompleted = true;
      }
      const isActive = isCurrentStatus && order.orderStatus !== 'DELIVERED';

    return {
      status,
      label: statusMap[status]?.text ?? status,
      timestamp: formatTimelineDate(update?.createdAt ?? null),
      description: update?.description ?? STATUS_DESCRIPTIONS[status],
      isCompleted,
      isActive: isActive || (isCurrentStatus && order.orderStatus === 'DELIVERED'),
      hasOccurred,
    };
  });

  if (order.orderStatus === 'CANCELLED' || updatesByStatus.has('CANCELLED')) {
    const cancelUpdate = updatesByStatus.get('CANCELLED');
    steps.push({
      status: 'CANCELLED',
      label: statusMap.CANCELLED.text,
      timestamp: formatTimelineDate(cancelUpdate?.createdAt ?? null),
      description: cancelUpdate?.description ?? STATUS_DESCRIPTIONS.CANCELLED,
      isCompleted: false,
      isActive: true,
      hasOccurred: Boolean(cancelUpdate),
      isCancelled: true,
    });
  }

  return steps;
};

const TrackingStep: React.FC<{ step: TrackingTimelineStep; isLast: boolean }> = ({ step, isLast }) => (
  <div className="relative pl-10">
    {!isLast && (
      <div
        className={`absolute left-3 top-6 w-0.5 h-full ${
          step.isCompleted || step.isActive ? 'bg-indigo-200' : 'bg-gray-200'
        }`}
      ></div>
    )}
    <div
      className={`absolute left-0 top-3 w-8 h-8 rounded-full flex items-center justify-center ${
        step.isCancelled
          ? 'bg-red-500'
          : step.isCompleted
            ? 'bg-indigo-600'
            : step.isActive
              ? 'bg-indigo-600'
              : 'bg-gray-300'
      }`}
    >
      {step.isActive && !step.isCompleted && !step.isCancelled && (
        <span className="absolute inset-0 rounded-full bg-indigo-400 opacity-60 animate-ping" />
      )}
      {step.isCancelled ? (
        <XCircle className="w-5 h-5 text-white" />
      ) : step.isCompleted ? (
        <Check className="w-4 h-4 text-white" />
      ) : (
        <span className="w-2 h-2 rounded-full bg-white" />
      )}
    </div>
    <div className="ml-2">
      <p className="text-xs text-brand-subtext">{step.timestamp ?? 'Menunggu pembaruan berikutnya'}</p>
      <p className={`text-sm font-semibold ${step.hasOccurred || step.isActive ? 'text-brand-text' : 'text-gray-400'}`}>
        {step.label}
      </p>
      <p className="text-xs text-brand-subtext pt-1">{step.description}</p>
    </div>
  </div>
);

interface OrderDetailProps {
  order: Order | null;
  onBack: () => void;
}

const OrderDetail: React.FC<OrderDetailProps> = ({ order, onBack }) => {
  const [orderData, setOrderData] = useState<Order | null>(order);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOrderData(order);
  }, [order]);

  const fetchOrderDetail = useCallback(
    async (withLoader = false, controller?: { active: boolean }) => {
      if (!order?.id) return;

      if (withLoader) setIsLoading(true);
      try {
        const response = await apiFetchWithAuth(`/orders/${order.id}`);
        const data = await parseJson<Order>(response);
        if (!controller || controller.active) {
          setOrderData(data);
          setError(null);
        }
      } catch (err) {
        if (!controller || controller.active) {
          setError(err instanceof Error ? err.message : 'Gagal memuat detail pesanan.');
        }
      } finally {
        if (withLoader && (!controller || controller.active)) {
          setIsLoading(false);
        }
      }
    },
    [order?.id]
  );

  useEffect(() => {
    if (!order?.id) return;

    const controller = { active: true };
    fetchOrderDetail(true, controller);

    const interval = setInterval(() => {
      fetchOrderDetail(false, controller);
    }, 10000);

    return () => {
      controller.active = false;
      clearInterval(interval);
    };
  }, [order?.id, fetchOrderDetail]);

  const timelineSteps = useMemo(() => buildTimelineSteps(orderData), [orderData]);
  const statusStyle = orderData?.orderStatus ? statusMap[orderData.orderStatus] ?? statusMap.PROCESSING : statusMap.PROCESSING;

  if (!order?.id) {
    return <div className="p-6 bg-white rounded-xl shadow">Pesanan tidak ditemukan.</div>;
  }

  return (
    <section className="flex-1 min-w-0 animate-fade-in w-full">
      <header className="mb-8 flex items-center gap-4">
        <button onClick={onBack} className="text-gray-500 hover:text-indigo-600 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h1 className="text-4xl font-bold text-brand-text">Detail Pesanan</h1>
          <p className="text-lg text-brand-subtext">ID Pesanan: #{order.id.substring(0, 8)}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={() => fetchOrderDetail(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Segarkan
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <div className="space-y-8">
        <div className={`p-4 rounded-lg flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 ${statusStyle.bg}`}>
          <span className={`font-bold text-lg ${statusStyle.textColor}`}>Status: {statusStyle.text}</span>
          <span className="text-sm text-brand-subtext">
            Tanggal Pesan:{' '}
            {new Date(order.createdAt).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </span>
          {orderData?.trackingNumber && (
            <span className="text-sm font-semibold text-indigo-700 sm:ml-auto">
              No. Resi: {orderData.trackingNumber}
            </span>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <Truck className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-semibold text-brand-text">Pelacakan Pengiriman</h2>
          </div>
          {timelineSteps.length > 0 ? (
            <div className="space-y-6">
              {timelineSteps.map((step, index) => (
                <TrackingStep key={`${step.status}-${index}`} step={step} isLast={index === timelineSteps.length - 1} />
              ))}
            </div>
          ) : (
            <div className="space-y-6 pt-2">
              <p className="text-sm text-brand-subtext">
                Pembaruan status akan muncul secara otomatis setelah penjual mulai memproses pesanan Anda.
              </p>
            </div>
          )}
        </div>

        {isLoading && (
          <div className="bg-indigo-50 border border-indigo-100 text-indigo-600 text-sm rounded-lg px-4 py-3">
            Memuat pembaruan status terkini...
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <InfoCard icon={<Package className="w-6 h-6" />} title="Ringkasan Produk">
            {orderData?.orderItems?.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-2 border-b last:border-none">
                <img src={item.image} alt={item.title} className="w-12 h-12 rounded-md bg-gray-100 object-cover" />
                <div>
                  <p className="font-semibold text-brand-text">{item.title}</p>
                  <p className="text-xs text-brand-subtext">
                    {item.quantity} x {formatCurrency(item.price)}
                  </p>
                </div>
                <p className="font-semibold ml-auto text-brand-text">{formatCurrency(item.quantity * item.price)}</p>
              </div>
            ))}
          </InfoCard>

          {orderData?.shippingInfo && (
            <InfoCard icon={<MapPin className="w-6 h-6" />} title="Info Pengiriman">
              <p>
                <strong className="font-semibold text-brand-text">Penerima:</strong> {orderData.shippingInfo.fullName}
              </p>
              <p>
                <strong className="font-semibold text-brand-text">Telepon:</strong> {orderData.shippingInfo.phone}
              </p>
              <p className="whitespace-pre-line">
                <strong className="font-semibold text-brand-text">Alamat:</strong>{' '}
                {`${orderData.shippingInfo.address}, ${orderData.shippingInfo.city}, ${orderData.shippingInfo.state} ${orderData.shippingInfo.pincode}`}
              </p>
            </InfoCard>
          )}
        </div>

        {orderData?.payment && (
          <InfoCard icon={<CreditCard className="w-6 h-6" />} title="Ringkasan Pembayaran">
            <div className="flex justify-between">
              <p>Subtotal:</p>
              <p>{formatCurrency((orderData.totalPrice ?? 0) - (orderData.shippingPrice ?? 0) - (orderData.taxPrice ?? 0))}</p>
            </div>
            <div className="flex justify-between">
              <p>Pengiriman:</p>
              <p>{formatCurrency(orderData.shippingPrice ?? 0)}</p>
            </div>
            <div className="flex justify-between">
              <p>Pajak:</p>
              <p>{formatCurrency(orderData.taxPrice ?? 0)}</p>
            </div>
            <div className="border-t my-2"></div>
            <div className="flex justify-between font-bold text-lg text-brand-text">
              <p>Total:</p>
              <p>{formatCurrency(orderData.totalPrice ?? 0)}</p>
            </div>
            <div className="flex justify-between">
              <p>Metode:</p>
              <p>{orderData.payment.paymentType}</p>
            </div>
            <div className="flex justify-between">
              <p>Status Pembayaran:</p>
              <p
                className={`font-semibold ${
                  orderData.payment.paymentStatus === 'PAID' ? 'text-green-600' : 'text-yellow-600'
                }`}
              >
                {orderData.payment.paymentStatus}
              </p>
            </div>
          </InfoCard>
        )}
      </div>
    </section>
  );
};

export default OrderDetail;
