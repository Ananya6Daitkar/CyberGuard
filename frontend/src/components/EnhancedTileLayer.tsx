'use client';

import { useEffect, useRef, useState } from 'react';
import { TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useTileProvider } from '@/hooks/useTileProvider';
import { TileProviderName } from '@/types/tileProvider';
import { getProviderUrl } from '@/lib/tileProviderConfig';
import { TileProviderNotification } from './TileProviderNotification';

interface TilePerformanceMetrics {
  provider: TileProviderName;
  loadTime: number;
  successRate: number;
  errorCount: number;
  totalRequests: number;
  lastUpdated: Date;
}

interface EnhancedTileLayerProps {
  initialProvider?: TileProviderName;
  autoFallback?: boolean;
  mapboxAccessToken?: string;
  onProviderChange?: (provider: TileProviderName) => void;
  onError?: (error: string, provider: TileProviderName) => void;
  onPerformanceUpdate?: (metrics: TilePerformanceMetrics) => void;
  showNotifications?: boolean;
  notificationPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  persistPreference?: boolean;
}

export const EnhancedTileLayer: React.FC<EnhancedTileLayerProps> = ({
  initialProvider = 'cartodb-dark',
  autoFallback = true,
  mapboxAccessToken,
  onProviderChange,
  onError,
  onPerformanceUpdate,
  showNotifications = true,
  notificationPosition = 'top-right',
  persistPreference = true
}) => {
  const map = useMap();
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const currentProviderRef = useRef<TileProviderName>(initialProvider);
  const [performanceMetrics, setPerformanceMetrics] = useState<Record<TileProviderName, TilePerformanceMetrics>>({} as Record<TileProviderName, TilePerformanceMetrics>);
  const tileLoadStartTimes = useRef<Map<string, number>>(new Map());

  const {
    currentProvider,
    failedProviders,
    isRetrying,
    lastError,
    getCurrentProviderConfig,
    handleTileError,
    createTileLoadHandler,
    resetFailedProviders
  } = useTileProvider({
    initialProvider,
    autoFallback,
    persistPreference,
    onProviderChange: (provider) => {
      currentProviderRef.current = provider;
      onProviderChange?.(provider);
    },
    onError,
    onAllProvidersFailed: () => {
      console.error('All tile providers have failed - user intervention may be required');
    }
  });

  // Initialize performance metrics for provider
  const initializeMetrics = (provider: TileProviderName) => {
    if (!performanceMetrics[provider]) {
      const newMetrics: TilePerformanceMetrics = {
        provider,
        loadTime: 0,
        successRate: 100,
        errorCount: 0,
        totalRequests: 0,
        lastUpdated: new Date()
      };
      setPerformanceMetrics(prev => ({ ...prev, [provider]: newMetrics }));
      return newMetrics;
    }
    return performanceMetrics[provider];
  };

  // Update performance metrics
  const updateMetrics = (provider: TileProviderName, success: boolean, loadTime?: number) => {
    setPerformanceMetrics(prev => {
      const current = prev[provider] || initializeMetrics(provider);
      const newTotalRequests = current.totalRequests + 1;
      const newErrorCount = success ? current.errorCount : current.errorCount + 1;
      const newSuccessRate = ((newTotalRequests - newErrorCount) / newTotalRequests) * 100;
      
      const updated: TilePerformanceMetrics = {
        ...current,
        loadTime: loadTime || current.loadTime,
        successRate: newSuccessRate,
        errorCount: newErrorCount,
        totalRequests: newTotalRequests,
        lastUpdated: new Date()
      };

      // Notify parent component of performance update
      onPerformanceUpdate?.(updated);
      
      return { ...prev, [provider]: updated };
    });
  };

  // Update tile layer when provider changes
  useEffect(() => {
    if (!map) return;

    const config = getCurrentProviderConfig();
    const url = getProviderUrl(currentProvider, mapboxAccessToken);

    // Initialize metrics for current provider
    initializeMetrics(currentProvider);

    // Remove existing tile layer
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    // Create new tile layer with enhanced error handling and performance monitoring
    const newTileLayer = L.tileLayer(url, {
      attribution: config.attribution,
      maxZoom: config.maxZoom,
      subdomains: config.subdomains,
      errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', // 1x1 transparent PNG
      // timeout: config.timeout || 10000 // Not supported in TileLayerOptions
    });

    // Enhanced tile loading monitoring
    newTileLayer.on('tileloadstart', (e: any) => {
      const tileKey = `${e.coords.x}-${e.coords.y}-${e.coords.z}`;
      tileLoadStartTimes.current.set(tileKey, Date.now());
    });

    newTileLayer.on('tileload', (e: any) => {
      const tileKey = `${e.coords.x}-${e.coords.y}-${e.coords.z}`;
      const startTime = tileLoadStartTimes.current.get(tileKey);
      if (startTime) {
        const loadTime = Date.now() - startTime;
        updateMetrics(currentProvider, true, loadTime);
        tileLoadStartTimes.current.delete(tileKey);
      } else {
        updateMetrics(currentProvider, true);
      }
    });

    newTileLayer.on('tileerror', (e: any) => {
      const tileKey = `${e.coords.x}-${e.coords.y}-${e.coords.z}`;
      tileLoadStartTimes.current.delete(tileKey);
      updateMetrics(currentProvider, false);
      
      console.warn(`Tile error for provider ${currentProvider}:`, e);
      const errorHandler = createTileLoadHandler(currentProvider);
      errorHandler(new Event('error'));
    });

    // Add loading event for timeout handling
    newTileLayer.on('loading', () => {
      // Set a timeout for the entire loading process
      const timeoutId = setTimeout(() => {
        if (currentProviderRef.current === currentProvider) {
          handleTileError(currentProvider, `Tile loading timeout after ${config.timeout}ms`);
          updateMetrics(currentProvider, false);
        }
      }, config.timeout || 10000);

      // Clear timeout when loading completes
      const clearTimeoutHandler = () => {
        clearTimeout(timeoutId);
        newTileLayer.off('load', clearTimeoutHandler);
        newTileLayer.off('tileerror', clearTimeoutHandler);
      };

      newTileLayer.on('load', clearTimeoutHandler);
      newTileLayer.on('tileerror', clearTimeoutHandler);
    });

    // Add the new tile layer to the map
    newTileLayer.addTo(map);
    tileLayerRef.current = newTileLayer;

    // Cleanup function
    return () => {
      if (tileLayerRef.current && map) {
        try {
          map.removeLayer(tileLayerRef.current);
        } catch (error) {
          console.warn('Error removing tile layer:', error);
        }
      }
      // Clear any remaining tile load timers
      tileLoadStartTimes.current.clear();
    };
  }, [map, currentProvider, mapboxAccessToken, getCurrentProviderConfig, createTileLoadHandler, handleTileError, onPerformanceUpdate]);

  // Show loading indicator when retrying
  useEffect(() => {
    if (!map) return;

    if (isRetrying) {
      // Add a loading overlay
      const LoadingControl = L.Control.extend({
        options: { position: 'topright' },
        onAdd: () => {
        const div = L.DomUtil.create('div', 'tile-loading-indicator');
        div.innerHTML = `
          <div style="
            background: rgba(15, 23, 42, 0.9);
            border: 1px solid rgba(6, 182, 212, 0.3);
            border-radius: 0.5rem;
            padding: 0.5rem 1rem;
            color: #06b6d4;
            font-size: 0.875rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          ">
            <div style="
              width: 1rem;
              height: 1rem;
              border: 2px solid #06b6d4;
              border-top: 2px solid transparent;
              border-radius: 50%;
              animation: spin 1s linear infinite;
            "></div>
            Switching tiles...
          </div>
          <style>
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          </style>
        `;
        return div;
      }
      });
      
      const loadingControl = new LoadingControl();

      loadingControl.addTo(map);

      return () => {
        try {
          map.removeControl(loadingControl);
        } catch (error) {
          console.warn('Error removing loading control:', error);
        }
      };
    }
  }, [map, isRetrying]);

  // Show error notification if all providers fail
  useEffect(() => {
    if (!map || !lastError) return;

    if (lastError.includes('All tile providers have failed')) {
      const ErrorControl = L.Control.extend({
        options: { position: 'topright' },
        onAdd: () => {
        const div = L.DomUtil.create('div', 'tile-error-indicator');
        div.innerHTML = `
          <div style="
            background: rgba(15, 23, 42, 0.9);
            border: 1px solid rgba(239, 68, 68, 0.5);
            border-radius: 0.5rem;
            padding: 0.5rem 1rem;
            color: #ef4444;
            font-size: 0.875rem;
            max-width: 200px;
          ">
            ⚠️ Map tiles unavailable
            <div style="font-size: 0.75rem; color: #94a3b8; margin-top: 0.25rem;">
              Check your internet connection
            </div>
          </div>
        `;
        return div;
      }
      });
      
      const errorControl = new ErrorControl();
      errorControl.addTo(map);

      // Auto-remove after 10 seconds
      const timeoutId = setTimeout(() => {
        try {
          map.removeControl(errorControl);
        } catch (error) {
          console.warn('Error removing error control:', error);
        }
      }, 10000);

      return () => {
        clearTimeout(timeoutId);
        try {
          map.removeControl(errorControl);
        } catch (error) {
          console.warn('Error removing error control:', error);
        }
      };
    }
  }, [map, lastError]);

  // Render notification component if enabled
  return (
    <>
      {showNotifications && (
        <TileProviderNotification
          error={lastError || null}
          currentProvider={currentProvider}
          failedProviders={failedProviders}
          position={notificationPosition}
          onRetry={resetFailedProviders}
          onDismiss={() => {
            // Clear error state - this could be enhanced to only clear non-critical errors
          }}
        />
      )}
    </>
  );
};