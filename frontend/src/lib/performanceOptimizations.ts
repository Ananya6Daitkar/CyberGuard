// Performance optimization utilities for legal jurisdiction mapping
// Focuses on marker rendering and translation loading optimizations

import { Language, Translations } from './translations';
import { LEGAL_MARKER_CONFIG } from '../types/legalTransformation';

// Marker rendering optimizations
export class MarkerRenderingOptimizer {
  private static markerCache = new Map<string, L.DivIcon>();
  private static canvasCache = new Map<string, HTMLCanvasElement>();
  private static observedMarkers = new Set<HTMLElement>();
  private static intersectionObserver: IntersectionObserver | null = null;

  /**
   * Create optimized marker icon with caching
   */
  static createOptimizedMarker(
    size: number,
    color: string,
    icon: string,
    isSelected: boolean = false,
    confidence: number = 1.0
  ): L.DivIcon {
    const cacheKey = `${size}-${color}-${icon}-${isSelected}-${confidence}`;
    
    if (this.markerCache.has(cacheKey)) {
      return this.markerCache.get(cacheKey)!;
    }

    // Use canvas for better performance with many markers
    const canvas = this.createMarkerCanvas(size, color, icon, isSelected, confidence);
    const dataUrl = canvas.toDataURL();

    const divIcon = L.divIcon({
      html: `<img src="${dataUrl}" style="width: ${size}px; height: ${size}px;" />`,
      className: `optimized-marker ${isSelected ? 'selected' : ''}`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });

    // Cache the icon for reuse
    this.markerCache.set(cacheKey, divIcon);
    
    // Limit cache size to prevent memory issues
    if (this.markerCache.size > 100) {
      const firstKey = this.markerCache.keys().next().value;
      this.markerCache.delete(firstKey);
    }

    return divIcon;
  }

