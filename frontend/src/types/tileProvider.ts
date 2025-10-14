// Tile Provider Configuration Types
export interface TileProviderConfig {
  name: string;
  url: string;
  attribution: string;
  maxZoom: number;
  subdomains?: string;
  fallbackPriority: number;
  retryAttempts?: number;
  timeout?: number;
}

export type TileProviderName = 'cartodb-dark' | 'cartodb-dark-matter' | 'osm' | 'mapbox' | 'stamen-toner';

export interface TileProviderState {
  currentProvider: TileProviderName;
  failedProviders: Set<TileProviderName>;
  isRetrying: boolean;
  lastError?: string;
}

export interface TileLoadEvent {
  provider: TileProviderName;
  success: boolean;
  error?: string;
  timestamp: number;
}