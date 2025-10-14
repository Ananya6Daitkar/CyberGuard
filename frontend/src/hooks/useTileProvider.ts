import { useState, useEffect, useCallback, useRef } from 'react';
import { TileProviderName, TileProviderState, TileLoadEvent } from '@/types/tileProvider';
import { 
  TILE_PROVIDERS, 
  getNextProvider, 
  getProvidersByPriority,
  getBestAvailableProvider,
  saveUserTileProviderPreference,
  getUserTileProviderPreference,
  saveProviderFailureHistory,
  getProviderFailureHistory,
  clearProviderFailureHistory
} from '@/lib/tileProviderConfig';

interface UseTileProviderOptions {
  initialProvider?: TileProviderName;
  autoFallback?: boolean;
  maxRetries?: number;
  retryDelay?: number;
  persistPreference?: boolean;
  onProviderChange?: (provider: TileProviderName) => void;
  onError?: (error: string, provider: TileProviderName) => void;
  onAllProvidersFailed?: () => void;
}

export const useTileProvider = (options: UseTileProviderOptions = {}) => {
  const {
    initialProvider = 'cartodb-dark',
    autoFallback = true,
    maxRetries = 3,
    retryDelay = 2000,
    persistPreference = true,
    onProviderChange,
    onError,
    onAllProvidersFailed
  } = options;

  // Initialize state with user preference if available
  const [state, setState] = useState<TileProviderState>(() => {
    const userPreference = persistPreference ? getUserTileProviderPreference() : null;
    const failureHistory = persistPreference ? getProviderFailureHistory() : {};
    const failedProviders = new Set<TileProviderName>();
    
    // Mark providers as failed if they have too many recent failures
    Object.entries(failureHistory).forEach(([provider, count]) => {
      if ((count as number) >= maxRetries) {
        failedProviders.add(provider as TileProviderName);
      }
    });

    const bestProvider = getBestAvailableProvider(failedProviders, userPreference || initialProvider);

    return {
      currentProvider: bestProvider,
      failedProviders,
      isRetrying: false,
      lastError: undefined
    };
  });

  const retryTimeoutRef = useRef<NodeJS.Timeout>();
  const retryCountRef = useRef<Record<TileProviderName, number>>({} as Record<TileProviderName, number>);
  const loadEventListenersRef = useRef<Map<string, (event: Event) => void>>(new Map());
  const failureHistoryRef = useRef<Record<TileProviderName, number>>(getProviderFailureHistory());

  // Initialize retry counts and load failure history
  useEffect(() => {
    const providers = getProvidersByPriority();
    const failureHistory = getProviderFailureHistory();
    
    providers.forEach(provider => {
      retryCountRef.current[provider] = failureHistory[provider] || 0;
    });
    
    failureHistoryRef.current = failureHistory;
  }, []);

  // Handle tile load error
  const handleTileError = useCallback((provider: TileProviderName, error: string) => {
    console.warn(`Tile provider ${provider} failed:`, error);
    
    let newFailedProviders: Set<TileProviderName>;
    
    setState(prevState => {
      newFailedProviders = new Set(prevState.failedProviders);
      newFailedProviders.add(provider);
      
      return {
        ...prevState,
        failedProviders: newFailedProviders,
        lastError: error
      };
    });

    // Increment retry count
    const newRetryCount = (retryCountRef.current[provider] || 0) + 1;
    retryCountRef.current[provider] = newRetryCount;
    
    // Update failure history
    failureHistoryRef.current[provider] = newRetryCount;
    
    // Save failure history if persistence is enabled
    if (persistPreference) {
      saveProviderFailureHistory(failureHistoryRef.current);
    }

    // Call error callback
    onError?.(error, provider);

    // Attempt fallback if enabled
    if (autoFallback && newFailedProviders!) {
      attemptFallback(provider, newFailedProviders!);
    }
  }, [autoFallback, onError, persistPreference]);

  // Attempt to fallback to next available provider
  const attemptFallback = useCallback((failedProvider: TileProviderName, failedProviders: Set<TileProviderName>) => {
    const nextProvider = getNextProvider(failedProvider, failedProviders);
    
    if (nextProvider) {
      console.log(`Falling back from ${failedProvider} to ${nextProvider}`);
      
      setState(prevState => ({
        ...prevState,
        currentProvider: nextProvider,
        isRetrying: true
      }));

      // Delay the switch to allow for smooth transition
      retryTimeoutRef.current = setTimeout(() => {
        setState(prevState => ({
          ...prevState,
          isRetrying: false
        }));
        
        onProviderChange?.(nextProvider);
      }, retryDelay);
    } else {
      console.error('All tile providers have failed');
      const errorMessage = 'All tile providers have failed';
      setState(prevState => ({
        ...prevState,
        isRetrying: false,
        lastError: errorMessage
      }));
      
      // Notify parent component that all providers have failed
      onAllProvidersFailed?.();
      onError?.(errorMessage, failedProvider);
    }
  }, [retryDelay, onProviderChange, onAllProvidersFailed, onError]);

  // Manually switch to a specific provider
  const switchProvider = useCallback((provider: TileProviderName) => {
    if (provider === state.currentProvider) return;

    console.log(`Manually switching to provider: ${provider}`);
    
    setState(prevState => ({
      ...prevState,
      currentProvider: provider,
      isRetrying: false,
      lastError: undefined // Clear error when manually switching
    }));

    // Reset retry count for the new provider
    retryCountRef.current[provider] = 0;
    
    // Save user preference if persistence is enabled
    if (persistPreference) {
      saveUserTileProviderPreference(provider);
    }
    
    onProviderChange?.(provider);
  }, [state.currentProvider, onProviderChange, persistPreference]);

  // Reset failed providers (useful for retry all)
  const resetFailedProviders = useCallback(() => {
    setState(prevState => ({
      ...prevState,
      failedProviders: new Set(),
      lastError: undefined
    }));

    // Reset retry counts
    Object.keys(retryCountRef.current).forEach(provider => {
      retryCountRef.current[provider as TileProviderName] = 0;
    });
    
    // Clear failure history if persistence is enabled
    if (persistPreference) {
      clearProviderFailureHistory();
      failureHistoryRef.current = {} as Record<TileProviderName, number>;
    }
  }, [persistPreference]);

  // Get current provider config
  const getCurrentProviderConfig = useCallback(() => {
    return TILE_PROVIDERS[state.currentProvider];
  }, [state.currentProvider]);

  // Check if provider has failed
  const hasProviderFailed = useCallback((provider: TileProviderName) => {
    return state.failedProviders.has(provider);
  }, [state.failedProviders]);

  // Get retry count for provider
  const getRetryCount = useCallback((provider: TileProviderName) => {
    return retryCountRef.current[provider] || 0;
  }, []);

  // Check if should retry provider
  const shouldRetryProvider = useCallback((provider: TileProviderName) => {
    const config = TILE_PROVIDERS[provider];
    const retryCount = retryCountRef.current[provider] || 0;
    return retryCount < (config.retryAttempts || maxRetries);
  }, [maxRetries]);

  // Create tile load event handler
  const createTileLoadHandler = useCallback((provider: TileProviderName) => {
    return (event: Event) => {
      const target = event.target as HTMLImageElement;
      const isError = event.type === 'error';
      
      if (isError) {
        const error = `Failed to load tile: ${target.src}`;
        
        // Only handle error if this is the current provider and we should retry
        if (provider === state.currentProvider && shouldRetryProvider(provider)) {
          handleTileError(provider, error);
        }
      } else {
        // Tile loaded successfully - remove from failed providers if it was there
        setState(prevState => {
          if (prevState.failedProviders.has(provider)) {
            const newFailedProviders = new Set(prevState.failedProviders);
            newFailedProviders.delete(provider);
            return {
              ...prevState,
              failedProviders: newFailedProviders,
              lastError: undefined
            };
          }
          return prevState;
        });
        
        // Reset retry count on success
        retryCountRef.current[provider] = 0;
      }
    };
  }, [state.currentProvider, shouldRetryProvider, handleTileError]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      
      // Clean up event listeners
      loadEventListenersRef.current.clear();
    };
  }, []);

  return {
    // State
    currentProvider: state.currentProvider,
    failedProviders: Array.from(state.failedProviders),
    isRetrying: state.isRetrying,
    lastError: state.lastError,
    
    // Actions
    switchProvider,
    resetFailedProviders,
    handleTileError,
    
    // Utilities
    getCurrentProviderConfig,
    hasProviderFailed,
    getRetryCount,
    shouldRetryProvider,
    createTileLoadHandler,
    
    // Available providers
    availableProviders: getProvidersByPriority(),
    workingProviders: getProvidersByPriority().filter(p => !state.failedProviders.has(p))
  };
};