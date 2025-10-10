import React from 'react';
import { ShoppingBagIcon, SearchIcon, PersonIcon, ShoppingCartIcon } from './icons';

const NavItem: React.FC<{ children: React.ReactNode; active?: boolean }> = ({ children, active }) => (
  <div className="relative cursor-pointer">
    <span className={`text-base font-medium transition-colors ${active ? 'text-brand-primary' : 'text-brand-subtext hover:text-brand-primary'}`}>
      {children}
    </span>
    {active && <div className="absolute -bottom-3 left-0 w-full h-[3px] bg-brand-primary rounded-full" />}
  </div>
);

const NavIconButton: React.FC<{ children: React.ReactNode; badge?: number }> = ({ children, badge }) => (
    <div className="relative w-10 h-10 rounded-full bg-gray-100 flex justify-center items-center cursor-pointer transition-colors hover:bg-indigo-100">
        {children}
        {badge && (
            <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-[18px] h-[18px] rounded-full flex justify-center items-center">
                {badge}
            </div>
        )}
    </div>
);


const Navbar: React.FC = () => {
  const navLinks = ['Beranda', 'Kategori', 'Produk', 'Promo', 'Tentang Kami', 'Kontak'];

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10 py-3 flex justify-between items-center">
        <div className="text-2xl font-bold text-brand-primary flex items-center gap-2">
          <ShoppingBagIcon className="w-6 h-6" />
          <span>ShopKu</span>
        </div>
        <div className="hidden lg:flex gap-6 items-center">
          {navLinks.map((link, index) => (
            <NavItem key={link} active={index === 0}>
              {link}
            </NavItem>
          ))}
        </div>
        <div className="flex gap-4 items-center">
          <NavIconButton>
              <SearchIcon className="w-5 h-5 text-brand-subtext" />
          </NavIconButton>
          <NavIconButton>
              <PersonIcon className="w-5 h-5 text-brand-subtext" />
          </NavIconButton>
          <NavIconButton badge={3}>
              <ShoppingCartIcon className="w-5 h-5 text-brand-subtext" />
          </NavIconButton>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;