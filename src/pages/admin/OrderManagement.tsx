import React from 'react';
import type { Order } from '../../types';
import { formatCurrency } from './utils';

const statusStyles: Record<string, string> = {
  Diproses: 'bg-blue-100 text-blue-700',
  Dikirim: 'bg-yellow-100 text-yellow-700',
  Selesai: 'bg-green-100 text-green-700',
  Dibatalkan: 'bg-red-100 text-red-700',
};

interface OrderManagementProps {
  orders: Order[];
}

const OrderManagement: React.FC<OrderManagementProps> = ({ orders }) => (
  <div>
    <h2 className="text-3xl font-bold text-brand-text mb-6">Manajemen Pesanan</h2>
    <div className="bg-white rounded-xl shadow-md overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-500">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3">
              Order ID
            </th>
            <th scope="col" className="px-6 py-3">
              Tanggal
            </th>
            <th scope="col" className="px-6 py-3">
              Status
            </th>
            <th scope="col" className="px-6 py-3">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id} className="bg-white border-b hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-indigo-600">{order.id}</td>
              <td className="px-6 py-4">{order.date}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[order.status]}`}>
                  {order.status}
                </span>
              </td>
              <td className="px-6 py-4">{formatCurrency(order.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default OrderManagement;
