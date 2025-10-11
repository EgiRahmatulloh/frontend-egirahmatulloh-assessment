import React, { useState } from 'react';
import { ShoppingBagIcon, SearchIcon, PersonIcon, ShoppingCartIcon, MenuIcon, CloseIcon } from './icons';

const NavItem: React.FC<{ children: React.ReactNode; active?: boolean }> = ({ children, active }) => (
  <div className="relative cursor-pointer">
    <span className={`block lg:inline text-base font-medium transition-colors p-3 lg:p-0 rounded-md hover:bg-gray-100 lg:hover:bg-transparent ${active ? 'text-brand-primary' : 'text-brand-subtext hover:text-brand-primary'}`}>
      {children}
    </span>
    {active && <div className="absolute -bottom-3 left-0 w-full h-[3px] bg-brand-primary rounded-full hidden lg:block" />}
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navLinks = ['Beranda', 'Tentang Kami', 'Kontak'];

  return (
    <nav className="bg-white px-4 sm:px-10 py-3 flex justify-between items-center shadow-md relative z-20">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10 py-3 flex justify-between items-center w-full">
        <div className="flex items-center gap-6">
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
        </div>
        <div className="flex gap-4 items-center">
          <div className='hidden lg:flex gap-4 items-center'>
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
          <div className="lg:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-brand-text p-1">
                {isMenuOpen ? <CloseIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
              </button>
          </div>
        </div>
        {isMenuOpen && (
            <div className='lg:hidden absolute top-full left-0 w-full bg-white shadow-lg z-20 animate-fade-in-down'>
              <div className="flex flex-col p-4 gap-2">
                {navLinks.map((link, index) => (
                  <NavItem key={link} active={index === 0}>
                    {link}
                  </NavItem>
                ))}
                <div className="border-t my-2"></div>
                <div className="flex justify-between gap-4 py-2">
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
            </div>
          )}
      </div>
    </nav>
  );
};

export default Navbar;
