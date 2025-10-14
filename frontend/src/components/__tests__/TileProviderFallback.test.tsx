import { renderHook, act } from '@testing-library/react';
import { useTileProvider } from '@/hooks/useTileProvider';
import { TILE_PROVIDERS, getNextProvider, getProvidersByPriority } from '@/lib/tileProviderConfig';

// Mock console methods to avoid noise in tests
const originalConsole = console;
beforeAll(() => {
  console.warn = jest.fn();
  console.log = jest.fn();
  console.error = jest.fn();
});

afterAll(() => {
  console.warn = originalConsole.warn;
  console.log = originalConsole.log;
  console.error = originalConsole.error;
});

describe('Tile Provider Fallback System', () => {
  describe('Tile Provider Configuration', () => {
    it('should have all required providers configured', () => {
      expect(TILE_PROVIDERS['cartodb-dark']).toBeDefined();
      expect(TILE_PROVIDERS['osm']).toBeDefined();
      expect(TILE_PROVIDERS['stamen-toner']).toBeDefined();
      expect(TILE_PROVIDERS['mapbox']).toBeDefined();
    });

    it('should have proper fallback priorities', () => {
      const providers = getProvidersByPriority();
      expect(providers[0]).toBe('cartodb-dark');
      expect(providers[1]).toBe('osm');
      expect(providers.length).toBeGreaterThan(2);
    });

    it('should get next provider correctly', () => {
      const failedProviders = new Set(['cartodb-dark']);
      const nextProvider = getNextProvider('cartodb-dark', failedProviders);
      expect(nextProvider).toBe('osm');
    });

    it('should return null when all providers have failed', () => {
      const allProviders = getProvidersByPriority();
      const failedProviders = new Set(allProviders);
      const nextProvider = getNextProvider('cartodb-dark', failedProviders);
      expect(nextProvider).toBeNull();
    });
  });

  describe('useTileProvider Hook', () => {
    it('should initialize with default provider', () => {
      const { result } = renderHook(() => useTileProvider());
      
      expect(result.current.currentProvider).toBe('cartodb-dark');
      expect(result.current.failedProviders).toEqual([]);
      expect(result.current.isRetrying).toBe(false);
    });

    it('should initialize with custom provider', () => {
      const { result } = renderHook(() => 
        useTileProvider({ initialProvider: 'osm' })
      );
      
      expect(result.current.currentProvider).toBe('osm');
    });

    it('should switch provider manually', () => {
      const { result } = renderHook(() => useTileProvider());
      
      act(() => {
        result.current.switchProvider('osm');
      });
      
      expect(result.current.currentProvider).toBe('osm');
    });

    it('should track failed providers', () => {
      const { result } = renderHook(() => useTileProvider());
      
      act(() => {
        result.current.handleTileError('cartodb-dark', 'Network error');
      });
      
      expect(result.current.failedProviders).toContain('cartodb-dark');
      expect(result.current.lastError).toBe('Network error');
    });

    it('should reset failed providers', () => {
      const { result } = renderHook(() => useTileProvider());
      
      // First, mark a provider as failed
      act(() => {
        result.current.handleTileError('cartodb-dark', 'Network error');
      });
      
      expect(result.current.failedProviders).toContain('cartodb-dark');
      
      // Then reset
      act(() => {
        result.current.resetFailedProviders();
      });
      
      expect(result.current.failedProviders).toEqual([]);
      expect(result.current.lastError).toBeUndefined();
    });

    it('should provide working providers list', () => {
      const { result } = renderHook(() => useTileProvider());
      
      // Initially all providers should be working
      expect(result.current.workingProviders.length).toBe(result.current.availableProviders.length);
      
      // Mark one as failed
      act(() => {
        result.current.handleTileError('cartodb-dark', 'Network error');
      });
      
      expect(result.current.workingProviders.length).toBe(result.current.availableProviders.length - 1);
      expect(result.current.workingProviders).not.toContain('cartodb-dark');
    });

    it('should call onProviderChange callback', () => {
      const onProviderChange = jest.fn();
      const { result } = renderHook(() => 
        useTileProvider({ onProviderChange })
      );
      
      act(() => {
        result.current.switchProvider('osm');
      });
      
      expect(onProviderChange).toHaveBeenCalledWith('osm');
    });

    it('should call onError callback', () => {
      const onError = jest.fn();
      const { result } = renderHook(() => 
        useTileProvider({ onError })
      );
      
      act(() => {
        result.current.handleTileError('cartodb-dark', 'Network error');
      });
      
      expect(onError).toHaveBeenCalledWith('Network error', 'cartodb-dark');
    });

    it('should provide current provider config', () => {
      const { result } = renderHook(() => useTileProvider());
      
      const config = result.current.getCurrentProviderConfig();
      expect(config).toEqual(TILE_PROVIDERS['cartodb-dark']);
    });

    it('should check if provider has failed', () => {
      const { result } = renderHook(() => useTileProvider());
      
      expect(result.current.hasProviderFailed('cartodb-dark')).toBe(false);
      
      act(() => {
        result.current.handleTileError('cartodb-dark', 'Network error');
      });
      
      expect(result.current.hasProviderFailed('cartodb-dark')).toBe(true);
    });
  });

  describe('Provider Configuration Validation', () => {
    it('should have valid URLs for all providers', () => {
      Object.entries(TILE_PROVIDERS).forEach(([name, config]) => {
        expect(config.url).toMatch(/^https?:\/\//);
        expect(config.attribution).toBeTruthy();
        expect(config.maxZoom).toBeGreaterThan(0);
        expect(config.fallbackPriority).toBeGreaterThan(0);
      });
    });

    it('should have unique fallback priorities', () => {
      const priorities = Object.values(TILE_PROVIDERS).map(config => config.fallbackPriority);
      const uniquePriorities = new Set(priorities);
      expect(uniquePriorities.size).toBe(priorities.length);
    });

    it('should have reasonable timeout values', () => {
      Object.values(TILE_PROVIDERS).forEach(config => {
        if (config.timeout) {
          expect(config.timeout).toBeGreaterThan(1000); // At least 1 second
          expect(config.timeout).toBeLessThan(30000); // Less than 30 seconds
        }
      });
    });

    it('should have reasonable retry attempts', () => {
      Object.values(TILE_PROVIDERS).forEach(config => {
        if (config.retryAttempts) {
          expect(config.retryAttempts).toBeGreaterThan(0);
          expect(config.retryAttempts).toBeLessThan(10); // Reasonable upper limit
        }
      });
    });
  });
});