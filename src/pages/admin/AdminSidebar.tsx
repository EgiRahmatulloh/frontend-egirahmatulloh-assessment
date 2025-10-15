import React from 'react';
import type { AdminView } from './types';

export interface SidebarItemConfig {
  icon: React.ReactNode;
  label: string;
  viewKey?: AdminView;
}

interface AdminSidebarProps {
  items: SidebarItemConfig[];
  activeView: AdminView;
  onChangeView: (view: AdminView) => void;
  onLogout: () => void;
  logoutItem: SidebarItemConfig;
  isOpen: boolean;
  onClose: () => void;
}

const SidebarButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${
      active ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-indigo-100'
    }`}
  >
    <span className="flex-shrink-0">{icon}</span>
    <span className="ml-3 font-medium truncate">{label}</span>
  </button>
);

const AdminSidebar: React.FC<AdminSidebarProps> = ({ items, activeView, onChangeView, onLogout, logoutItem, isOpen, onClose }) => (
  <>
    <aside
      className={`fixed inset-y-0 left-0 z-30 w-64 bg-white p-4 flex flex-col shadow-lg transform transition-transform duration-300 ease-in-out flex-shrink-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
      <div className="flex flex-col justify-between h-full">
        <nav className="space-y-2">
          {items.map(item => (
            <SidebarButton
              key={item.viewKey}
              icon={item.icon}
              label={item.label}
              active={activeView === item.viewKey}
              onClick={() => {
                if (item.viewKey) {
                  onChangeView(item.viewKey);
                }
                onClose();
              }}
            />
          ))}
        </nav>
        <div>
          <SidebarButton icon={logoutItem.icon} label={logoutItem.label} active={false} onClick={onLogout} />
        </div>
      </div>
    </aside>
    {isOpen && <div className="fixed inset-0 bg-black opacity-50 z-20 md:hidden" onClick={onClose}></div>}
  </>
);

export default AdminSidebar;
