export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  rating: number;
  reviewCount: number;
  category: string;
  brand: string;
  description: string;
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
