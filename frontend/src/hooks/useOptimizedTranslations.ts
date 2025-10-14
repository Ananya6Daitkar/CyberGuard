'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Language, Translations } from '../lib/translations';
import { TranslationOptimizer, PerformanceMonitor } from '../lib/performanceOptimizations';

interface OptimizedTranslationHook {
  t: (key: string, fallback?: string) => string;
  language: Language;
  setLanguage: (lang: Language) => void;
  isLoading: boolean;
  error: string | null;
  preloadLanguage: (lang: Language) => Promise<void>;
  getTranslationStats: () => any;
}

/**
 * Optimized translation hook with caching and lazy loading
 */
export const useOptimizedTranslations = (
  initialLanguage: Language = 'en'
): OptimizedTranslationHook => {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const [translations, setTranslations] = useState<Translations | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load translations for current language
  const loadTranslations = useCallback(async (lang: Language) => {
    if (isLoading) return;
    
    setIsLoading(true);
    setError(null);
    
    PerformanceMonitor.startMeasurement(`translation-load-${lang}`);
    
    try {
      const loadedTranslations = await TranslationOptimizer.loadTranslations(lang);
      setTranslations(loadedTranslations);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load translations';
      setError(errorMessage);
      console.error('Translation loading error:', err);
    } finally {
      setIsLoading(false);
      PerformanceMonitor.endMeasurement(`translation-load-${lang}`);
    }
  }, [isLoading]);

  // Load translations when language changes
  useEffect(() => {
    loadTranslations(language);
  }, [language, loadTranslations]);

  // Set language with persistence
  const setLanguage = useCallback((lang: Language) => {
    if (lang === language) return;
    
    setLanguageState(lang);
    
    // Persist to localStorage
    try {
      localStorage.setItem('legal-map-language', lang);
    } catch (err) {
      console.warn('Failed to persist language preference:', err);
    }
  }, [language]);

  // Initialize from localStorage
  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem('legal-map-language') as Language;
      if (savedLanguage && savedLanguage !== language) {
        setLanguageState(savedLanguage);
      }
    } catch (err) {
      console.warn('Failed to load language preference:', err);
    }
  }, []);

  // Optimized translation function with caching
  const t = useCallback((key: string, fallback?: string): string => {
    if (!translations) {
      return fallback || key;
    }

    PerformanceMonitor.startMeasurement('translation-lookup');
    const result = TranslationOptimizer.getTranslation(language, key, fallback);
    PerformanceMonitor.endMeasurement('translation-lookup');
    
    return result;
  }, [translations, language]);

  // Preload language for better performance
  const preloadLanguage = useCallback(async (lang: Language): Promise<void> => {
    try {
      await TranslationOptimizer.preloadTranslations([lang]);
    } catch (err) {
      console.warn(`Failed to preload language ${lang}:`, err);
    }
  }, []);

  // Get translation statistics
  const getTranslationStats = useCallback(() => {
    return {
      cache: TranslationOptimizer.getCacheStats(),
      performance: PerformanceMonitor.getPerformanceSummary(),
      currentLanguage: language,
      isLoading,
      error
    };
  }, [language, isLoading, error]);

  return {
    t,
    language,
    setLanguage,
    isLoading,
    error,
    preloadLanguage,
    getTranslationStats
  };
};

/**
 * Hook for batch translation loading
 */
export const useBatchTranslations = (keys: string[], language: Language) => {
  const { t } = useOptimizedTranslations(language);
  
  return useMemo(() => {
    PerformanceMonitor.startMeasurement('batch-translation');
    
    const result = keys.reduce((acc, key) => {
      acc[key] = t(key);
      return acc;
    }, {} as Record<string, string>);
    
    PerformanceMonitor.endMeasurement('batch-translation');
    return result;
  }, [keys, t]);
};

/**
 * Hook for lazy translation loading
 */
export const useLazyTranslations = () => {
  const [loadedTranslations, setLoadedTranslations] = useState<Map<string, string>>(new Map());
  
  const loadTranslation = useCallback(async (key: string, language: Language): Promise<string> => {
    const cacheKey = `${language}-${key}`;
    
    if (loadedTranslations.has(cacheKey)) {
      return loadedTranslations.get(cacheKey)!;
    }
    
    PerformanceMonitor.startMeasurement('lazy-translation-load');
    
    try {
      const translation = TranslationOptimizer.getTranslation(language, key);
      
      setLoadedTranslations(prev => new Map(prev).set(cacheKey, translation));
      
      return translation;
    } finally {
      PerformanceMonitor.endMeasurement('lazy-translation-load');
    }
  }, [loadedTranslations]);
  
  return { loadTranslation, loadedTranslations };
};

export default useOptimizedTranslations;