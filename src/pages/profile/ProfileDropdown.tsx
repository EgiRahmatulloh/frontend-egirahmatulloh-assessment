import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, ShoppingBag } from 'lucide-react';
import type { User as UserType } from '../../types';
import { generateColorFromString } from '../../utils/color';

interface ProfileDropdownProps {
  onLogout: () => void;
  onShowOrders: () => void;
  onShowProfile: () => void;
  currentUser: UserType;
}

const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ onLogout, onShowOrders, onShowProfile, currentUser }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const placeholderAvatarUrl = () => {
    const bgColor = generateColorFromString(currentUser.id);
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=${bgColor}&color=fff`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)} 
        className="relative w-10 h-10 rounded-full bg-gray-100 flex justify-center items-center cursor-pointer transition-colors hover:bg-indigo-100 overflow-hidden"
      >
        <img 
          src={currentUser.avatar || placeholderAvatarUrl()}
          alt={currentUser.name}
          className="w-full h-full object-cover"
        />
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl z-20 animate-fade-in-down">
          <div className="px-4 py-3 border-b border-gray-200">
            <p className="text-sm font-semibold text-brand-text truncate">{currentUser.name}</p>
            <p className="text-xs text-brand-subtext truncate">{currentUser.email}</p>
          </div>
          <div className="py-1">
            <button
              onClick={() => {
                onShowProfile();
                setIsOpen(false);
              }}
              className="w-full text-left flex items-center px-4 py-2 text-sm text-brand-text hover:bg-gray-100"
            >
              <User className="w-4 h-4 mr-3" />
              Profil
            </button>
            {currentUser.role === 'USER' && (
              <button
                onClick={() => {
                  onShowOrders();
                  setIsOpen(false);
                }}
                className="w-full text-left flex items-center px-4 py-2 text-sm text-brand-text hover:bg-gray-100"
              >
                <ShoppingBag className="w-4 h-4 mr-3" />
                Pesanan Saya
              </button>
            )}
            <div className="border-t border-gray-100 my-1"></div>
            <button
              onClick={() => {
                onLogout();
                setIsOpen(false);
              }}
              className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
            >
              <LogOut className="w-4 h-4 mr-3" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
