

import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, ShoppingBag } from 'lucide-react';

interface ProfileDropdownProps {
  onLogout: () => void;
  onShowOrders: () => void;
}

const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ onLogout, onShowOrders }) => {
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

  return (
    <div className="relative" ref={dropdownRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)} 
        className="relative w-10 h-10 rounded-full bg-gray-100 flex justify-center items-center cursor-pointer transition-colors hover:bg-indigo-100"
      >
        <User className="w-5 h-5 text-brand-subtext" />
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-20 animate-fade-in-down">
          <div className="py-1">
            <button
              className="w-full text-left flex items-center px-4 py-2 text-sm text-brand-text hover:bg-gray-100"
            >
              <User className="w-4 h-4 mr-3" />
              Profile
            </button>
            <button
              onClick={() => {
                onShowOrders();
                setIsOpen(false);
              }}
              className="w-full text-left flex items-center px-4 py-2 text-sm text-brand-text hover:bg-gray-100"
            >
              <ShoppingBag className="w-4 h-4 mr-3" />
              Orders
            </button>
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
