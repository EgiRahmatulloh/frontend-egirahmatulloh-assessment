import React from 'react';

export interface SidebarItemConfig {
  icon: React.ReactNode;
  label: string;
  viewKey: string;
}

interface AdminSidebarProps {
  items: SidebarItemConfig[];
  activeView: string;
  onChangeView: (view: string) => void;
  onLogout: () => void;
  logoutItem: SidebarItemConfig;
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
    {icon}
    <span className="ml-3 font-medium">{label}</span>
  </button>
);

const AdminSidebar: React.FC<AdminSidebarProps> = ({ items, activeView, onChangeView, onLogout, logoutItem }) => (
  <aside className="w-64 bg-white p-4 flex flex-col shadow-lg flex-shrink-0">
    <nav className="flex-1 space-y-2">
      {items.map(item => (
        <SidebarButton
          key={item.viewKey}
          icon={item.icon}
          label={item.label}
          active={activeView === item.viewKey}
          onClick={() => onChangeView(item.viewKey)}
        />
      ))}
    </nav>
    <div className="mt-auto">
      <SidebarButton icon={logoutItem.icon} label={logoutItem.label} active={false} onClick={onLogout} />
    </div>
  </aside>
);

export default AdminSidebar;
