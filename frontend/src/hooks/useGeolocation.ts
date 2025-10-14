'use client';

import { useState, useEffect, useCallback } from 'react';

interface GeolocationPosition {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  altitudeAccuracy?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

interface GeolocationError {
  code: number;
  message: string;
}

interface GeolocationState {
  position: GeolocationPosition | null;
  error: GeolocationError | null;
  loading: boolean;
  supported: boolean;
  permissionState: 'granted' | 'denied' | 'prompt' | 'unknown';
}

interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  watch?: boolean;
  autoStart?: boolean;
}

export const useGeolocation = (options: UseGeolocationOptions = {}) => {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 60000,
    watch = false,
    autoStart = false
  } = options;

  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    loading: false,
    supported: typeof navigator !== 'undefined' && 'geolocation' in navigator,
    permissionState: 'unknown'
  });

  const [watchId, setWatchId] = useState<number | null>(null);

  // Check permission state
  const checkPermission = useCallback(async () => {
    if (!state.supported || typeof navigator.permissions === 'undefined') {
      return 'unknown';
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' });
      setState(prev => ({ ...prev, permissionState: permission.state }));
      return permission.state;
    } catch (error) {
      console.warn('Failed to check geolocation permission:', error);
      return 'unknown';
    }
  }, [state.supported]);

  // Get current position
  const getCurrentPosition = useCallback(() => {
    if (!state.supported) {
      setState(prev => ({
        ...prev,
        error: { code: 0, message: 'Geolocation is not supported by this browser' }
      }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    const positionOptions: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const geoPosition: GeolocationPosition = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude || undefined,
          altitudeAccuracy: position.coords.altitudeAccuracy || undefined,
          heading: position.coords.heading || undefined,
          speed: position.coords.speed || undefined,
          timestamp: position.timestamp
        };

        setState(prev => ({
          ...prev,
          position: geoPosition,
          loading: false,
          error: null
        }));
      },
      (error) => {
        const geoError: GeolocationError = {
          code: error.code,
          message: getErrorMessage(error.code)
        };

        setState(prev => ({
          ...prev,
          error: geoError,
          loading: false
        }));
      },
      positionOptions
    );
  }, [state.supported, enableHighAccuracy, timeout, maximumAge]);

  // Start watching position
  const startWatching = useCallback(() => {
    if (!state.supported || watchId !== null) {
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    const positionOptions: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge
    };

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const geoPosition: GeolocationPosition = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude || undefined,
          altitudeAccuracy: position.coords.altitudeAccuracy || undefined,
          heading: position.coords.heading || undefined,
          speed: position.coords.speed || undefined,
          timestamp: position.timestamp
        };

        setState(prev => ({
          ...prev,
          position: geoPosition,
          loading: false,
          error: null
        }));
      },
      (error) => {
        const geoError: GeolocationError = {
          code: error.code,
          message: getErrorMessage(error.code)
        };

        setState(prev => ({
          ...prev,
          error: geoError,
          loading: false
        }));
      },
      positionOptions
    );

    setWatchId(id);
  }, [state.supported, watchId, enableHighAccuracy, timeout, maximumAge]);

  // Stop watching position
  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [watchId]);

  // Clear position and error
  const clearPosition = useCallback(() => {
    setState(prev => ({
      ...prev,
      position: null,
      error: null,
      loading: false
    }));
  }, []);

  // Get error message based on error code
  const getErrorMessage = (code: number): string => {
    switch (code) {
      case 1:
        return 'Location access denied by user';
      case 2:
        return 'Location information unavailable';
      case 3:
        return 'Location request timed out';
      default:
        return 'An unknown error occurred while retrieving location';
    }
  };

  // Auto-start if enabled
  useEffect(() => {
    if (autoStart && state.supported) {
      if (watch) {
        startWatching();
      } else {
        getCurrentPosition();
      }
    }

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [autoStart, watch, state.supported]);

  // Check permission on mount
  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    ...state,
    getCurrentPosition,
    startWatching,
    stopWatching,
    clearPosition,
    checkPermission,
    isWatching: watchId !== null
  };
};

export default useGeolocation;