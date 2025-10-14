import type { Order } from '../../types';
import type { OverviewDatum, RecentSale } from './types';

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);

const monthMap: Record<string, string> = {
  Januari: 'Jan',
  Februari: 'Feb',
  Maret: 'Mar',
  April: 'Apr',
  Mei: 'May',
  Juni: 'Jun',
  Juli: 'Jul',
  Agustus: 'Aug',
  September: 'Sep',
  Oktober: 'Oct',
  November: 'Nov',
  Desember: 'Dec',
};

const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const buildOverviewData = (orders: Order[]): OverviewDatum[] => {
  const totals = new Map<string, number>();
  monthOrder.forEach(month => totals.set(month, 0));

  orders.forEach(order => {
    const parts = order.date.split(' ');
    const monthWord = parts[1];
    const monthAbbr = monthMap[monthWord] ?? monthWord?.slice(0, 3) ?? 'Jan';
    totals.set(monthAbbr, (totals.get(monthAbbr) ?? 0) + order.total);
  });

  return monthOrder.map(month => ({
    name: month,
    total: totals.get(month) ?? 0,
  }));
};

export const buildRecentSales = (orders: Order[]): RecentSale[] => {
  return orders.slice(0, 6).map((order, index) => {
    const firstItem = order.items[0];
    return {
      id: order.id,
      name: firstItem?.name ?? `Order ${order.id}`,
      email: `customer${index + 1}@shopku.id`,
      total: order.total,
      image:
        firstItem?.image ??
        `https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=80&h=80&fit=crop&auto=format&sig=${index + 1}`,
    };
  });
};

