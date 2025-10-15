import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Package, MapPin, CreditCard, Truck, Check, RefreshCw, XCircle, X } from 'lucide-react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, type StripeElementsOptions } from '@stripe/stripe-js';
import { formatCurrency } from '../../utils/currency';
import { apiFetchWithAuth, parseJson } from '../../services/apiClient';
import type { Order, OrderStatus } from '../../types';
import { requestOrderPaymentIntent } from '../../services/orderApi';
import type { OrderPaymentSession } from '../../services/orderApi';
import StripePaymentForm from '../../components/payments/StripePaymentForm';
import {
  subscribeToOrderUpdates,
  type OrderRealtimeEvent,
} from '../../services/orderUpdates';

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
  const [paymentSession, setPaymentSession] = useState<OrderPaymentSession | null>(null);
  const [paymentFormError, setPaymentFormError] = useState<string | null>(null);
  const [paymentInitError, setPaymentInitError] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isLoadingPaymentSession, setIsLoadingPaymentSession] = useState(false);

  const stripePromise = useMemo(() => {
    if (!paymentSession?.stripePublishableKey) {
      return null;
    }
    return loadStripe(paymentSession.stripePublishableKey);
  }, [paymentSession?.stripePublishableKey]);

  const paymentElementsOptions = useMemo<StripeElementsOptions | undefined>(() => {
    if (!paymentSession) {
      return undefined;
    }
    return {
      clientSecret: paymentSession.paymentIntentClientSecret,
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: '#4f46e5',
        },
        labels: 'floating',
      },
    };
  }, [paymentSession]);

  useEffect(() => {
    setOrderData(order);
  }, [order]);

  const handleOpenPaymentModal = async () => {
    if (!orderData?.id) return;

    setIsLoadingPaymentSession(true);
    setPaymentInitError(null);
    setPaymentFormError(null);

    try {
      const session = await requestOrderPaymentIntent(orderData.id);

      if (!session.stripePublishableKey || !session.paymentIntentClientSecret) {
        setPaymentInitError('Konfigurasi Stripe belum tersedia. Hubungi administrator.');
        return;
      }

      setPaymentSession(session);
      setIsPaymentModalOpen(true);
    } catch (err) {
      setPaymentInitError(err instanceof Error ? err.message : 'Gagal memulai pembayaran.');
    } finally {
      setIsLoadingPaymentSession(false);
    }
  };

  const handleReloadPaymentSession = async () => {
    if (!orderData?.id) return;

    setIsLoadingPaymentSession(true);
    setPaymentFormError(null);

    try {
      const session = await requestOrderPaymentIntent(orderData.id);

      if (!session.stripePublishableKey || !session.paymentIntentClientSecret) {
        setPaymentFormError('Konfigurasi Stripe belum tersedia. Hubungi administrator.');
        return;
      }

      setPaymentSession(session);
    } catch (err) {
      setPaymentFormError(err instanceof Error ? err.message : 'Gagal memuat ulang sesi pembayaran.');
    } finally {
      setIsLoadingPaymentSession(false);
    }
  };

  const handleClosePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setPaymentSession(null);
    setPaymentFormError(null);
    setPaymentInitError(null);
  };

  useEffect(() => {
    if (orderData?.payment?.paymentStatus === 'PAID' && isPaymentModalOpen) {
      setIsPaymentModalOpen(false);
      setPaymentSession(null);
      setPaymentFormError(null);
    }
  }, [orderData?.payment?.paymentStatus, isPaymentModalOpen]);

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

  const handleStripePaymentSuccess = async () => {
    setPaymentFormError(null);
    await fetchOrderDetail(true);
    setIsPaymentModalOpen(false);
    setPaymentSession(null);
    setPaymentInitError(null);
  };

  const handleRealtimeEvent = useCallback(
    (event: OrderRealtimeEvent) => {
      if (!order?.id || !event?.order || event.order.id !== order.id) {
        return;
      }

      setOrderData(prev => {
        if (prev) {
          return { ...prev, ...event.order } as Order;
        }
        return { ...(event.order as Order) };
      });
      setError(null);
      setIsLoading(false);
    },
    [order?.id],
  );

  useEffect(() => {
    if (!order?.id) return;

    const controller = { active: true };
    fetchOrderDetail(true, controller);

    const unsubscribe = subscribeToOrderUpdates(handleRealtimeEvent, {
      onFallbackPoll: () => {
        if (controller.active) {
          void fetchOrderDetail(false, controller);
        }
      },
    });

    return () => {
      controller.active = false;
      unsubscribe();
    };
  }, [order?.id, fetchOrderDetail, handleRealtimeEvent]);

  const timelineSteps = useMemo(() => buildTimelineSteps(orderData), [orderData]);
  const statusStyle = orderData?.orderStatus ? statusMap[orderData.orderStatus] ?? statusMap.PROCESSING : statusMap.PROCESSING;

  if (!order?.id) {
    return <div className="p-6 bg-white rounded-xl shadow">Pesanan tidak ditemukan.</div>;
  }

  return (
    <>
      {isPaymentModalOpen && paymentSession && stripePromise && paymentElementsOptions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <button
              onClick={handleClosePaymentModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-indigo-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-2xl font-semibold text-brand-text mb-2">Bayar Pesanan</h3>
            <p className="text-sm text-brand-subtext mb-4">
              Pesanan #{(orderData?.id ?? order.id).substring(0, 8)} · Total{' '}
              {formatCurrency(orderData?.totalPrice ?? order.totalPrice ?? 0)}
            </p>
            <Elements stripe={stripePromise} options={paymentElementsOptions}>
              <StripePaymentForm onPaymentSuccess={handleStripePaymentSuccess} onError={setPaymentFormError} />
            </Elements>
            {paymentFormError && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{paymentFormError}</span>
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-brand-subtext">
              <span>Stripe mengamankan data pembayaran Anda.</span>
              <button
                onClick={handleReloadPaymentSession}
                disabled={isLoadingPaymentSession}
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 disabled:text-indigo-300"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingPaymentSession ? 'animate-spin' : ''}`} />
                {isLoadingPaymentSession ? 'Memuat...' : 'Muat ulang sesi'}
              </button>
            </div>
          </div>
        </div>
      )}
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
            {orderData.payment.paymentStatus !== 'PAID' && (
              <>
                <div className="border-t my-3"></div>
                <button
                  onClick={handleOpenPaymentModal}
                  disabled={isLoadingPaymentSession}
                  className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-opacity-90 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed"
                >
                  {isLoadingPaymentSession ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Menyiapkan...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      Bayar Sekarang
                    </>
                  )}
                </button>
                {paymentInitError && (
                  <p className="mt-2 text-xs text-red-600 text-center">{paymentInitError}</p>
                )}
              </>
            )}
          </InfoCard>
        )}
      </div>
    </section>
    </>
  );
};

export default OrderDetail;
