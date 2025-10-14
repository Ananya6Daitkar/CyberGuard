import { TileProviderConfig, TileProviderName } from '@/types/tileProvider';

// Tile provider configurations with fallback priorities
// Optimized for cybersecurity dashboard with dark theme preference
export const TILE_PROVIDERS: Record<TileProviderName, TileProviderConfig> = {
  'cartodb-dark': {
    name: 'CartoDB Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 18,
    subdomains: 'abcd',
    fallbackPriority: 1,
    retryAttempts: 3,
    timeout: 10000 // Increased timeout for better reliability
  },
  'cartodb-dark-matter': {
    name: 'CartoDB Dark Matter',
    url: 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 18,
    subdomains: 'abcd',
    fallbackPriority: 2,
    retryAttempts: 3,
    timeout: 10000 // High priority dark theme alternative
  },
  'stamen-toner': {
    name: 'Stamen Toner Dark',
    url: 'https://stamen-tiles-{s}.a.ssl.fastly.net/toner/{z}/{x}/{y}{r}.png',
    attribution: 'Map tiles by <a href="http://stamen.com">Stamen Design</a>, <a href="http://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
    subdomains: 'abcd',
    fallbackPriority: 3, // Good dark theme option
    retryAttempts: 3,
    timeout: 8000
  },
  'mapbox': {
    name: 'Mapbox Dark',
    url: 'https://api.mapbox.com/styles/v1/mapbox/dark-v10/tiles/{z}/{x}/{y}?access_token={accessToken}',
    attribution: '&copy; <a href="https://www.mapbox.com/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
    fallbackPriority: 4,
    retryAttempts: 2,
    timeout: 8000 // Premium dark theme option (requires token)
  },
  'osm': {
    name: 'OpenStreetMap',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
    subdomains: 'abc',
    fallbackPriority: 5, // Last resort as it doesn't match dark theme
    retryAttempts: 2,
    timeout: 6000
  }
};

// Get providers sorted by fallback priority
export const getProvidersByPriority = (): TileProviderName[] => {
  return Object.keys(TILE_PROVIDERS)
    .sort((a, b) => TILE_PROVIDERS[a as TileProviderName].fallbackPriority - TILE_PROVIDERS[b as TileProviderName].fallbackPriority) as TileProviderName[];
};

// Get next available provider with intelligent fallback
export const getNextProvider = (currentProvider: TileProviderName, failedProviders: Set<TileProviderName>): TileProviderName | null => {
  const providers = getProvidersByPriority();
  const currentIndex = providers.indexOf(currentProvider);
  
  // First, try providers with higher priority (lower number)
  for (let i = 0; i < currentIndex; i++) {
    const provider = providers[i];
    if (!failedProviders.has(provider)) {
      return provider;
    }
  }
  
  // Then try providers with lower priority (higher number)
  for (let i = currentIndex + 1; i < providers.length; i++) {
    const provider = providers[i];
    if (!failedProviders.has(provider)) {
      return provider;
    }
  }
  
  return null;
};

// Get best available provider based on user preferences and failure history
export const getBestAvailableProvider = (
  failedProviders: Set<TileProviderName>, 
  userPreference?: TileProviderName
): TileProviderName => {
  // If user has a preference and it hasn't failed, use it
  if (userPreference && !failedProviders.has(userPreference)) {
    return userPreference;
  }
  
  // Otherwise, get the highest priority provider that hasn't failed
  const providers = getProvidersByPriority();
  for (const provider of providers) {
    if (!failedProviders.has(provider)) {
      return provider;
    }
  }
  
  // If all have failed, return the highest priority one (will trigger retry)
  return providers[0];
};

// Check if provider requires access token
export const requiresAccessToken = (provider: TileProviderName): boolean => {
  return provider === 'mapbox';
};

// Get provider config with access token if needed
export const getProviderUrl = (provider: TileProviderName, accessToken?: string): string => {
  const config = TILE_PROVIDERS[provider];
  if (requiresAccessToken(provider) && accessToken) {
    return config.url.replace('{accessToken}', accessToken);
  }
  return config.url;
};

// User preference persistence
const TILE_PROVIDER_PREFERENCE_KEY = 'fraudMap_tileProvider_preference';
const TILE_PROVIDER_FAILURES_KEY = 'fraudMap_tileProvider_failures';

export const saveUserTileProviderPreference = (provider: TileProviderName): void => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(TILE_PROVIDER_PREFERENCE_KEY, provider);
    } catch (error) {
      console.warn('Failed to save tile provider preference:', error);
    }
  }
};

export const getUserTileProviderPreference = (): TileProviderName | null => {
  if (typeof window !== 'undefined') {
    try {
      const preference = localStorage.getItem(TILE_PROVIDER_PREFERENCE_KEY);
      return preference as TileProviderName || null;
    } catch (error) {
      console.warn('Failed to load tile provider preference:', error);
    }
  }
  return null;
};

export const saveProviderFailureHistory = (failures: Record<TileProviderName, number>): void => {
  if (typeof window !== 'undefined') {
    try {
      const failureData = {
        failures,
        timestamp: Date.now()
      };
      localStorage.setItem(TILE_PROVIDER_FAILURES_KEY, JSON.stringify(failureData));
    } catch (error) {
      console.warn('Failed to save provider failure history:', error);
    }
  }
};

export const getProviderFailureHistory = (): Record<TileProviderName, number> => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(TILE_PROVIDER_FAILURES_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        // Clear failure history if it's older than 24 hours
        if (Date.now() - data.timestamp > 24 * 60 * 60 * 1000) {
          localStorage.removeItem(TILE_PROVIDER_FAILURES_KEY);
          return {} as Record<TileProviderName, number>;
        }
        return data.failures || {};
      }
    } catch (error) {
      console.warn('Failed to load provider failure history:', error);
    }
  }
  return {} as Record<TileProviderName, number>;
};

export const clearProviderFailureHistory = (): void => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(TILE_PROVIDER_FAILURES_KEY);
    } catch (error) {
      console.warn('Failed to clear provider failure history:', error);
    }
  }
};