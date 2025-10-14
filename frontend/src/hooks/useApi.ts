'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRetry } from './useRetry';

interface UseApiOptions {
  immediate?: boolean;
  retryOptions?: {
    maxAttempts?: number;
    delay?: number;
    backoff?: boolean;
  };
}

interface UseApiReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  reset: () => void;
}

export function useApi<T>(
  url: string,
  options: UseApiOptions = {}
): UseApiReturn<T> {
  const { immediate = true, retryOptions } = options;
  
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async (): Promise<T> => {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || 'API request failed');
    }
    
    return result.data;
  }, [url]);

  const { execute, isLoading, error: retryError, reset: resetRetry } = useRetry(
    fetchData,
    retryOptions
  );

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await execute();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [execute]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
    resetRetry();
  }, [resetRetry]);

  useEffect(() => {
    if (immediate) {
      refetch();
    }
  }, [immediate, refetch]);

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  useEffect(() => {
    if (retryError) {
      setError(retryError);
    }
  }, [retryError]);

  return { data, loading, error, refetch, reset };
}

export default useApi;