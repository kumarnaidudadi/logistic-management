import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { LogOut, Bell, Search, Menu } from 'lucide-react';
import toast from 'react-hot-toast';

const Topbar = ({ title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-border flex items-center px-6 gap-4 sticky top-0 z-20">
      {/* Mobile Menu Button - Optional if side panel needed on mobile */}
      <button className="md:hidden p-2 rounded-md text-text-secondary hover:bg-bg-secondary">
        <Menu size={20} />
      </button>

      {/* Page Title / Breadcrumbs */}
      <div className="flex-1">
        <h1 className="text-lg font-bold text-text-primary">{title || 'Dashboard'}</h1>
      </div>

      {/* Search Bar - Minimal SaaS Style */}
      <div className="hidden lg:flex items-center relative max-w-md w-full mx-4">
        <Search size={16} className="absolute left-3 text-text-muted" />
        <input 
          type="text" 
          placeholder="Search for orders, shipments, invoices..." 
          className="w-full bg-bg-secondary border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
        />
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <button className="p-2 rounded-full text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-all relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="w-px h-6 bg-border mx-2" />

        {/* Global Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
