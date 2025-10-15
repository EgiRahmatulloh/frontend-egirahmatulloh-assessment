export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  rating: number;
  reviewCount: number;
  category: string;
  brand: string;
  description: string;
  stock?: number;
}

export interface AdminProduct extends Product {
  stock: number;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface FilterOption {
  name: string;
  count: number;
}

export interface RatingFilterOption {
  stars: number;
  count: number;
}

export interface FilterOptions {
  categories: FilterOption[];
  brands: FilterOption[];
  ratings: RatingFilterOption[];
}

export type OrderStatus = 'PROCESSING' | 'SHIPPED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';

export interface OrderTrackingUpdate {
  id: string;
  status: OrderStatus;
  description?: string;
  createdAt: string;
}

export interface ShippingInfo {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

export interface OrderPayment {
  paymentStatus: string;
  paymentType: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  price: number;
  stock: number;
  attributes: string;
  image?: string;
  product: Product;
}

export interface OrderItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  variant?: ProductVariant;
}

export interface Order {
  id: string;
  buyerId?: string;
  createdAt: string;
  orderStatus: OrderStatus;
  totalPrice: number;
  taxPrice?: number;
  shippingPrice?: number;
  trackingNumber?: string | null;
  orderItems?: OrderItem[];
  shippingInfo?: ShippingInfo;
  payment?: OrderPayment;
  trackingUpdates?: OrderTrackingUpdate[];
  user?: User;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  password?: string; 
  role: 'USER' | 'ADMIN';
}

export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  isDefault: boolean;
}
