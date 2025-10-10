import React, { useState, useMemo } from 'react';
import Navbar from './components/Navbar';
import Header from './components/Header';
import FilterSidebar from './components/FilterSidebar';
import ProductGrid from './components/ProductGrid';
import { initialProducts, filterOptions } from './components/product';

const App: React.FC = () => {
  const [products] = useState<any[]>(initialProducts);
  const [filters, setFilters] = useState<any>({
    categories: [],
    brands: [],
    price: { min: null, max: null },
    colors: [],
    ratings: [],
  });

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const { categories, brands, price, colors, ratings } = filters;
      
      const categoryMatch = categories.length === 0 || categories.includes(product.category);
      const brandMatch = brands.length === 0 || brands.includes(product.brand);
      const ratingMatch = ratings.length === 0 || ratings.includes(Math.floor(product.rating));
      const colorMatch = colors.length === 0 || colors.includes(product.color);

      const minPriceMatch = price.min === null || product.price >= price.min;
      const maxPriceMatch = price.max === null || product.price <= price.max;

      return categoryMatch && brandMatch && ratingMatch && colorMatch && minPriceMatch && maxPriceMatch;
    });
  }, [products, filters]);
  
  const handleClearFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      price: { min: null, max: null },
      colors: [],
      ratings: [],
    });
  };

  return (
    <div className="bg-gray-50 font-sans text-brand-text">
      <main className="w-full min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
        <div className="absolute w-[300px] h-[300px] bg-brand-secondary rounded-full -top-24 -left-24 filter blur-2xl z-0 opacity-60"></div>
        <div className="absolute w-[250px] h-[250px] bg-brand-primary rounded-full -bottom-12 -right-12 filter blur-2xl z-0 opacity-30"></div>
        
        <div className="relative z-10">
          <Navbar />
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
            <Header />
            <div className="flex flex-col md:flex-row gap-5 pb-10">
              <FilterSidebar 
                filters={filters} 
                setFilters={setFilters} 
                options={filterOptions}
                onClearFilters={handleClearFilters}
              />
              <ProductGrid products={filteredProducts} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;