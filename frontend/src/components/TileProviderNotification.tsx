'use client';

import { useEffect, useState } from 'react';
import { TileProviderName } from '@/types/tileProvider';

interface TileProviderNotificationProps {
  error: string | null;
  currentProvider: TileProviderName;
  failedProviders: TileProviderName[];
  onRetry?: () => void;
  onDismiss?: () => void;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export const TileProviderNotification: React.FC<TileProviderNotificationProps> = ({
  error,
  currentProvider,
  failedProviders,
  onRetry,
  onDismiss,
  position = 'top-right'
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [autoHideTimer, setAutoHideTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (error) {
      setIsVisible(true);
      
      // Auto-hide after 8 seconds for non-critical errors
      if (!error.includes('All tile providers have failed')) {
        const timer = setTimeout(() => {
          setIsVisible(false);
        }, 8000);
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
  }, [error]);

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

  const isCriticalError = error.includes('All tile providers have failed');
  const isConnectionError = error.includes('timeout') || error.includes('network') || error.includes('Failed to load');

  return (
    <div className={`fixed ${positionClasses[position]} z-[10000] max-w-sm animate-in slide-in-from-top-2 duration-300`}>
      <div className={`
        rounded-lg border backdrop-blur-sm shadow-lg
        ${isCriticalError 
          ? 'bg-red-900/90 border-red-500/50 text-red-100' 
          : 'bg-slate-800/90 border-amber-500/50 text-amber-100'
        }
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-current/20">
          <div className="flex items-center space-x-2">
            <div className={`
              w-2 h-2 rounded-full animate-pulse
              ${isCriticalError ? 'bg-red-400' : 'bg-amber-400'}
            `} />
            <h3 className="font-medium text-sm">
              {isCriticalError ? 'Map Tiles Unavailable' : 'Tile Provider Issue'}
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
            {isCriticalError 
              ? 'All map tile providers are currently unavailable. Please check your internet connection.'
              : isConnectionError
                ? `Connection issues with ${currentProvider}. Switching to backup provider...`
                : `${currentProvider} is experiencing issues. Trying alternative providers...`
            }
          </p>

          {failedProviders.length > 0 && (
            <div className="text-xs text-current/70">
              <p>Failed providers: {failedProviders.join(', ')}</p>
            </div>
          )}

          {!isCriticalError && (
            <div className="text-xs text-current/70">
              <p>Current provider: {currentProvider}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-2 p-3 border-t border-current/20">
          {isCriticalError && onRetry && (
            <button
              onClick={handleRetry}
              className="px-3 py-1 text-xs bg-current/20 hover:bg-current/30 rounded transition-colors"
            >
              Retry All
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