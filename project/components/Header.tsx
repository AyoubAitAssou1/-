import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import LoginIcon from './icons/LoginIcon';
import LogoutIcon from './icons/LogoutIcon';
import ThemeToggle from './ThemeToggle';

interface HeaderProps {
    onLoginClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onLoginClick }) => {
  const { isAdmin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white/70 dark:bg-slate-900/70 backdrop-blur-lg border-b border-slate-300 dark:border-slate-700/50 transition-colors duration-300">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div>
           <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
             دليل مدينة بني انصار
           </h1>
           <p className="hidden md:block mt-1 text-sm text-slate-500 dark:text-slate-400">استكشف بني انصار وفرخانة كما لم تفعل من قبل</p>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          {isAdmin ? (
            <button 
              onClick={logout} 
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 ease-in-out bg-red-600 text-white hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900 focus:ring-red-500"
              aria-label="تسجيل الخروج"
            >
              <LogoutIcon />
              <span className="hidden sm:inline">خروج</span>
            </button>
          ) : (
            <button 
              onClick={onLoginClick} 
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 ease-in-out bg-cyan-600 text-white hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900 focus:ring-cyan-500"
              aria-label="تسجيل الدخول"
            >
              <LoginIcon />
              <span className="hidden sm:inline">دخول المدير</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;