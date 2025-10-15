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
        className="relative flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white transition-all hover:border-indigo-400 hover:shadow-md"
      >
        <img 
          src={currentUser.avatar || placeholderAvatarUrl()}
          alt={currentUser.name}
          className="w-full h-full object-cover"
        />
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-lg bg-white shadow-xl z-20 animate-fade-in-down">
          <div className="border-b border-gray-200 px-4 py-3">
            <p className="truncate text-sm font-semibold text-slate-700">{currentUser.name}</p>
            <p className="truncate text-xs text-slate-500">{currentUser.email}</p>
          </div>
          <div className="py-1">
            <button
              onClick={() => {
                onShowProfile();
                setIsOpen(false);
              }}
              className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-indigo-50"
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
                className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-indigo-50"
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
              className="flex w-full items-center px-4 py-2 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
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
