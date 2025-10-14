'use client';

import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface LanguageSwitcherProps {
  className?: string;
  showFlags?: boolean;
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ 
  className = '', 
  showFlags = true,
  compact = false 
}) => {
  const { language, setLanguage, availableLanguages } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const currentLang = availableLanguages[language];

  if (compact) {
    return (
      <div className={`relative ${className}`}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 border border-gray-600 rounded-lg text-sm text-white transition-colors"
        >
          {showFlags && <span>{currentLang.flag}</span>}
          <span>{currentLang.nativeName}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-1 bg-slate-800 border border-gray-600 rounded-lg shadow-lg z-50 min-w-[200px]">
            {Object.entries(availableLanguages).map(([code, info]) => (
              <button
                key={code}
                onClick={() => {
                  setLanguage(code as any);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-slate-700 transition-colors ${
                  language === code ? 'bg-slate-700 text-cyan-400' : 'text-white'
                }`}
              >
                {showFlags && <span className="text-lg">{info.flag}</span>}
                <div>
                  <div className="font-medium">{info.nativeName}</div>
                  <div className="text-xs text-gray-400">{info.name}</div>
                </div>
                {language === code && (
                  <svg className="w-4 h-4 ml-auto text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <select
      value={language}
      onChange={(e) => setLanguage(e.target.value as any)}
      className={`bg-slate-700 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent ${className}`}
    >
      {Object.entries(availableLanguages).map(([code, info]) => (
        <option key={code} value={code}>
          {showFlags ? `${info.flag} ${info.nativeName}` : info.nativeName}
        </option>
      ))}
    </select>
  );
};