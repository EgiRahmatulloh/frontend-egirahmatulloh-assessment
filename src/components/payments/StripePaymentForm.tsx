import React, { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';

interface StripePaymentFormProps {
  onPaymentSuccess: () => Promise<void>;
  onError: (message: string | null) => void;
  submitLabel?: string;
}

const StripePaymentForm: React.FC<StripePaymentFormProps> = ({
  onPaymentSuccess,
  onError,
  submitLabel = 'Bayar Sekarang',
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      onError('Stripe belum siap. Silakan tunggu dan coba lagi.');
      return;
    }

    setIsProcessing(true);
    onError(null);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      onError(submitError.message ?? 'Detail pembayaran belum lengkap.');
      setIsProcessing(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (error) {
      onError(error.message ?? 'Pembayaran gagal. Silakan periksa kembali metode pembayaran Anda.');
      setIsProcessing(false);
      return;
    }

    if (paymentIntent && (paymentIntent.status === 'succeeded' || paymentIntent.status === 'processing')) {
      try {
        await onPaymentSuccess();
      } catch (callbackError) {
        console.error('Payment success callback failed:', callbackError);
        onError('Pembayaran berhasil, namun aplikasi gagal memperbarui status. Periksa riwayat pesanan Anda.');
      }
      setIsProcessing(false);
      return;
    }

    onError('Pembayaran membutuhkan verifikasi tambahan. Silakan coba lagi.');
    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement options={{ layout: 'tabs' }} />
      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-opacity-90 transition-all duration-300 flex items-center justify-center gap-2 disabled:bg-indigo-400 disabled:cursor-not-allowed"
      >
        {isProcessing ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Memproses...
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5" />
            {submitLabel}
          </>
        )}
      </button>
    </form>
  );
};

export default StripePaymentForm;
