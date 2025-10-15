import React, { useMemo } from 'react';
import { CheckCircle2, ShoppingBag, History } from 'lucide-react';
import { paymentMethods } from '../../components/products/data';
import type { Address } from '../../types';

interface ConfirmationProps {
  orderId: string | null;
  onBackToHome: () => void;
  onShowOrderHistory: () => void;
  addresses: Address[];
  selectedAddressId: string | undefined;
  selectedPaymentId: string;
}

const Confirmation: React.FC<ConfirmationProps> = ({ 
  orderId, 
  onBackToHome, 
  onShowOrderHistory, 
  addresses, 
  selectedAddressId, 
  selectedPaymentId 
}) => { 
  
  const selectedAddress = useMemo(() => addresses.find(a => a.id === selectedAddressId), [selectedAddressId, addresses]);
  const selectedPayment = useMemo(() => paymentMethods.find(p => p.id === selectedPaymentId), [selectedPaymentId]);
  
  return (
    <section className="flex-1 min-w-0 animate-fade-in w-full flex items-center justify-center py-10">
      <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-lg text-center max-w-2xl w-full">
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center animate-pulse-once">
            <CheckCircle2 className="w-16 h-16 text-green-500" />
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-brand-text mb-3">Pesanan Berhasil!</h1>
        <p className="text-brand-subtext text-lg mb-6">Terima kasih telah berbelanja di ShopKu.</p>
        
        <div className="bg-gray-50 rounded-lg p-6 text-left my-8 border border-gray-200">
            <h2 className="text-lg font-semibold text-brand-text mb-4">Ringkasan Pesanan</h2>
            <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                    <span className="text-brand-subtext">Nomor Pesanan:</span>
                    <span className="font-semibold text-indigo-600">#{orderId?.substring(0, 8)}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-brand-subtext">Tanggal:</span>
                    <span className="font-medium text-brand-text">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                <div className="flex justify-between items-start">
                    <span className="text-brand-subtext">Metode Pembayaran:</span>
                     {selectedPayment ? (
                        <div className="text-right">
                           <p className="font-medium text-brand-text">{selectedPayment.name}</p>
                           <p className="text-xs text-brand-subtext">{selectedPayment.desc}</p>
                        </div>
                    ) : (
                        <p className="font-medium text-brand-text">N/A</p>
                    )}
                </div>
                <div className="flex justify-between items-start pt-3 border-t border-gray-200 mt-3">
                    <span className="text-brand-subtext">Alamat Pengiriman:</span>
                    {selectedAddress ? (
                         <p className="font-medium text-brand-text text-right whitespace-pre-line">{`${selectedAddress.fullName}\n${selectedAddress.address}, ${selectedAddress.city}`}</p>
                    ) : (
                         <p className="font-medium text-brand-text text-right">N/A</p>
                    )}
                </div>
            </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
             <button
              onClick={onBackToHome}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-opacity-90 transition-all duration-300"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Lanjutkan Belanja</span>
            </button>
            <button 
              onClick={onShowOrderHistory}
              className="flex-1 flex items-center justify-center gap-2 bg-transparent border-2 border-indigo-600 text-indigo-600 font-semibold py-3 px-6 rounded-lg hover:bg-indigo-50 transition-all duration-300"
            >
              <History className="w-5 h-5" />
              Lihat Riwayat Pesanan
            </button>
        </div>
        
      </div>
      <style>{`
        @keyframes pulse-once {
            0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.7); }
            70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(74, 222, 128, 0); }
            100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(74, 222, 128, 0); }
        }
        .animate-pulse-once {
            animation: pulse-once 1.5s ease-in-out;
        }
      `}</style>
    </section>
  );
};

export default Confirmation;
