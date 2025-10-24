import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = () => {
    const success = login(password);
    if (success) {
      setError('');
      setPassword('');
      onClose();
    } else {
      setError('كلمة المرور غير صحيحة.');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          handleLogin();
      }
  }

  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300"
        onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800/80 p-8 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-sm flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-center text-cyan-500 dark:text-cyan-400">تسجيل دخول المدير</h2>
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">كلمة المرور الافتراضية: admin123</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="أدخل كلمة المرور"
          className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 dark:text-white text-center placeholder-slate-400 dark:placeholder-slate-500"
        />
        {error && <p className="text-center text-red-500 dark:text-red-400 text-sm">{error}</p>}
        <button
          onClick={handleLogin}
          className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-full hover:opacity-90 transition-opacity duration-300"
        >
          دخول
        </button>
      </div>
    </div>
  );
};

export default LoginModal;