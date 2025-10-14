'use client';

import { useEffect, useRef } from 'react';

interface PerformanceMetrics {
  componentName: string;
  renderTime: number;
  mountTime: number;
}

export function usePerformance(componentName: string) {
  const mountTimeRef = useRef<number>(Date.now());
  const renderStartRef = useRef<number>(Date.now());

  useEffect(() => {
    const mountTime = Date.now() - mountTimeRef.current;
    
    // Log performance metrics in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${componentName} mounted in ${mountTime}ms`);
    }

    // Report to analytics service in production
    if (process.env.NODE_ENV === 'production' && mountTime > 1000) {
      // Only report slow components
      reportPerformanceMetric({
        componentName,
        renderTime: Date.now() - renderStartRef.current,
        mountTime
      });
    }
  }, [componentName]);

  const startRender = () => {
    renderStartRef.current = Date.now();
  };

  const endRender = () => {
    const renderTime = Date.now() - renderStartRef.current;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${componentName} rendered in ${renderTime}ms`);
    }
    
    return renderTime;
  };

  return { startRender, endRender };
}

function reportPerformanceMetric(metrics: PerformanceMetrics) {
  // In a real application, this would send metrics to an analytics service
  // For now, we'll just log it
  console.log('[Performance Metric]', metrics);
  
  // Example: Send to analytics service
  // analytics.track('component_performance', metrics);
}

export default usePerformance;