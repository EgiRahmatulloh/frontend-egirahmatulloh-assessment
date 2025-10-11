import React, { useMemo } from 'react';
import { Plus, ArrowLeft, Lock, MapPin, Truck, CreditCard, ShieldCheck } from 'lucide-react';
import CheckoutSteps from './CheckoutSteps';
import { addresses, deliveryOptions, paymentMethods } from './product';

import type { CartItem } from '../types';

interface CheckoutProps {
    cartItems: CartItem[];
    onBackToCart: () => void;
    onGoToPayment: () => void;
    selectedAddressId: string | undefined;
    setSelectedAddressId: React.Dispatch<React.SetStateAction<string | undefined>>;
    selectedDeliveryId: string;
    setSelectedDeliveryId: React.Dispatch<React.SetStateAction<string>>;
    selectedPaymentId: string;
    setSelectedPaymentId: React.Dispatch<React.SetStateAction<string>>;
}

const Checkout: React.FC<CheckoutProps> = ({ 
    cartItems, 
    onBackToCart, 
    onGoToPayment, 
    selectedAddressId, 
    setSelectedAddressId,
    selectedDeliveryId,
    setSelectedDeliveryId,
    selectedPaymentId,
    setSelectedPaymentId,
}) => {
    
    const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

    const subtotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0), [cartItems]);
    const shippingCost = useMemo(() => deliveryOptions.find(d => d.id === selectedDeliveryId)?.price || 0, [selectedDeliveryId]);
    const discount = 1000000; // Hardcoded discount for demo
    const total = subtotal + shippingCost - discount;

    return (
        <section className="flex-1 min-w-0 animate-fade-in w-full">
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-brand-text mb-2">Checkout</h1>
                <p className="text-lg text-brand-subtext">Lengkapi informasi untuk menyelesaikan pesanan Anda</p>
            </header>

            <div className="grid lg:grid-cols-3 gap-8 items-start">
                <main className="lg:col-span-2 space-y-6">
                    {/* Steps */}
                    <CheckoutSteps currentStep="Informasi" />
                    
                    {/* Address Section */}
                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                        <h2 className="text-xl font-semibold text-brand-text mb-5 flex items-center gap-2"><MapPin className="w-6 h-6"/> Alamat Pengiriman</h2>
                        <div className="space-y-4">
                            {addresses.map(address => (
                                <div key={address.id} onClick={() => setSelectedAddressId(address.id)} className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedAddressId === address.id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-300 hover:bg-gray-50'}`}>
                                    <div className="flex justify-between items-center mb-2">
                                        <h3 className="font-semibold text-brand-text">{address.name}</h3>
                                        {address.isDefault && <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">Utama</span>}
                                    </div>
                                    <p className="text-sm text-brand-subtext whitespace-pre-line">{address.details}</p>
                                </div>
                            ))}
                            <button className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-indigo-500 text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors">
                                <Plus className="w-5 h-5" /> Tambah Alamat Baru
                            </button>
                        </div>
                    </div>

                    {/* Delivery Section */}
                     <div className="bg-white rounded-2xl p-6 shadow-lg">
                        <h2 className="text-xl font-semibold text-brand-text mb-5 flex items-center gap-2"><Truck className="w-6 h-6"/> Opsi Pengiriman</h2>
                        <div className="space-y-4">
                            {deliveryOptions.map(option => (
                                <div key={option.id} onClick={() => setSelectedDeliveryId(option.id)} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${selectedDeliveryId === option.id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-300 hover:bg-gray-50'}`}>
                                    <input type="radio" name="delivery" checked={selectedDeliveryId === option.id} readOnly className="mr-4 accent-indigo-600"/>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-brand-text">{option.name}</h3>
                                        <p className="text-sm text-brand-subtext">{option.desc}</p>
                                    </div>
                                    <p className="font-semibold text-indigo-600">{formatCurrency(option.price)}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment Section */}
                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                        <h2 className="text-xl font-semibold text-brand-text mb-5 flex items-center gap-2"><CreditCard className="w-6 h-6"/> Metode Pembayaran</h2>
                         <div className="space-y-4">
                            {paymentMethods.map(method => {
                                const isDisabled = (method as any).disabled;
                                const isSelected = selectedPaymentId === method.id;

                                return (
                                    <div 
                                        key={method.id} 
                                        onClick={() => !isDisabled && setSelectedPaymentId(method.id)} 
                                        className={`flex items-center p-4 border rounded-lg transition-all ${
                                            isDisabled 
                                                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed' 
                                                : `cursor-pointer ${isSelected ? 'border-indigo-600 bg-indigo-50' : 'border-gray-300 hover:bg-gray-50'}`
                                        }`}
                                    >
                                        <input 
                                            type="radio" 
                                            name="payment" 
                                            checked={isSelected} 
                                            readOnly 
                                            disabled={isDisabled}
                                            className="mr-4 accent-indigo-600 disabled:accent-gray-300"
                                        />
                                        <div className={`w-10 h-10 flex items-center justify-center mr-4 rounded-lg ${isDisabled ? 'bg-gray-200' : 'bg-gray-100'}`}>
                                            {React.cloneElement(method.icon, { className: `w-6 h-6 ${isDisabled ? 'text-gray-400' : 'text-indigo-600'}` })}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className={`font-semibold ${isDisabled ? 'text-gray-500' : 'text-brand-text'}`}>{method.name}</h3>
                                            <p className="text-sm text-brand-subtext">{method.desc}</p>
                                        </div>
                                        {isDisabled && <span className="text-xs font-semibold text-gray-500 uppercase px-2 py-1 bg-gray-200 rounded">Segera Hadir</span>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </main>

                <aside className="lg:col-span-1">
                    <div className="bg-white rounded-2xl p-6 shadow-lg h-fit sticky top-6">
                        <h2 className="text-xl font-semibold mb-5 pb-4 border-b border-gray-200 text-brand-text">Ringkasan Pesanan</h2>
                        <div className="space-y-4 max-h-60 overflow-y-auto pr-2 mb-4">
                            {cartItems.map(item => (
                                <div key={item.id} className="flex gap-4">
                                    <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg bg-gray-100" />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-brand-text text-sm leading-tight">{item.name}</h3>
                                        <p className="text-xs text-brand-subtext mt-1">Jumlah: {item.quantity}</p>
                                    </div>
                                    <p className="font-semibold text-indigo-600 text-sm">{formatCurrency(item.price * item.quantity)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="border-t border-gray-200 my-4"></div>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm"><span className="text-brand-subtext">Subtotal</span><span className="font-medium text-brand-text">{formatCurrency(subtotal)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-brand-subtext">Biaya Pengiriman</span><span className="font-medium text-brand-text">{formatCurrency(shippingCost)}</span></div>
                            <div className="flex justify-between text-sm"><span className="text-brand-subtext">Diskon</span><span className="font-medium text-red-500">-{formatCurrency(discount)}</span></div>
                        </div>
                        <div className="border-t border-gray-200 my-4"></div>
                        <div className="flex justify-between items-center font-bold text-lg mb-4">
                            <span className="text-brand-text">Total</span><span className="text-2xl text-indigo-600">{formatCurrency(total)}</span>
                        </div>
                        <button onClick={onGoToPayment} className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-opacity-90 transition-all duration-300 flex items-center justify-center gap-2">
                            <Lock className="w-5 h-5"/>Lanjut ke Pembayaran
                        </button>
                        <button onClick={onBackToCart} className="w-full flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors mt-4">
                            <ArrowLeft className="w-4 h-4" />Kembali ke Keranjang
                        </button>
                        <div className="flex items-center justify-center gap-2 mt-4 text-green-600 text-sm">
                            <ShieldCheck className="w-4 h-4"/>
                            <span>Checkout Aman dan Terjamin</span>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
};

export default Checkout;