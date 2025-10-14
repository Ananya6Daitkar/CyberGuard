'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { BankLocation, PoliceStation, ATMLocation } from '@/types/poi';
import { useRetry } from './useRetry';

// API response interfaces
interface APIResponse<T> {
  success: boolean;
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  summary?: any;
  filters?: any;
  lastUpdated: string;
  cached?: boolean;
  message?: string;
  error?: string;
}

// Query parameters for POI data fetching
interface POIQueryParams {
  page?: number;
  limit?: number;
  city?: string;
  state?: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

interface BankQueryParams extends POIQueryParams {
  bankType?: 'public' | 'private' | 'cooperative';
  search?: string;
}

interface PoliceQueryParams extends POIQueryParams {
  stationType?: 'main' | 'sub' | 'outpost';
  jurisdiction?: string;
  search?: string;
  emergencyOnly?: boolean;
  lat?: number;
  lng?: number;
  radius?: number;
}

interface ATMQueryParams extends POIQueryParams {
  bankName?: string;
  atmType?: 'onsite' | 'offsite' | 'white_label';
  operationalStatus?: 'active' | 'inactive' | 'maintenance';
  accessibleOnly?: boolean;
  service?: string;
  lat?: number;
  lng?: number;
  radius?: number;
}

// Hook options
interface UsePOIDataOptions {
  immediate?: boolean;
  refreshInterval?: number; // Auto-refresh interval in milliseconds
  retryOptions?: {
    maxAttempts?: number;
    delay?: number;
    backoff?: boolean;
  };
  cacheTimeout?: number; // Cache timeout in milliseconds
}

// Hook return type
interface UsePOIDataReturn<T> {
  data: T[];
  loading: boolean;
  error: Error | null;
  pagination?: APIResponse<T>['pagination'];
  summary?: APIResponse<T>['summary'];
  lastUpdated?: string;
  cached?: boolean;
  refetch: (params?: any) => Promise<void>;
  reset: () => void;
  hasMore: boolean;
  loadMore: () => Promise<void>;
}

// Cache management
interface CacheEntry<T> {
  data: APIResponse<T>;
  timestamp: number;
  key: string;
}

const cache = new Map<string, CacheEntry<any>>();
const DEFAULT_CACHE_TIMEOUT = 5 * 60 * 1000; // 5 minutes
const DEFAULT_REFRESH_INTERVAL = 30 * 60 * 1000; // 30 minutes

// Utility function to create cache key
const createCacheKey = (endpoint: string, params: any): string => {
  return `${endpoint}_${JSON.stringify(params)}`;
};

// Utility function to check if cache is valid
const isCacheValid = (entry: CacheEntry<any>, timeout: number): boolean => {
  return Date.now() - entry.timestamp < timeout;
};

// Generic POI data fetching function
async function fetchPOIData<T>(
  endpoint: string,
  params: any = {},
  cacheTimeout: number = DEFAULT_CACHE_TIMEOUT
): Promise<APIResponse<T>> {
  const cacheKey = createCacheKey(endpoint, params);
  const cachedEntry = cache.get(cacheKey);

  // Return cached data if valid
  if (cachedEntry && isCacheValid(cachedEntry, cacheTimeout)) {
    return { ...cachedEntry.data, cached: true };
  }

  // Build query string
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (typeof value === 'object') {
        queryParams.append(key, JSON.stringify(value));
      } else {
        queryParams.append(key, String(value));
      }
    }
  });

  const url = `/api/poi/${endpoint}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: APIResponse<T> = await response.json();

    if (!result.success) {
      throw new Error(result.message || `Failed to fetch ${endpoint} data`);
    }

    // Cache the result
    cache.set(cacheKey, {
      data: result,
      timestamp: Date.now(),
      key: cacheKey,
    });

    return result;
  } catch (error) {
    console.error(`Error fetching ${endpoint} data:`, error);
    
    // Return cached data if available, even if expired
    if (cachedEntry) {
      console.warn(`Using expired cache for ${endpoint} due to fetch error`);
      return { ...cachedEntry.data, cached: true };
    }
    
    throw error;
  }
}

// Banks data hook
export function useBanksData(
  params: BankQueryParams = {},
  options: UsePOIDataOptions = {}
): UsePOIDataReturn<BankLocation> {
  const {
    immediate = true,
    refreshInterval,
    retryOptions,
    cacheTimeout = DEFAULT_CACHE_TIMEOUT,
  } = options;

  const [data, setData] = useState<BankLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState<APIResponse<BankLocation>['pagination']>();
  const [summary, setSummary] = useState<APIResponse<BankLocation>['summary']>();
  const [lastUpdated, setLastUpdated] = useState<string>();
  const [cached, setCached] = useState<boolean>(false);
  const [currentParams, setCurrentParams] = useState(params);

  const refreshIntervalRef = useRef<NodeJS.Timeout>();

  const fetchData = useCallback(async (): Promise<BankLocation[]> => {
    const result = await fetchPOIData<BankLocation>('banks', currentParams, cacheTimeout);
    setPagination(result.pagination);
    setSummary(result.summary);
    setLastUpdated(result.lastUpdated);
    setCached(result.cached || false);
    return result.data;
  }, [currentParams, cacheTimeout]);

  const { execute, isLoading, error: retryError, reset: resetRetry } = useRetry(
    fetchData,
    retryOptions
  );

  const refetch = useCallback(async (newParams?: BankQueryParams) => {
    try {
      setLoading(true);
      setError(null);
      
      if (newParams) {
        setCurrentParams(newParams);
      }
      
      const result = await execute();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [execute]);

  const loadMore = useCallback(async () => {
    if (!pagination?.hasNext) return;
    
    const nextPageParams = {
      ...currentParams,
      page: (pagination.page || 1) + 1,
    };
    
    try {
      setLoading(true);
      const result = await fetchPOIData<BankLocation>('banks', nextPageParams, cacheTimeout);
      setData(prev => [...prev, ...result.data]);
      setPagination(result.pagination);
      setSummary(result.summary);
      setLastUpdated(result.lastUpdated);
      setCached(result.cached || false);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [currentParams, pagination, cacheTimeout]);

  const reset = useCallback(() => {
    setData([]);
    setError(null);
    setLoading(false);
    setPagination(undefined);
    setSummary(undefined);
    setLastUpdated(undefined);
    setCached(false);
    resetRetry();
    
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }
  }, [resetRetry]);

  // Initial fetch
  useEffect(() => {
    if (immediate) {
      refetch();
    }
  }, [immediate, refetch]);

  // Auto-refresh setup
  useEffect(() => {
    if (refreshInterval && refreshInterval > 0) {
      refreshIntervalRef.current = setInterval(() => {
        refetch();
      }, refreshInterval);
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [refreshInterval, refetch]);

  // Update loading state
  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  // Update error state
  useEffect(() => {
    if (retryError) {
      setError(retryError);
    }
  }, [retryError]);

  return {
    data,
    loading,
    error,
    pagination,
    summary,
    lastUpdated,
    cached,
    refetch,
    reset,
    hasMore: pagination?.hasNext || false,
    loadMore,
  };
}

// Police stations data hook
export function usePoliceStationsData(
  params: PoliceQueryParams = {},
  options: UsePOIDataOptions = {}
): UsePOIDataReturn<PoliceStation> {
  const {
    immediate = true,
    refreshInterval,
    retryOptions,
    cacheTimeout = DEFAULT_CACHE_TIMEOUT,
  } = options;

  const [data, setData] = useState<PoliceStation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState<APIResponse<PoliceStation>['pagination']>();
  const [summary, setSummary] = useState<APIResponse<PoliceStation>['summary']>();
  const [lastUpdated, setLastUpdated] = useState<string>();
  const [cached, setCached] = useState<boolean>(false);
  const [currentParams, setCurrentParams] = useState(params);

  const refreshIntervalRef = useRef<NodeJS.Timeout>();

  const fetchData = useCallback(async (): Promise<PoliceStation[]> => {
    const result = await fetchPOIData<PoliceStation>('police', currentParams, cacheTimeout);
    setPagination(result.pagination);
    setSummary(result.summary);
    setLastUpdated(result.lastUpdated);
    setCached(result.cached || false);
    return result.data;
  }, [currentParams, cacheTimeout]);

  const { execute, isLoading, error: retryError, reset: resetRetry } = useRetry(
    fetchData,
    retryOptions
  );

  const refetch = useCallback(async (newParams?: PoliceQueryParams) => {
    try {
      setLoading(true);
      setError(null);
      
      if (newParams) {
        setCurrentParams(newParams);
      }
      
      const result = await execute();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [execute]);

  const loadMore = useCallback(async () => {
    if (!pagination?.hasNext) return;
    
    const nextPageParams = {
      ...currentParams,
      page: (pagination.page || 1) + 1,
    };
    
    try {
      setLoading(true);
      const result = await fetchPOIData<PoliceStation>('police', nextPageParams, cacheTimeout);
      setData(prev => [...prev, ...result.data]);
      setPagination(result.pagination);
      setSummary(result.summary);
      setLastUpdated(result.lastUpdated);
      setCached(result.cached || false);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [currentParams, pagination, cacheTimeout]);

  const reset = useCallback(() => {
    setData([]);
    setError(null);
    setLoading(false);
    setPagination(undefined);
    setSummary(undefined);
    setLastUpdated(undefined);
    setCached(false);
    resetRetry();
    
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }
  }, [resetRetry]);

  // Initial fetch
  useEffect(() => {
    if (immediate) {
      refetch();
    }
  }, [immediate, refetch]);

  // Auto-refresh setup
  useEffect(() => {
    if (refreshInterval && refreshInterval > 0) {
      refreshIntervalRef.current = setInterval(() => {
        refetch();
      }, refreshInterval);
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [refreshInterval, refetch]);

  // Update loading state
  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  // Update error state
  useEffect(() => {
    if (retryError) {
      setError(retryError);
    }
  }, [retryError]);

  return {
    data,
    loading,
    error,
    pagination,
    summary,
    lastUpdated,
    cached,
    refetch,
    reset,
    hasMore: pagination?.hasNext || false,
    loadMore,
  };
}

// ATMs data hook
export function useATMsData(
  params: ATMQueryParams = {},
  options: UsePOIDataOptions = {}
): UsePOIDataReturn<ATMLocation> {
  const {
    immediate = true,
    refreshInterval = DEFAULT_REFRESH_INTERVAL / 3, // ATMs refresh more frequently due to status changes
    retryOptions,
    cacheTimeout = DEFAULT_CACHE_TIMEOUT / 2, // Shorter cache for ATMs due to operational status updates
  } = options;

  const [data, setData] = useState<ATMLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState<APIResponse<ATMLocation>['pagination']>();
  const [summary, setSummary] = useState<APIResponse<ATMLocation>['summary']>();
  const [lastUpdated, setLastUpdated] = useState<string>();
  const [cached, setCached] = useState<boolean>(false);
  const [currentParams, setCurrentParams] = useState(params);

  const refreshIntervalRef = useRef<NodeJS.Timeout>();

  const fetchData = useCallback(async (): Promise<ATMLocation[]> => {
    const result = await fetchPOIData<ATMLocation>('atms', currentParams, cacheTimeout);
    setPagination(result.pagination);
    setSummary(result.summary);
    setLastUpdated(result.lastUpdated);
    setCached(result.cached || false);
    return result.data;
  }, [currentParams, cacheTimeout]);

  const { execute, isLoading, error: retryError, reset: resetRetry } = useRetry(
    fetchData,
    retryOptions
  );

  const refetch = useCallback(async (newParams?: ATMQueryParams) => {
    try {
      setLoading(true);
      setError(null);
      
      if (newParams) {
        setCurrentParams(newParams);
      }
      
      const result = await execute();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [execute]);

  const loadMore = useCallback(async () => {
    if (!pagination?.hasNext) return;
    
    const nextPageParams = {
      ...currentParams,
      page: (pagination.page || 1) + 1,
    };
    
    try {
      setLoading(true);
      const result = await fetchPOIData<ATMLocation>('atms', nextPageParams, cacheTimeout);
      setData(prev => [...prev, ...result.data]);
      setPagination(result.pagination);
      setSummary(result.summary);
      setLastUpdated(result.lastUpdated);
      setCached(result.cached || false);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [currentParams, pagination, cacheTimeout]);

  const reset = useCallback(() => {
    setData([]);
    setError(null);
    setLoading(false);
    setPagination(undefined);
    setSummary(undefined);
    setLastUpdated(undefined);
    setCached(false);
    resetRetry();
    
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }
  }, [resetRetry]);

  // Initial fetch
  useEffect(() => {
    if (immediate) {
      refetch();
    }
  }, [immediate, refetch]);

  // Auto-refresh setup
  useEffect(() => {
    if (refreshInterval && refreshInterval > 0) {
      refreshIntervalRef.current = setInterval(() => {
        refetch();
      }, refreshInterval);
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [refreshInterval, refetch]);

  // Update loading state
  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  // Update error state
  useEffect(() => {
    if (retryError) {
      setError(retryError);
    }
  }, [retryError]);

  return {
    data,
    loading,
    error,
    pagination,
    summary,
    lastUpdated,
    cached,
    refetch,
    reset,
    hasMore: pagination?.hasNext || false,
    loadMore,
  };
}

// Combined POI data hook for fetching all POI types
export function usePOIData(
  banksParams: BankQueryParams = {},
  policeParams: PoliceQueryParams = {},
  atmsParams: ATMQueryParams = {},
  options: UsePOIDataOptions = {}
) {
  const banks = useBanksData(banksParams, options);
  const policeStations = usePoliceStationsData(policeParams, options);
  const atms = useATMsData(atmsParams, options);

  const loading = banks.loading || policeStations.loading || atms.loading;
  const error = banks.error || policeStations.error || atms.error;

  const refetchAll = useCallback(async () => {
    await Promise.all([
      banks.refetch(),
      policeStations.refetch(),
      atms.refetch(),
    ]);
  }, [banks.refetch, policeStations.refetch, atms.refetch]);

  const resetAll = useCallback(() => {
    banks.reset();
    policeStations.reset();
    atms.reset();
  }, [banks.reset, policeStations.reset, atms.reset]);

  return {
    banks,
    policeStations,
    atms,
    loading,
    error,
    refetchAll,
    resetAll,
  };
}

// Utility function to clear all POI cache
export const clearPOICache = (): void => {
  cache.clear();
};

// Utility function to get cache statistics
export const getPOICacheStats = () => {
  const entries = Array.from(cache.entries());
  return {
    totalEntries: entries.length,
    cacheSize: entries.reduce((size, [key, entry]) => size + JSON.stringify(entry).length, 0),
    oldestEntry: entries.reduce((oldest, [key, entry]) => 
      !oldest || entry.timestamp < oldest.timestamp ? entry : oldest, null as CacheEntry<any> | null
    ),
    newestEntry: entries.reduce((newest, [key, entry]) => 
      !newest || entry.timestamp > newest.timestamp ? entry : newest, null as CacheEntry<any> | null
    ),
  };
};

export default usePOIData;