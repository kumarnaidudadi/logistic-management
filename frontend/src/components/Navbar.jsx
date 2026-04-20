import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { LogOut, Bell, Search, Menu } from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = ({ title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-border-light flex items-center px-6 gap-4 sticky top-0 z-20">
      <h1 className="text-lg font-bold text-text-primary flex-1 truncate">{title}</h1>
      
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-full text-text-secondary hover:bg-bg-secondary transition-all">
          <Bell size={20} />
        </button>

        <div className="w-px h-6 bg-border-light mx-2" />

        <div className="flex items-center gap-3 pr-2 hidden sm:flex text-right">
          <div>
            <p className="text-xs font-bold text-text-primary uppercase tracking-tight leading-none">{user?.name}</p>
            <p className="text-[10px] text-primary font-black uppercase mt-1 leading-none">{user?.role}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="p-2 rounded-lg text-text-secondary hover:text-red-600 hover:bg-red-50 transition-all font-bold text-sm flex items-center gap-2"
        >
          <LogOut size={18} />
          <span className="hidden lg:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
