import React, { useState, useMemo } from 'react';
import Navbar from './components/Navbar';
import Header from './components/Header';
import FilterSidebar from './components/FilterSidebar';
import ProductGrid from './components/ProductGrid';
import ProductDetail from './components/ProductDetail';
import { initialProducts, filterOptions } from './components/product';

const App: React.FC = () => {
  const [products] = useState<any[]>(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [filters, setFilters] = useState<any>({
    categories: [],
    brands: [],
    price: { min: null, max: null },
    ratings: [],
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
  const { categories, brands, ratings } = filters;

  const categoryMatch = categories.length === 0 || categories.includes(product.category);
  const brandMatch = brands.length === 0 || brands.includes(product.brand);
  const ratingMatch = ratings.length === 0 || ratings.some((r: number) => product.rating >= r && product.rating < r + 1);

  const minPriceMatch = filters.price.min === null || product.price >= filters.price.min;
  const maxPriceMatch = filters.price.max === null || product.price <= filters.price.max;

      return categoryMatch && brandMatch && ratingMatch && minPriceMatch && maxPriceMatch;
    });
  }, [products, filters]);
  
  const handleClearFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      price: { min: null, max: null },
          ratings: [],    });
  };

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product);
    window.scrollTo(0, 0);
  };
  
  const handleBackToList = () => {
    setSelectedProduct(null);
  };

  return (
    <div className="bg-gray-50 font-sans text-brand-text min-h-screen">
      <main className="w-full min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
        <div className="absolute w-[400px] h-[400px] lg:w-[600px] lg:h-[600px] bg-brand-secondary rounded-full -top-48 -left-48 filter blur-3xl z-0 opacity-40"></div>
        <div className="absolute w-[350px] h-[350px] lg:w-[500px] lg:h-[500px] bg-brand-primary rounded-full -bottom-24 -right-24 filter blur-3xl z-0 opacity-20"></div>
        
        <div className="relative z-10 flex flex-col h-screen">
          <Navbar />
          <div className="flex-1 overflow-y-auto">
            <Header />
            <div className="flex flex-col lg:flex-row gap-5 px-4 sm:px-6 lg:px-10 pb-10">
              {selectedProduct ? (
                <ProductDetail product={selectedProduct} onBack={handleBackToList} />
              ) : (
                <>
                  <FilterSidebar 
                    filters={filters} 
                    setFilters={setFilters} 
                    options={filterOptions}
                    onClearFilters={handleClearFilters}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                  />
                  <ProductGrid 
                    products={filteredProducts} 
                    onOpenFilters={() => setIsSidebarOpen(true)}
                    onProductSelect={handleProductSelect}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
