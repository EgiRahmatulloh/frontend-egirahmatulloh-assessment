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

export interface TrackingEvent {
    date: string;
    status: string;
    location: string;
    isCompleted: boolean;
    isActive: boolean;
}

export interface Order {
  id: string;
  date: string;
  status: 'Diproses' | 'Dikirim' | 'Selesai' | 'Dibatalkan';
  items: Product[];
  total: number;
  trackingNumber?: string;
  trackingHistory?: TrackingEvent[];
}

export interface User {
  id: string;
  name: string;
  email: string;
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
