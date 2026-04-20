import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import {
  LayoutDashboard, Package, GitBranch, Truck, DollarSign,
  BarChart2, ScrollText, Store, MapPin, Users, ChevronRight,
  ShieldCheck
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard',   path: '/dashboard',      icon: LayoutDashboard, roles: ['Admin','Operations','Warehouse','Transport','Finance','Sales','Management'] },
  { label: 'Orders',      path: '/orders',          icon: Package,        roles: ['Admin','Operations','Warehouse','Transport','Finance','Sales','Management'] },
  { label: 'Workflow',    path: '/workflow',         icon: GitBranch,      roles: ['Admin','Operations','Warehouse','Transport'] },
  { label: 'Shipments',   path: '/shipments',        icon: Truck,          roles: ['Admin','Warehouse','Transport'] },
  { label: 'Finance',     path: '/finance/invoices', icon: DollarSign,     roles: ['Admin','Finance'] },
  { label: 'Reports',     path: '/reports',          icon: BarChart2,      roles: ['Admin','Finance','Management'] },
  { label: 'Audit Log',   path: '/audit',            icon: ScrollText,     roles: ['Admin','Finance','Management'] },
  { label: 'Vendors',     path: '/vendors',          icon: Store,          roles: ['Admin','Operations'] },
  { label: 'Locations',   path: '/locations',        icon: MapPin,         roles: ['Admin','Operations'] },
  { label: 'Users',       path: '/admin/users',      icon: Users,          roles: ['Admin'] },
];

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const role = user?.role || '';

  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(role));

  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r border-border flex flex-col z-30 transition-shadow duration-300 hidden md:flex">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-soft">
          <Truck size={18} className="text-white" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-text-primary tracking-tight">LWMS</span>
          <span className="text-[10px] text-text-secondary font-medium uppercase tracking-wider">Logistics Pro</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto py-6 px-3">
        <div className="space-y-1">
          {visibleItems.map(({ label, path, icon: Icon }) => {
            const isActive = location.pathname === path || location.pathname.startsWith(path + '/');
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 group
                  ${isActive
                    ? 'bg-primary-light text-primary'
                    : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
                  }`}
              >
                <Icon size={18} className={`${isActive ? 'text-primary' : 'text-text-muted group-hover:text-text-secondary'}`} />
                <span className="flex-1">{label}</span>
                {isActive && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Current User Info */}
      <div className="p-4 border-t border-border bg-bg-secondary/50">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white transition-colors cursor-pointer group">
          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-text-primary text-sm font-semibold border-2 border-white">
            {user?.name?.[0] || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-text-primary truncate">{user?.name}</p>
            <div className="flex items-center gap-1">
              <ShieldCheck size={10} className="text-primary" />
              <p className="text-[10px] text-primary font-bold uppercase tracking-wide">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
