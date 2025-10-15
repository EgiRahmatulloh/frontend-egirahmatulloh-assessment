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



const NavItem: React.FC<{ children: React.ReactNode; active?: boolean; onClick?: () => void }> = ({ children, active, onClick }) => (

  <div className="relative cursor-pointer" onClick={onClick}>

    <span className={`block lg:inline text-base font-medium transition-colors p-3 lg:p-0 rounded-md hover:bg-gray-100 lg:hover:bg-transparent ${active ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>

      {children}

    </span>

    {active && <div className="absolute -bottom-3 left-0 w-full h-[3px] bg-indigo-600 rounded-full hidden lg:block" />} 

  </div>

);



const NavIconButton: React.FC<{ children: React.ReactNode; badge?: number, onClick?: () => void }> = ({ children, badge, onClick }) => (

    <div onClick={onClick} className="relative w-10 h-10 rounded-full bg-gray-100 flex justify-center items-center cursor-pointer transition-colors hover:bg-indigo-100">

        {children}

        {badge ? (

            <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-[18px] h-[18px] rounded-full flex justify-center items-center">

                {badge}

            </div>

        ) : null}

    </div>

);





const Navbar: React.FC<NavbarProps> = ({ cartItemCount, onShowCart, currentUser, onAuthClick, onShowOrders, onShowProfile }) => {

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = ['Beranda', 'Tentang Kami', 'Kontak'];



  return (

    <nav className="bg-white px-4 sm:px-10 py-3 flex justify-between items-center shadow-md relative z-20">

      <div className="text-2xl font-bold text-indigo-600 flex items-center gap-2 cursor-pointer" onClick={() => window.location.href = '/'}>

        <ShoppingBag className="w-6 h-6" />

        <span>{currentUser?.role === 'ADMIN' ? 'ShopKu Admin' : 'ShopKu'}</span>

      </div>

      <div className="hidden lg:flex gap-6 items-center">

                                   {navLinks.map((link, index) => (
                           
                                     <NavItem key={link} active={index === 0} onClick={link === 'Beranda' ? () => window.location.href = '/' : undefined}>
                           
                                       {link}
                           
                                     </NavItem>
                           
                                   ))}
      </div>

      <div className="flex gap-4 items-center">

        <div className="hidden lg:flex gap-4 items-center">



            {currentUser ? (

              <ProfileDropdown currentUser={currentUser} onLogout={onAuthClick} onShowOrders={onShowOrders} onShowProfile={onShowProfile} />

            ) : (

              <NavIconButton onClick={onAuthClick} aria-label="Login">

                <User className="w-5 h-5 text-brand-subtext" />

              </NavIconButton>

            )}


        </div>
        {currentUser?.role !== 'ADMIN' && (
          <NavIconButton badge={cartItemCount > 0 ? cartItemCount : undefined} onClick={onShowCart}>
              <ShoppingCart className="w-5 h-5 text-brand-subtext" />
          </NavIconButton>
        )}
        <div className="lg:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-brand-text p-1">
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
        </div>
      </div>

      {isMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full bg-white shadow-lg z-20 animate-fade-in-down">
              <div className="flex flex-col p-4 gap-2">
                           {navLinks.map((link, index) => (
                   
                             <NavItem key={link} active={index === 0} onClick={link === 'Beranda' ? () => window.location.href = '/' : undefined}>
                   
                               {link}
                   
                             </NavItem>
                   
                           ))}                   <div className="border-t my-2"></div>
                   <div className="flex justify-center gap-4 py-2">

                      {currentUser ? (
                        <ProfileDropdown currentUser={currentUser} onLogout={() => { onAuthClick(); setIsMenuOpen(false); }} onShowOrders={() => { onShowOrders(); setIsMenuOpen(false); }} onShowProfile={() => { onShowProfile(); setIsMenuOpen(false); }} />
                      ) : (
                        <NavIconButton onClick={() => { onAuthClick(); setIsMenuOpen(false); }} aria-label="Login">
                          <User className="w-5 h-5 text-brand-subtext" />
                        </NavIconButton>
                      )}
                   </div>
              </div>
          </div>
      )}
    </nav>
  );
};

export default Navbar;
