import React, { useState } from 'react';
import { ShoppingBag, User, ShoppingCart, Menu, X } from 'lucide-react';
import ProfileDropdown from '../pages/profile/ProfileDropdown';
import type { User as UserType } from '../types';

interface NavbarProps {
  cartItemCount: number;
  onShowCart: () => void;
  currentUser: UserType | null;
  onAuthClick: () => void;
  onShowOrders: () => void;
  onShowProfile: () => void;
}

const navLinks = [
  { label: 'Home', onClick: () => window.location.href = '/' },
  { label: 'Tentang' },
  { label: 'Kontak' },
];

const NavIconButton: React.FC<{ children: React.ReactNode; badge?: number; onClick?: () => void; ariaLabel: string }> = ({ children, badge, onClick, ariaLabel }) => (
  <button
    type="button"
    aria-label={ariaLabel}
    onClick={onClick}
    className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-slate-600 transition-all hover:border-indigo-500 hover:text-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
  >
    {children}
    {badge ? (
      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
        {badge}
      </span>
    ) : null}
  </button>
);

const Navbar: React.FC<NavbarProps> = ({ cartItemCount, onShowCart, currentUser, onAuthClick, onShowOrders, onShowProfile }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (action?: () => void) => {
    if (action) {
      action();
    }
  };

  return (
    <nav className="py-3">
      <div className="flex items-center justify-between gap-4 py-1">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => window.location.href = '/'}
            className="flex items-center gap-3 text-2xl font-bold tracking-tight text-slate-900 transition-colors hover:text-indigo-600 focus:outline-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-white">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span>{currentUser?.role === 'ADMIN' ? 'ShopKu Admin' : 'ShopKu'}</span>
          </button>
        </div>

        <div className="hidden items-center gap-6 text-sm font-semibold lg:flex">
          {navLinks.map(({ label, onClick }, index) => (
            <button
              key={label}
              type="button"
              onClick={() => handleNavClick(onClick)}
              className={`transition-colors ${index === 0 ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 lg:flex">
            {currentUser ? (
              <ProfileDropdown
                currentUser={currentUser}
                onLogout={onAuthClick}
                onShowOrders={onShowOrders}
                onShowProfile={onShowProfile}
              />
            ) : (
              <NavIconButton onClick={onAuthClick} ariaLabel="Masuk">
                <User className="h-5 w-5" />
              </NavIconButton>
            )}
          </div>

          {currentUser?.role !== 'ADMIN' && (
            <NavIconButton
              badge={cartItemCount > 0 ? cartItemCount : undefined}
              onClick={onShowCart}
              ariaLabel="Keranjang Belanja"
            >
              <ShoppingCart className="h-5 w-5" />
            </NavIconButton>
          )}

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="rounded-full border border-gray-200 p-2 text-slate-700 transition-colors hover:border-indigo-500 hover:text-indigo-500 lg:hidden"
            aria-label="Buka navigasi seluler"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="mt-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map(({ label, onClick }, index) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  handleNavClick(onClick);
                  setIsMenuOpen(false);
                }}
                className={`rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${index === 0 ? 'text-indigo-600' : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'}`}
              >
                {label}
              </button>
            ))}
            <div className="border-t border-gray-100 pt-4">
              {currentUser ? (
                <ProfileDropdown
                  currentUser={currentUser}
                  onLogout={() => {
                    onAuthClick();
                    setIsMenuOpen(false);
                  }}
                  onShowOrders={() => {
                    onShowOrders();
                    setIsMenuOpen(false);
                  }}
                  onShowProfile={() => {
                    onShowProfile();
                    setIsMenuOpen(false);
                  }}
                />
              ) : (
                <div className="flex justify-start">
                  <NavIconButton
                    onClick={() => {
                      onAuthClick();
                      setIsMenuOpen(false);
                    }}
                    ariaLabel="Masuk"
                  >
                    <User className="h-5 w-5" />
                  </NavIconButton>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
