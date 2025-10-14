import type { Order } from '../../types';
import type { OverviewDatum, RecentSale } from './types';
import { formatCurrency } from '../../utils/currency';

export { formatCurrency };

const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const buildOverviewData = (orders: Order[]): OverviewDatum[] => {
  const totals = Array.from({ length: 12 }, () => 0);

  orders.forEach(order => {
    const createdAt = order.createdAt ? new Date(order.createdAt) : null;
    if (!createdAt || Number.isNaN(createdAt.getTime())) {
      return;
    }
    const monthIndex = createdAt.getMonth();
    totals[monthIndex] += order.totalPrice ?? 0;
  });

  return monthOrder.map((month, index) => ({
    name: month,
    total: totals[index] ?? 0,
  }));
};

export const buildRecentSales = (orders: Order[]): RecentSale[] => {
  return orders.slice(0, 6).map((order, index) => {
    const firstItem = order.orderItems?.[0];
    return {
      id: order.id,
      name: firstItem?.title ?? `Order ${order.id.substring(0, 8)}`,
      email: `customer${index + 1}@shopku.id`,
      total: order.totalPrice ?? 0,
      image:
        firstItem?.image ??
        `https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=80&h=80&fit=crop&auto=format&sig=${index + 1}`,
    };
  });
};

