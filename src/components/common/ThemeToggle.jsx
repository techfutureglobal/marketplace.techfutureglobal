// ==============================================================================
// Theme Toggle Component (Dark / Light Mode)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import React from 'react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Moon, Sun } from 'lucide-react';

export const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="p-2 rounded border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-300 hover:text-teal-700 dark:hover:text-teal-400 hover:border-teal-600 dark:hover:border-teal-500 transition-colors cursor-pointer flex items-center justify-center"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-650" />}
    </button>
  );
};
