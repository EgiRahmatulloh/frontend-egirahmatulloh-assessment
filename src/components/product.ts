import { CreditCard, Landmark, Smartphone } from 'lucide-react';
import React from 'react';
import type { Product, FilterOptions } from '../types';



export const filterOptions: FilterOptions = {
    categories: [
        { name: 'Elektronik', count: 25 },
        { name: 'Fashion', count: 18 },
        { name: 'Rumah Tangga', count: 12 },
    ],
    brands: [
        { name: 'TechPro', count: 8 },
        { name: 'ModernStyle', count: 10 },
        { name: 'EcoLife', count: 7 },
    ],
    ratings: [
        { stars: 5, count: 12 },
        { stars: 4, count: 23 },
        { stars: 3, count: 15 },
    ]
};

export const addresses = [
    { id: 'addr1', name: 'Rumah', isDefault: true, details: 'Budi Santoso\nJl. Merdeka No. 123, RT 04/RW 02\nKelurahan Menteng, Kecamatan Menteng\nJakarta Pusat, DKI Jakarta 10310\n0812-3456-7890' },
    { id: 'addr2', name: 'Kantor', isDefault: false, details: 'Budi Santoso\nJl. Sudirman No. 456, Lantai 12\nKelurahan Senayan, Kecamatan Kebayoran Baru\nJakarta Selatan, DKI Jakarta 12190\n0812-3456-7890' },
];

export const deliveryOptions = [
    { id: 'del1', name: 'Reguler', desc: 'Estimasi tiba 3-5 hari kerja', price: 25000 },
    { id: 'del2', name: 'Ekspres', desc: 'Estimasi tiba 1-2 hari kerja', price: 50000 },
    { id: 'del3', name: 'Same Day', desc: 'Pengiriman di hari yang sama', price: 100000 },
];

export const paymentMethods = [
    { id: 'pay1', name: 'Kartu Kredit/Debit', desc: 'Visa, Mastercard, JCB', icon: React.createElement(CreditCard, { className: "w-6 h-6 text-indigo-600" }), disabled: false },
    { id: 'pay2', name: 'Transfer Bank', desc: 'BCA, Mandiri, BNI, BRI', icon: React.createElement(Landmark, { className: "w-6 h-6 text-indigo-600" }), disabled: true },
    { id: 'pay3', name: 'E-Wallet', desc: 'GoPay, OVO, DANA, ShopeePay', icon: React.createElement(Smartphone, { className: "w-6 h-6 text-indigo-600" }), disabled: true },
];