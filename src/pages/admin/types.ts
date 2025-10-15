import type { LucideIcon } from 'lucide-react';
import type { AdminProduct } from '../../types';

export type OverviewDatum = {
  name: string;
  total: number;
};

export type RecentSale = {
  id: string;
  name: string;
  email: string;
  total: number;
  image: string;
};

export type ProductPayload = {
  name: string;
  description: string;
  categoryName: string;
  brand: string;
  price: number;
  stock: number;
  image?: string | File | null;
};

export type ProductFormState = {
  name: string;
  description: string;
  category: string;
  brand: string;
  price: string;
  stock: string;
  image: string | File | null;
};

export const initialFormState: ProductFormState = {
  name: '',
  description: '',
  category: '',
  brand: '',
  price: '',
  stock: '',
  image: null,
};

export type StatsCard = {
  label: string;
  value: string;
  change: string;
  icon: LucideIcon;
};

export type ProductOperationHandlers = {
  onCreate: (payload: ProductPayload) => Promise<void>;
  onUpdate: (id: string, payload: ProductPayload) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
};

export type AdminView = 'dashboard' | 'products' | 'orders';

export type ProductManagementProps = {
  products: AdminProduct[];
  loading: boolean;
  error: string | null;
  externalEditProduct: AdminProduct | null;
  onClearExternalEdit: () => void;
} & ProductOperationHandlers;

