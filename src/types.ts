
// Tipe data yang sesuai dengan respons dari API backend

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  price: number;
  stock: number;
  attributes: string; // JSON string, e.g., '{"brand":"TechPro"}'
  image: string | null;
}

export interface BackendProduct {
  id: string;
  name: string;
  description: string;
  category: Category;
  variants: ProductVariant[];
}

// Tipe data yang disederhanakan untuk digunakan di UI frontend
export interface Product {
  id: string; // Menggunakan variant ID
  name: string;
  price: number;
  image: string;
  rating: number; // Perlu ditambahkan dari data review jika ada
  reviewCount: number; // Perlu ditambahkan dari data review jika ada
  category: string;
  brand: string;
  description: string;
}

export interface CartItem extends Product {
  quantity: number;
}

// Tipe untuk filter tetap sama untuk saat ini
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

// Tipe untuk User
export interface User {
  id: string;
  name: string;
  email: string;
}
