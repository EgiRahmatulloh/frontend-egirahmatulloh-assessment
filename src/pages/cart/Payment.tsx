import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CreditCard, MapPin, Package, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, type StripeElementsOptions } from '@stripe/stripe-js';
import CheckoutSteps from './CheckoutSteps';
import { paymentMethods } from '../../components/products/data';
import { formatCurrency } from '../../utils/currency';
import type { OrderPaymentSession } from '../../services/orderApi';
import StripePaymentForm from '../../components/payments/StripePaymentForm';

interface PaymentProps {
  session: OrderPaymentSession | null;
  onBackToCheckout: () => void;
  onPaymentSuccess: () => Promise<void>;
  onReloadPaymentSession: () => Promise<OrderPaymentSession>;
  selectedPaymentId: string;
}

const Payment: React.FC<PaymentProps> = ({
  session,
  onBackToCheckout,
  onPaymentSuccess,
  onReloadPaymentSession,
  selectedPaymentId,
}) => {
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isReloadingSession, setIsReloadingSession] = useState(false);

  useEffect(() => {
    setPaymentError(null);
  }, [session?.paymentIntentId]);

  const stripePromise = useMemo(() => {
    if (!session?.stripePublishableKey) {
      return null;
    }
    return loadStripe(session.stripePublishableKey);
  }, [session?.stripePublishableKey]);

  const elementsOptions = useMemo<StripeElementsOptions | undefined>(() => {
    if (!session) {
      return undefined;
    }

    return {
      clientSecret: session.paymentIntentClientSecret,
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: '#4f46e5',
        },
        labels: 'floating',
      },
    };
  }, [session]);

  const selectedPayment = useMemo(
    () => paymentMethods.find((method) => method.id === selectedPaymentId),
    [selectedPaymentId],
  );

  const handleReloadSession = async () => {
    setIsReloadingSession(true);
    setPaymentError(null);
    try {
      await onReloadPaymentSession();
    } catch (error) {
      if (error instanceof Error) {
        setPaymentError(error.message);
      } else {
        setPaymentError('Gagal memuat ulang sesi pembayaran.');
      }
    } finally {
      setIsReloadingSession(false);
    }
  };

  if (!session || !stripePromise || !elementsOptions) {
    return (
      <section className="flex-1 min-w-0 animate-fade-in w-full">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-brand-text mb-2">Pembayaran</h1>
          <p className="text-lg text-brand-subtext">
            Sesi pembayaran belum siap. Kembali ke checkout untuk memulai ulang proses.
          </p>
        </header>
        <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
          <button
            onClick={onBackToCheckout}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-opacity-90 transition-all duration-300"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali ke Checkout
          </button>
        </div>
      </section>
    );
  }

  const order = session.order;
  const orderItems = order.orderItems ?? [];
  const subtotal = orderItems.reduce((sum, item) => sum + (item.price ?? 0) * (item.quantity ?? 0), 0);
  const shippingCost = order.shippingPrice ?? 0;
  const taxCost = order.taxPrice ?? 0;
  const totalCost = order.totalPrice ?? subtotal + shippingCost + taxCost;

  return (
    <section className="flex-1 min-w-0 animate-fade-in w-full">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-brand-text mb-2">Pembayaran</h1>
        <p className="text-lg text-brand-subtext">Selesaikan transaksi Anda dengan aman menggunakan Stripe.</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <main className="lg:col-span-2 space-y-6">
          <CheckoutSteps currentStep="Pembayaran" />

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-brand-text mb-4 flex items-center gap-2">
              <Package className="w-6 h-6" />
              Ringkasan Produk
            </h2>
            <div className="space-y-4">
              {orderItems.map((item) => (
                <div key={item.id} className="flex items-center gap-4 pb-4 border-b last:border-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-14 h-14 rounded-lg bg-gray-100 object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-brand-text text-sm">{item.title}</p>
                    <p className="text-xs text-brand-subtext">
                      {item.quantity} x {formatCurrency(item.price ?? 0)}
                    </p>
                  </div>
                  <p className="font-semibold text-brand-text">
                    {formatCurrency((item.price ?? 0) * (item.quantity ?? 0))}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {order.shippingInfo && (
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <h2 className="text-xl font-semibold text-brand-text mb-4 flex items-center gap-2">
                <MapPin className="w-6 h-6" />
                Alamat Pengiriman
              </h2>
              <div className="space-y-2 text-sm text-brand-subtext">
                <p>
                  <strong className="font-semibold text-brand-text">Nama Penerima:</strong>{' '}
                  {order.shippingInfo.fullName}
                </p>
                <p>
                  <strong className="font-semibold text-brand-text">Telepon:</strong>{' '}
                  {order.shippingInfo.phone}
                </p>
                <p className="whitespace-pre-line">
                  <strong className="font-semibold text-brand-text">Alamat:</strong>{' '}
                  {`${order.shippingInfo.address}, ${order.shippingInfo.city}, ${order.shippingInfo.state} ${order.shippingInfo.pincode}`}
                </p>
              </div>
            </div>
          )}
        </main>

        <aside className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-lg h-fit sticky top-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-brand-text mb-2 flex items-center gap-2">
                <CreditCard className="w-6 h-6" />
                Pembayaran Stripe
              </h2>
              {selectedPayment ? (
                <div className="flex items-center gap-3 text-sm text-brand-subtext mb-4">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100">
                    {selectedPayment.icon}
                  </div>
                  <div>
                    <p className="font-medium text-brand-text">{selectedPayment.name}</p>
                    <p className="text-xs text-brand-subtext">{selectedPayment.desc}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-brand-subtext mb-4">
                  Metode pembayaran default digunakan untuk Stripe Checkout.
                </p>
              )}
              <Elements stripe={stripePromise} options={elementsOptions}>
                <StripePaymentForm onPaymentSuccess={onPaymentSuccess} onError={setPaymentError} />
              </Elements>
              {paymentError && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{paymentError}</span>
                </div>
              )}
              {paymentError && (
                <button
                  onClick={handleReloadSession}
                  disabled={isReloadingSession}
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 disabled:text-indigo-300"
                >
                  <RefreshCw className={`w-4 h-4 ${isReloadingSession ? 'animate-spin' : ''}`} />
                  {isReloadingSession ? 'Memuat ulang sesi...' : 'Muat ulang sesi pembayaran'}
                </button>
              )}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-brand-subtext">Subtotal</span>
                <span className="font-medium text-brand-text">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-subtext">Pengiriman</span>
                <span className="font-medium text-brand-text">{formatCurrency(shippingCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-subtext">Pajak</span>
                <span className="font-medium text-brand-text">{formatCurrency(taxCost)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between items-center font-bold text-lg text-brand-text">
                <span>Total</span>
                <span className="text-2xl text-indigo-600">{formatCurrency(totalCost)}</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-green-600 text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Transaksi diamankan oleh Stripe</span>
            </div>

            <button
              onClick={onBackToCheckout}
              className="w-full flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Checkout
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Payment;
