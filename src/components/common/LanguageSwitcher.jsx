// ==============================================================================
// Language Switcher Component (Compact Icon + Text Toggle - BN / EN)
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Clicking toggles between English and Bengali.
// All comments in 100% professional English.
// ==============================================================================

import React from 'react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { Globe } from 'lucide-react';

export const LanguageSwitcher = ({ showText = true }) => {
  const { lang, switchLanguage } = useLanguage();

  const handleToggle = () => {
    switchLanguage(lang === 'en' ? 'bn' : 'en');
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={lang === 'en' ? 'Switch language to বাংলা (BN)' : 'Switch language to English (EN)'}
      aria-label={lang === 'en' ? 'Switch language to বাংলা (BN)' : 'Switch language to English (EN)'}
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs sm:text-sm font-semibold text-slate-700 dark:text-gray-200 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer select-none"
    >
      <Globe className="w-4 h-4 stroke-[1.75]" />
      {showText && <span>{lang.toUpperCase()}</span>}
    </button>
  );
};
