import type { Order } from '../../types';
import type { OverviewDatum, RecentSale } from './types';
import { formatCurrency } from '../../utils/currency';

export { formatCurrency };

const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const buildOverviewData = (sales: any[]): OverviewDatum[] => {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const salesMap = new Map<string, number>();
  sales.forEach(sale => {
    const date = new Date(sale.createdAt).toISOString().split('T')[0];
    salesMap.set(date, sale._sum.totalPrice || 0);
  });

  return last7Days.map(date => ({
    name: new Date(date).toLocaleDateString('id-ID', { weekday: 'short' }),
    total: salesMap.get(date) || 0,
  }));
};

export const buildRecentSales = (orders: any[]): RecentSale[] => {
  return orders.slice(0, 6).map((order, index) => {
    const firstItem = order.orderItems?.[0];
    const fallbackAvatar = `https://ui-avatars.com/api/?name=${order.user?.name?.charAt(0)}&color=7F9CF5&background=EBF4FF`;
    return {
      id: order.id,
      name: order.user?.name ?? `Order ${order.id.substring(0, 8)}`,
      email: order.user?.email ?? `customer${index + 1}@shopku.id`,
      total: order.totalPrice ?? 0,
      image:
        order.user?.avatar ?? fallbackAvatar,
    };
  });
};