  /**
   * Create marker using canvas for better performance
   */
  private static createMarkerCanvas(
    size: number,
    color: string,
    icon: string,
    isSelected: boolean,
    confidence: number
  ): HTMLCanvasElement {
    const cacheKey = `canvas-${size}-${color}-${icon}-${isSelected}-${confidence}`;
    
    if (this.canvasCache.has(cacheKey)) {
      return this.canvasCache.get(cacheKey)!;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const dpr = window.devicePixelRatio || 1;
    
    // Set canvas size with device pixel ratio for crisp rendering
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    
    ctx.scale(dpr, dpr);

    // Draw marker background
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - LEGAL_MARKER_CONFIG.strokeWidth, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.globalAlpha = confidence * LEGAL_MARKER_CONFIG.opacity;
    ctx.fill();

    // Draw border
    ctx.strokeStyle = isSelected ? '#ffffff' : '#ffffff';
    ctx.lineWidth = isSelected ? LEGAL_MARKER_CONFIG.strokeWidth + 1 : LEGAL_MARKER_CONFIG.strokeWidth;
    ctx.globalAlpha = 1;
    ctx.stroke();

    // Draw icon
    ctx.fillStyle = '#ffffff';
    ctx.font = `${Math.max(8, Math.round(size * 0.4))}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, size / 2, size / 2);

    // Add selection indicator
    if (isSelected) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 + 2, 0, 2 * Math.PI);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    this.canvasCache.set(cacheKey, canvas);
    
    // Limit canvas cache size
    if (this.canvasCache.size > 50) {
      const firstKey = this.canvasCache.keys().next().value;
      this.canvasCache.delete(firstKey);
    }

    return canvas;
  }

  /**
   * Setup intersection observer for marker visibility optimization
   */
  static setupMarkerVisibilityOptimization(): void {
    if (this.intersectionObserver) return;

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const marker = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            // Marker is visible, ensure it's rendered
            marker.style.display = '';
          } else {
            // Marker is not visible, hide it to improve performance
            marker.style.display = 'none';
          }
        });
      },
      {
        root: null,
        rootMargin: '50px', // Load markers slightly before they come into view
        threshold: 0
      }
    );
  }

  /**
   * Observe marker for visibility optimization
   */
  static observeMarker(markerElement: HTMLElement): void {
    if (!this.intersectionObserver) {
      this.setupMarkerVisibilityOptimization();
    }
    
    if (!this.observedMarkers.has(markerElement)) {
      this.intersectionObserver!.observe(markerElement);
      this.observedMarkers.add(markerElement);
    }
  }

  /**
   * Stop observing marker
   */
  static unobserveMarker(markerElement: HTMLElement): void {
    if (this.intersectionObserver && this.observedMarkers.has(markerElement)) {
      this.intersectionObserver.unobserve(markerElement);
      this.observedMarkers.delete(markerElement);
    }
  }

  /**
   * Clear all caches to free memory
   */
  static clearCaches(): void {
    this.markerCache.clear();
    this.canvasCache.clear();
  }

  /**
   * Get cache statistics for monitoring
   */
  static getCacheStats(): { markerCache: number; canvasCache: number; observedMarkers: number } {
    return {
      markerCache: this.markerCache.size,
      canvasCache: this.canvasCache.size,
      observedMarkers: this.observedMarkers.size
    };
  }
}

// Translation loading and caching optimizations
export class TranslationOptimizer {
  private static translationCache = new Map<Language, Translations>();
  private static loadingPromises = new Map<Language, Promise<Translations>>();
  private static preloadedLanguages = new Set<Language>();

  /**
   * Load translations with caching and lazy loading
   */
  static async loadTranslations(language: Language): Promise<Translations> {
    // Return cached translations if available
    if (this.translationCache.has(language)) {
      return this.translationCache.get(language)!;
    }

    // Return existing loading promise if already loading
    if (this.loadingPromises.has(language)) {
      return this.loadingPromises.get(language)!;
    }

    // Create loading promise
    const loadingPromise = this.loadTranslationsInternal(language);
    this.loadingPromises.set(language, loadingPromise);

    try {
      const translations = await loadingPromise;
      this.translationCache.set(language, translations);
      return translations;
    } finally {
      this.loadingPromises.delete(language);
    }
  }

  /**
   * Internal translation loading with chunking
   */
  private static async loadTranslationsInternal(language: Language): Promise<Translations> {
    try {
      // Dynamic import for code splitting
      const translationModule = await import(`./translations`);
      const translations = translationModule.translations[language];
      
      if (!translations) {
        throw new Error(`Translations not found for language: ${language}`);
      }

      return translations;
    } catch (error) {
      console.error(`Failed to load translations for ${language}:`, error);
      // Fallback to English
      const translationModule = await import(`./translations`);
      return translationModule.translations.en;
    }
  }

  /**
   * Preload translations for better performance
   */
  static async preloadTranslations(languages: Language[]): Promise<void> {
    const preloadPromises = languages
      .filter(lang => !this.preloadedLanguages.has(lang))
      .map(async (lang) => {
        try {
          await this.loadTranslations(lang);
          this.preloadedLanguages.add(lang);
        } catch (error) {
          console.warn(`Failed to preload translations for ${lang}:`, error);
        }
      });

    await Promise.all(preloadPromises);
  }

  /**
   * Get translation with fallback and caching
   */
  static getTranslation(
    language: Language,
    key: string,
    fallback?: string
  ): string {
    const translations = this.translationCache.get(language);
    if (!translations) {
      return fallback || key;
    }

    // Navigate nested keys (e.g., "nav.title")
    const keys = key.split('.');
    let value: any = translations;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Try fallback to English
        const englishTranslations = this.translationCache.get('en');
        if (englishTranslations) {
          let englishValue: any = englishTranslations;
          for (const k of keys) {
            if (englishValue && typeof englishValue === 'object' && k in englishValue) {
              englishValue = englishValue[k];
            } else {
              return fallback || key;
            }
          }
          return typeof englishValue === 'string' ? englishValue : fallback || key;
        }
        return fallback || key;
      }
    }

    return typeof value === 'string' ? value : fallback || key;
  }

  /**
   * Clear translation cache to free memory
   */
  static clearCache(): void {
    this.translationCache.clear();
    this.preloadedLanguages.clear();
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): { 
    cachedLanguages: number; 
    preloadedLanguages: number; 
    loadingPromises: number 
  } {
    return {
      cachedLanguages: this.translationCache.size,
      preloadedLanguages: this.preloadedLanguages.size,
      loadingPromises: this.loadingPromises.size
    };
  }
}

// Performance monitoring utilities
export class PerformanceMonitor {
  private static metrics = new Map<string, number[]>();
  private static observers = new Map<string, PerformanceObserver>();

  /**
   * Start performance measurement
   */
  static startMeasurement(name: string): void {
    performance.mark(`${name}-start`);
  }

  /**
   * End performance measurement
   */
  static endMeasurement(name: string): number {
    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);
    
    const measure = performance.getEntriesByName(name, 'measure')[0];
    const duration = measure.duration;
    
    // Store metric
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    this.metrics.get(name)!.push(duration);
    
    // Keep only last 100 measurements
    const measurements = this.metrics.get(name)!;
    if (measurements.length > 100) {
      measurements.shift();
    }
    
    // Clean up performance entries
    performance.clearMarks(`${name}-start`);
    performance.clearMarks(`${name}-end`);
    performance.clearMeasures(name);
    
    return duration;
  }

  /**
   * Get average performance for a metric
   */
  static getAveragePerformance(name: string): number {
    const measurements = this.metrics.get(name);
    if (!measurements || measurements.length === 0) {
      return 0;
    }
    
    return measurements.reduce((sum, val) => sum + val, 0) / measurements.length;
  }

  /**
   * Setup performance observers
   */
  static setupPerformanceObservers(): void {
    // Observe long tasks
    if ('PerformanceObserver' in window) {
      const longTaskObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.duration > 50) { // Tasks longer than 50ms
            console.warn(`Long task detected: ${entry.duration}ms`, entry);
          }
        });
      });
      
      try {
        longTaskObserver.observe({ entryTypes: ['longtask'] });
        this.observers.set('longtask', longTaskObserver);
      } catch (e) {
        // Long task API not supported
      }

      // Observe layout shifts
      const layoutShiftObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry: any) => {
          if (entry.value > 0.1) { // Significant layout shift
            console.warn(`Layout shift detected: ${entry.value}`, entry);
          }
        });
      });
      
      try {
        layoutShiftObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.set('layout-shift', layoutShiftObserver);
      } catch (e) {
        // Layout shift API not supported
      }
    }
  }

  /**
   * Get performance summary
   */
  static getPerformanceSummary(): Record<string, { average: number; count: number; latest: number }> {
    const summary: Record<string, { average: number; count: number; latest: number }> = {};
    
    this.metrics.forEach((measurements, name) => {
      summary[name] = {
        average: this.getAveragePerformance(name),
        count: measurements.length,
        latest: measurements[measurements.length - 1] || 0
      };
    });
    
    return summary;
  }

  /**
   * Clear all performance data
   */
  static clearMetrics(): void {
    this.metrics.clear();
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
  }
}

// Debounced function utility for performance
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate: boolean = false
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };
    
    const callNow = immediate && !timeout;
    
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    
    if (callNow) func(...args);
  };
}

// Throttled function utility for performance
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Memory usage monitoring
export class MemoryMonitor {
  /**
   * Get current memory usage (if available)
   */
  static getMemoryUsage(): { used: number; total: number; percentage: number } | null {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        percentage: (memory.usedJSHeapSize / memory.totalJSHeapSize) * 100
      };
    }
    return null;
  }

  /**
   * Monitor memory usage and warn if high
   */
  static monitorMemoryUsage(): void {
    const usage = this.getMemoryUsage();
    if (usage && usage.percentage > 80) {
      console.warn(`High memory usage detected: ${usage.percentage.toFixed(1)}%`);
      
      // Suggest cleanup
      MarkerRenderingOptimizer.clearCaches();
      TranslationOptimizer.clearCache();
    }
  }
}

// Initialize performance optimizations
export function initializePerformanceOptimizations(): void {
  // Setup performance monitoring
  PerformanceMonitor.setupPerformanceObservers();
  
  // Setup marker visibility optimization
  MarkerRenderingOptimizer.setupMarkerVisibilityOptimization();
  
  // Monitor memory usage periodically
  setInterval(() => {
    MemoryMonitor.monitorMemoryUsage();
  }, 30000); // Check every 30 seconds
  
  // Preload common translations
  TranslationOptimizer.preloadTranslations(['en', 'hi', 'bn']);
}