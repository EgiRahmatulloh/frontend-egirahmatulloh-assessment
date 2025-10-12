import React, { useState, useMemo } from 'react';
import { LayoutDashboard, Box, ClipboardList, LogOut, BarChart2 } from 'lucide-react';
import { initialProducts, initialOrders } from './product';

const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-xl shadow-md flex items-center gap-4">
        <div className="bg-indigo-100 p-3 rounded-full">{icon}</div>
        <div>
            <p className="text-sm text-brand-subtext">{title}</p>
            <p className="text-2xl font-bold text-brand-text">{value}</p>
        </div>
    </div>
);

const DashboardHome: React.FC = () => {
    const totalRevenue = useMemo(() => initialOrders.reduce((sum, order) => sum + order.total, 0), []);
    const totalProducts = initialProducts.length;
    const totalOrders = initialOrders.length;
    
    return (
        <div>
            <h2 className="text-3xl font-bold text-brand-text mb-6">Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Pendapatan" value={formatCurrency(totalRevenue)} icon={<BarChart2 className="w-6 h-6 text-indigo-600" />} />
                <StatCard title="Total Produk" value={totalProducts.toString()} icon={<Box className="w-6 h-6 text-indigo-600" />} />
                <StatCard title="Total Pesanan" value={totalOrders.toString()} icon={<ClipboardList className="w-6 h-6 text-indigo-600" />} />
            </div>
        </div>
    );
};

const ProductManagement: React.FC = () => (
    <div>
        <h2 className="text-3xl font-bold text-brand-text mb-6">Manajemen Produk</h2>
        <div className="bg-white rounded-xl shadow-md overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                        <th scope="col" className="px-6 py-3">Nama Produk</th>
                        <th scope="col" className="px-6 py-3">Kategori</th>
                        <th scope="col" className="px-6 py-3">Merek</th>
                        <th scope="col" className="px-6 py-3">Harga</th>
                    </tr>
                </thead>
                <tbody>
                    {initialProducts.map(product => (
                        <tr key={product.id} className="bg-white border-b hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{product.name}</td>
                            <td className="px-6 py-4">{product.category}</td>
                            <td className="px-6 py-4">{product.brand}</td>
                            <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const OrderManagement: React.FC = () => {
    const statusStyles: { [key: string]: string } = {
        Diproses: 'bg-blue-100 text-blue-700',
        Dikirim: 'bg-yellow-100 text-yellow-700',
        Selesai: 'bg-green-100 text-green-700',
        Dibatalkan: 'bg-red-100 text-red-700',
    };
    return (
        <div>
            <h2 className="text-3xl font-bold text-brand-text mb-6">Manajemen Pesanan</h2>
            <div className="bg-white rounded-xl shadow-md overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Order ID</th>
                            <th scope="col" className="px-6 py-3">Tanggal</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {initialOrders.map(order => (
                            <tr key={order.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium text-indigo-600">{order.id}</td>
                                <td className="px-6 py-4">{order.date}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[order.status]}`}>{order.status}</span>
                                </td>
                                <td className="px-6 py-4">{formatCurrency(order.total)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void; }> = ({ icon, label, active, onClick }) => (
    <button onClick={onClick} className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${active ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-indigo-100'}`}>
        {icon}
        <span className="ml-3 font-medium">{label}</span>
    </button>
);


type AdminView = 'dashboard' | 'products' | 'orders';

const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
    const [view, setView] = useState<AdminView>('dashboard');

    const renderContent = () => {
        switch (view) {
            case 'products':
                return <ProductManagement />;
            case 'orders':
                return <OrderManagement />;
            case 'dashboard':
            default:
                return <DashboardHome />;
        }
    };

    return (
        <div className="w-full flex h-full">
            <aside className="w-64 bg-white p-4 flex flex-col shadow-lg flex-shrink-0">
                <nav className="flex-1 space-y-2">
                    <SidebarItem icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
                    <SidebarItem icon={<Box className="w-5 h-5" />} label="Produk" active={view === 'products'} onClick={() => setView('products')} />
                    <SidebarItem icon={<ClipboardList className="w-5 h-5" />} label="Pesanan" active={view === 'orders'} onClick={() => setView('orders')} />
                </nav>
                <div className="mt-auto">
                    <SidebarItem icon={<LogOut className="w-5 h-5" />} label="Logout" active={false} onClick={onLogout} />
                </div>
            </aside>
            
            <main className="flex-1 p-6 sm:p-10 bg-gray-50 overflow-y-auto">
                {renderContent()}
            </main>
        </div>
    );
};

export default AdminDashboard;
