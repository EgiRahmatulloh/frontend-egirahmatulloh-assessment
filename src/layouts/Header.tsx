import React from 'react';
import { Search } from 'lucide-react';

interface HeaderProps {
  onSearch: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onSearch }) => {
  return (
    <section className="mt-8 rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 px-6 py-6 text-white shadow-lg sm:px-8 md:px-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/70">Belanja modern</p>
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">
            Temukan Koleksi Favorit Untuk Gaya Hidupmu
          </h1>
          <p className="text-sm text-white/80 md:text-base">
            Produk pilihan dengan kualitas terbaik, harga spesial setiap hari, dan pengalaman belanja yang hangat ala Zaptro.
          </p>
        </div>
        <div className="w-full md:w-80 lg:w-[26rem]">
          <label htmlFor="product-search" className="sr-only">Cari produk</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-rose-400" />
            <input
              id="product-search"
              type="text"
              placeholder="Cari produk, kategori, atau brand favorit..."
              className="w-full rounded-2xl border-0 bg-white/90 py-3 pl-12 pr-4 text-sm font-medium text-slate-700 shadow-sm transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              onChange={(event) => onSearch(event.target.value)}
            />
          </div>
          <p className="mt-3 text-xs text-white/80">
            Gunakan kata kunci populer seperti &quot;sneakers&quot;, &quot;laptop&quot;, atau &quot;fashion wanita&quot;.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Header;
