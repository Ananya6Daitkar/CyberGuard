'use client';

import { useEffect, useState } from 'react';

interface POIErrorNotificationProps {
  error: Error | null;
  poiType: 'banks' | 'police' | 'atms' | 'all';
  isLoading: boolean;
  cached: boolean;
  onRetry?: () => void;
  onDismiss?: () => void;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  showFallbackMessage?: boolean;
}

export const POIErrorNotification: React.FC<POIErrorNotificationProps> = ({
  error,
  poiType,
  isLoading,
  cached,
  onRetry,
  onDismiss,
  position = 'bottom-right',
  showFallbackMessage = true
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [autoHideTimer, setAutoHideTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (error && !isLoading) {
      setIsVisible(true);
      
      // Auto-hide after 10 seconds for non-critical errors
      if (!error.message.includes('network') && !error.message.includes('timeout')) {
        const timer = setTimeout(() => {
          setIsVisible(false);
        }, 10000);
        setAutoHideTimer(timer);
      }
    } else {
      setIsVisible(false);
    }

    return () => {
      if (autoHideTimer) {
        clearTimeout(autoHideTimer);
      }
    };
  }, [error, isLoading]);

  const handleDismiss = () => {
    setIsVisible(false);
    if (autoHideTimer) {
      clearTimeout(autoHideTimer);
    }
    onDismiss?.();
  };

  const handleRetry = () => {
    onRetry?.();
    handleDismiss();
  };

  if (!isVisible || !error) return null;

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4'
  };

  const getPoiIcon = (type: string) => {
    switch (type) {
      case 'banks': return '🏦';
      case 'police': return '🚔';
      case 'atms': return '🏧';
      default: return '📍';
    }
  };

  const getPoiName = (type: string) => {
    switch (type) {
      case 'banks': return 'Bank';
      case 'police': return 'Police Station';
      case 'atms': return 'ATM';
      default: return 'POI';
    }
  };

  const isNetworkError = error.message.includes('network') || 
                        error.message.includes('timeout') || 
                        error.message.includes('fetch');
  
  const isServerError = error.message.includes('500') || 
                       error.message.includes('502') || 
                       error.message.includes('503');

  return (
    <div className={`fixed ${positionClasses[position]} z-[9999] max-w-sm animate-in slide-in-from-bottom-2 duration-300`}>
      <div className={`
        rounded-lg border backdrop-blur-sm shadow-lg
        ${isNetworkError || isServerError
          ? 'bg-red-900/90 border-red-500/50 text-red-100' 
          : 'bg-amber-900/90 border-amber-500/50 text-amber-100'
        }
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-current/20">
          <div className="flex items-center space-x-2">
            <div className={`
              w-2 h-2 rounded-full animate-pulse
              ${isNetworkError || isServerError ? 'bg-red-400' : 'bg-amber-400'}
            `} />
            <h3 className="font-medium text-sm">
              {getPoiIcon(poiType)} {getPoiName(poiType)} Data Issue
            </h3>
          </div>
          <button
            onClick={handleDismiss}
            className="text-current/60 hover:text-current transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-3 space-y-2">
          <p className="text-sm text-current/90">
            {isNetworkError 
              ? `Unable to load ${getPoiName(poiType).toLowerCase()} data. Check your internet connection.`
              : isServerError
                ? `${getPoiName(poiType)} service is temporarily unavailable.`
                : `Failed to load ${getPoiName(poiType).toLowerCase()} information.`
            }
          </p>

          {cached && showFallbackMessage && (
            <div className="bg-current/10 rounded p-2">
              <p className="text-xs text-current/80">
                📱 Showing cached data from previous session
              </p>
            </div>
          )}

          {!cached && showFallbackMessage && (
            <div className="bg-current/10 rounded p-2">
              <p className="text-xs text-current/80">
                🔄 Using fallback data - some information may be limited
              </p>
            </div>
          )}

          <div className="text-xs text-current/70">
            <p>Error: {error.message}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-2 p-3 border-t border-current/20">
          {onRetry && (
            <button
              onClick={handleRetry}
              className="px-3 py-1 text-xs bg-current/20 hover:bg-current/30 rounded transition-colors"
            >
              Retry
            </button>
          )}
          <button
            onClick={handleDismiss}
            className="px-3 py-1 text-xs text-current/70 hover:text-current transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};