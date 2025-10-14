'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, Translations, translations, languages } from '../lib/translations';
import { ScreenReaderUtils, generateAriaAttributes, ARIA_PROPERTIES } from '../lib/accessibilityUtils';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  availableLanguages: typeof languages;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  // Load saved language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('legal-map-language') as Language;
    if (savedLanguage && translations[savedLanguage]) {
      setLanguageState(savedLanguage);
    } else {
      // Auto-detect browser language
      const browserLang = navigator.language.split('-')[0] as Language;
      if (translations[browserLang]) {
        setLanguageState(browserLang);
      }
    }
  }, []);

  // Save language to localStorage when changed with accessibility announcement
  const setLanguage = (lang: Language) => {
    const previousLanguage = language;
    setLanguageState(lang);
    localStorage.setItem('legal-map-language', lang);
    
    // Update document language attribute for screen readers
    document.documentElement.lang = lang;
    
    // Announce language change to screen readers
    if (previousLanguage !== lang) {
      const languageNames = {
        en: 'English',
        hi: 'Hindi',
        bn: 'Bengali'
      };
      
      ScreenReaderUtils.announce(
        `Language changed to ${languageNames[lang]}`,
        'assertive'
      );
    }
  };

  // Get current translations
  const t = translations[language];

  const value: LanguageContextType = {
    language,
    setLanguage,
    t,
    availableLanguages: languages
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use language context
export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Language selector component with accessibility improvements
export const LanguageSelector: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { language, setLanguage, availableLanguages, t } = useLanguage();

  const ariaAttributes = generateAriaAttributes({
    label: t.common?.select ? `${t.common.select} language` : 'Select language',
    describedBy: 'language-selector-description'
  });

  return (
    <div className={`relative ${className}`}>
      <label htmlFor="language-selector" className="sr-only">
        {t.common?.select ? `${t.common.select} language` : 'Select language'}
      </label>
      <select
        id="language-selector"
        value={language}
        onChange={(e) => setLanguage(e.target.value as Language)}
        className="bg-slate-700 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent min-h-[44px] min-w-[120px]"
        {...ariaAttributes}
      >
        {Object.entries(availableLanguages).map(([code, info]) => (
          <option key={code} value={code}>
            {info.flag} {info.nativeName}
          </option>
        ))}
      </select>
      <div id="language-selector-description" className="sr-only">
        Changes the language of the entire application interface
      </div>
    </div>
  );
};