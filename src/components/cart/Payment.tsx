import React, { useMemo, useState } from 'react';
import { ArrowLeft, Lock, CreditCard, ShieldCheck, User, Calendar, KeyRound } from 'lucide-react';
import CheckoutSteps from './CheckoutSteps';
import { deliveryOptions, paymentMethods } from '../products/data';

import type { CartItem, Address } from '../../types';

interface PaymentProps {
    cartItems: CartItem[];
    onBackToCheckout: () => void;
    onPlaceOrder: () => Promise<void>; // Changed from onPaymentSuccess
    addresses: Address[]; // Added addresses prop
    selectedAddressId: string | undefined;
    selectedDeliveryId: string;
    selectedPaymentId: string;
}

const Payment: React.FC<PaymentProps> = ({ 
    cartItems, 
    onBackToCheckout, 
    onPlaceOrder, 
    addresses, 
    selectedAddressId, 
    selectedDeliveryId, 
    selectedPaymentId 
}) => {
    const [isProcessing, setIsProcessing] = useState(false);

    const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

    const subtotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0), [cartItems]);
    const shippingCost = useMemo(() => deliveryOptions.find(d => d.id === selectedDeliveryId)?.price || 0, [selectedDeliveryId]);
    const discount = 0; // Removed hardcoded discount
    const total = subtotal + shippingCost - discount;
    
    // Use the addresses prop passed from App.tsx
    const selectedAddress = useMemo(() => addresses.find(a => a.id === selectedAddressId), [selectedAddressId, addresses]);
    const selectedDelivery = useMemo(() => deliveryOptions.find(d => d.id === selectedDeliveryId), [selectedDeliveryId]);
    const selectedPayment = useMemo(() => paymentMethods.find(p => p.id === selectedPaymentId), [selectedPaymentId]);

    const handlePayNow = async () => {
        setIsProcessing(true);
        await onPlaceOrder();
        // No need to set isProcessing(false) as the view will change on success
    };

    const InputField = ({ icon, placeholder }: { icon: React.ReactNode, placeholder: string }) => (
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">{icon}</div>
            <input 
                type="text" 
                className="w-full pl-10 p-3 border border-gray-300 bg-white text-brand-text rounded-lg focus:ring-1 focus:ring-indigo-400 focus:outline-none placeholder-gray-400" 
                placeholder={placeholder} 
            />
        </div>
    );

    return (
        <section className="flex-1 min-w-0 animate-fade-in w-full">
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-brand-text mb-2">Pembayaran</h1>
                <p className="text-lg text-brand-subtext">Selesaikan pesanan Anda dengan mengisi detail pembayaran</p>
            </header>

            <div className="grid lg:grid-cols-3 gap-8 items-start">
                <main className="lg:col-span-2 space-y-6">
                    <CheckoutSteps currentStep="Pembayaran" />
                    
                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                        <div className="grid sm:grid-cols-2 gap-6">
                            <div>
                                <h3 className="font-semibold text-brand-text mb-2">Alamat Pengiriman</h3>
                                {selectedAddress ? (
                                    <p className="text-sm text-brand-subtext whitespace-pre-line">{`${selectedAddress.address}, ${selectedAddress.city}, ${selectedAddress.state} ${selectedAddress.pincode}`}</p>
                                ) : (
                                    <p className="text-sm text-brand-subtext">Alamat tidak dipilih.</p>
                                )}
                            </div>
                             <div>
                                <h3 className="font-semibold text-brand-text mb-2">Metode Pengiriman</h3>
                                {selectedDelivery ? (
                                    <p className="text-sm text-brand-subtext">{selectedDelivery.name} - {formatCurrency(selectedDelivery.price)}</p>
                                ) : (
                                    <p className="text-sm text-brand-subtext">Metode pengiriman tidak dipilih.</p>
                                )}
                            </div>
                        </div>
                        <div className="border-t border-gray-200 mt-6 pt-6">
                            <h3 className="font-semibold text-brand-text mb-2">Metode Pembayaran</h3>
                             {selectedPayment ? (
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100">{selectedPayment.icon}</div>
                                    <div>
                                        <p className="text-sm text-brand-text font-medium">{selectedPayment.name}</p>
                                        <p className="text-xs text-brand-subtext">{selectedPayment.desc}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-brand-subtext">Metode pembayaran tidak dipilih.</p>
                            )}
                        </div>
                         <button onClick={onBackToCheckout} className="text-sm text-indigo-600 font-semibold hover:underline mt-6">Ubah Alamat, Pengiriman, atau Pembayaran</button>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                        <h2 className="text-xl font-semibold text-brand-text mb-5 flex items-center gap-2"><CreditCard className="w-6 h-6"/> Detail Kartu Kredit</h2>
                        <div className="space-y-4">
                           <InputField icon={<CreditCard className="w-5 h-5 text-gray-400" />} placeholder="Nomor Kartu" />
                           <InputField icon={<User className="w-5 h-5 text-gray-400" />} placeholder="Nama pada Kartu" />
                           <div className="grid sm:grid-cols-2 gap-4">
                               <InputField icon={<Calendar className="w-5 h-5 text-gray-400" />} placeholder="MM / YY" />
                               <InputField icon={<KeyRound className="w-5 h-5 text-gray-400" />} placeholder="CVV" />
                           </div>
                        </div>
                    </div>
                </main>

                <aside className="lg:col-span-1">
                    <div className="bg-white rounded-2xl p-6 shadow-lg h-fit sticky top-6">
                        <h2 className="text-xl font-semibold mb-5 pb-4 border-b border-gray-200 text-brand-text">Ringkasan Pesanan</h2>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm"><span className="text-brand-subtext">Subtotal</span><span className="font-medium text-brand-text">{formatCurrency(subtotal)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-brand-subtext">Biaya Pengiriman</span><span className="font-medium text-brand-text">{formatCurrency(shippingCost)}</span></div>
                            {discount > 0 && <div className="flex justify-between text-sm"><span className="text-brand-subtext">Diskon</span><span className="font-medium text-red-500">-{formatCurrency(discount)}</span></div>}
                        </div>
                        <div className="border-t border-gray-200 my-4"></div>
                        <div className="flex justify-between items-center font-bold text-lg mb-4">
                            <span className="text-brand-text">Total</span><span className="text-2xl text-indigo-600">{formatCurrency(total)}</span>
                        </div>
                        <button 
                            onClick={handlePayNow}
                            disabled={isProcessing}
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
                                    <Lock className="w-5 h-5"/>Bayar Sekarang
                                </>
                            )}
                        </button>
                        <button onClick={onBackToCheckout} className="w-full flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors mt-4">
                            <ArrowLeft className="w-4 h-4" />Kembali ke Informasi
                        </button>
                         <div className="flex items-center justify-center gap-2 mt-4 text-green-600 text-sm">
                            <ShieldCheck className="w-4 h-4"/>
                            <span>Pembayaran Aman dan Terjamin</span>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
};

export default Payment;
