import { CreditCard, Landmark, Smartphone } from 'lucide-react';
import React from 'react';
import type { Product, FilterOptions, Order, User } from '../types';

export const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Laptop Modern Pro',
    price: 12500000,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=180&fit=crop',
    rating: 5,
    reviewCount: 23,
    category: 'Elektronik',
    brand: 'TechPro',
    description: 'Rasakan performa komputasi terbaik dengan Laptop Modern Pro. Ditenagai prosesor terbaru, layar Retina yang memukau, dan desain yang ramping, laptop ini sempurna untuk para profesional dan kreator.',
  },
  {
    id: '2',
    name: 'Headphone Wireless',
    price: 2350000,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=180&fit=crop',
    rating: 4.5,
    reviewCount: 18,
    category: 'Elektronik',
    brand: 'ModernStyle',
    description: 'Nikmati kebebasan audio nirkabel dengan kualitas suara premium. Headphone ini menawarkan peredam bising aktif, daya tahan baterai sepanjang hari, dan kenyamanan luar biasa untuk penggunaan jangka panjang.',
  },
  {
    id: '3',
    name: 'Smartwatch Premium',
    price: 4750000,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=180&fit=crop',
    rating: 5,
    reviewCount: 31,
    category: 'Elektronik',
    brand: 'TechPro',
    description: 'Tetap terhubung dan lacak kebugaran Anda dengan Smartwatch Premium. Menampilkan desain elegan, monitor detak jantung, GPS, dan berbagai tampilan jam yang dapat disesuaikan.',
  },
  {
    id: '4',
    name: 'Speaker Bluetooth',
    price: 1850000,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300&h=180&fit=crop',
    rating: 4.2,
    reviewCount: 15,
    category: 'Elektronik',
    brand: 'ModernStyle',
    description: 'Bawa pesta ke mana saja dengan speaker Bluetooth portabel ini. Menghasilkan suara yang jernih dan bass yang kuat, tahan air, dan memiliki masa pakai baterai hingga 12 jam.',
  },
  {
    id: '5',
    name: 'Modern T-Shirt',
    price: 350000,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=180&fit=crop',
    rating: 4.8,
    reviewCount: 45,
    category: 'Fashion',
    brand: 'ModernStyle',
    description: 'Tingkatkan gaya kasual Anda dengan T-shirt Modern kami. Terbuat dari 100% katun premium, menawarkan kenyamanan dan daya tahan. Tersedia dalam berbagai warna.',
  },
  {
    id: '6',
    name: 'Eco Coffee Maker',
    price: 950000,
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=300&h=180&fit=crop',
    rating: 3.9,
    reviewCount: 22,
    category: 'Rumah Tangga',
    brand: 'EcoLife',
    description: 'Mulailah hari Anda dengan secangkir kopi yang sempurna. Pembuat kopi ramah lingkungan ini menggunakan filter yang dapat digunakan kembali dan menyeduh kopi dengan suhu optimal untuk rasa terbaik.',
  },
];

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

export const users: User[] = [
  {
    id: 'user1',
    name: 'Budi Santoso',
    email: 'user@example.com',
    password: 'password123',
    role: 'customer',
  },
  {
    id: 'admin1',
    name: 'Admin ShopKu',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin',
  },
];

export const initialOrders: Order[] = [
  {
    id: '#ORD-20231010-001',
    date: '10 Oktober 2025, 14:30',
    status: 'Dikirim',
    items: [initialProducts[0], initialProducts[1], initialProducts[2]],
    total: 19600000,
    trackingNumber: 'JNT1234567890',
    trackingHistory: [
        { date: '10 Oktober 2025, 14:30', status: 'Pesanan Dibuat', location: 'Jakarta Pusat', isCompleted: true, isActive: false },
        { date: '10 Oktober 2025, 16:45', status: 'Pesanan Diproses', location: 'Gudang ShopKu', isCompleted: true, isActive: false },
        { date: '11 Oktober 2025, 09:00', status: 'Pesanan Dikemas', location: 'Gudang ShopKu', isCompleted: true, isActive: false },
        { date: '11 Oktober 2025, 11:30', status: 'Sedang Dikirim', location: 'Pusat Sortir Jakarta', isCompleted: false, isActive: true },
        { date: 'Estimasi', status: 'Pesanan Tiba', location: 'Alamat Anda', isCompleted: false, isActive: false },
    ]
  },
  {
    id: '#ORD-20231005-002',
    date: '5 Oktober 2025, 09:15',
    status: 'Selesai',
    items: [initialProducts[3], initialProducts[4], initialProducts[5], initialProducts[0]],
    total: 15650000,
  },
  {
    id: '#ORD-20231001-003',
    date: '1 Oktober 2025, 16:45',
    status: 'Diproses',
    items: [initialProducts[1], initialProducts[4]],
    total: 2700000,
  }
];
