import React from 'react';
import { Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = false }) => {
  const { language, setLanguage } = useApp();

  return (
    <div
      role="group"
      aria-label={language === 'bn' ? 'ভাষা নির্বাচন করুন' : 'Select language'}
      className="inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-100 border border-slate-200/90 shrink-0"
    >
      <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-0.5 shrink-0 hidden sm:block" />
      <button
        type="button"
        onClick={() => {
          if (language !== 'en') setLanguage('en');
        }}
        aria-pressed={language === 'en'}
        className={`px-2 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
          language === 'en'
            ? 'bg-white text-blue-700 shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => {
          if (language !== 'bn') setLanguage('bn');
        }}
        aria-pressed={language === 'bn'}
        className={`px-2 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
          language === 'bn'
            ? 'bg-white text-blue-700 shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        {compact ? 'বাং' : 'বাংলা'}
      </button>
    </div>
  );
};
