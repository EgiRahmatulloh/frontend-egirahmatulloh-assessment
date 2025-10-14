
import React from 'react';
import { Search } from 'lucide-react';

interface HeaderProps {
  onSearch: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch }) => {
  return (
    <header className="px-4 sm:px-6 lg:px-10 mt-8 mb-5 flex flex-col sm:flex-row justify-between items-center gap-4">
      <p className="text-base sm:text-lg text-brand-subtext font-normal">
        Desain modern untuk pengalaman berbelanja yang optimal dan intuitif
      </p>
      <div className="relative w-full sm:w-1/2 lg:w-1/3">
        <input
          type="text"
          placeholder="Cari produk..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={(e) => onSearch(e.target.value)}
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
      </div>
    </header>
  );
};

export default Header;
