# Tile Provider Fallback System

This document describes the enhanced tile provider fallback system implemented for the FraudMap component.

## Overview

The tile provider fallback system ensures reliable map rendering by automatically switching between different tile providers when failures occur. This addresses the requirement to fix map rendering issues and provide robust tile loading.

## Features

### 1. Multiple Tile Providers
- **CartoDB Dark** (Primary): Dark theme tiles optimized for cybersecurity dashboards
- **OpenStreetMap** (Fallback 1): Standard OSM tiles
- **Stamen Toner** (Fallback 2): High-contrast black and white tiles
- **Mapbox Dark** (Fallback 3): Mapbox dark theme (requires access token)

### 2. Automatic Fallback
- Detects tile loading failures automatically
- Switches to the next available provider based on priority
- Maintains visual continuity during provider switches
- Shows loading indicators during transitions

### 3. Error Handling
- Comprehensive error detection for tile loading issues
- Timeout handling for slow-loading tiles
- Retry mechanisms with configurable attempts
- User notifications for critical failures

### 4. Manual Control
- Optional tile provider control panel
- Manual provider switching
- Failed provider reset functionality
- Real-time status indicators

## Implementation

### Core Components

#### 1. TileProviderConfig Interface
```typescript
interface TileProviderConfig {
  name: string;
  url: string;
  attribution: string;
  maxZoom: number;
  subdomains?: string;
  fallbackPriority: number;
  retryAttempts?: number;
  timeout?: number;
}
```

#### 2. useTileProvider Hook
Manages tile provider state and fallback logic:
- Tracks current provider and failed providers
- Handles automatic fallback switching
- Provides manual control functions
- Manages retry counts and timeouts

#### 3. EnhancedTileLayer Component
React-Leaflet compatible tile layer with enhanced error handling:
- Integrates with useTileProvider hook
- Handles tile loading events
- Shows loading and error indicators
- Manages Leaflet tile layer lifecycle

#### 4. TileProviderControl Component
Optional UI control panel for manual provider management:
- Visual status indicators for each provider
- Manual provider switching
- Failed provider reset functionality
- Responsive design for mobile and desktop

### Usage

#### Basic Usage
```typescript
import { FraudMapComponent } from '@/components/FraudMap';

<FraudMapComponent
  tileProvider="cartodb-dark"
  enableTileFallback={true}
  showTileProviderControl={false}
/>
```

#### Advanced Usage with Control Panel
```typescript
<FraudMapComponent
  tileProvider="osm"
  enableTileFallback={true}
  showTileProviderControl={true}
  mapboxAccessToken="your-mapbox-token"
  onTileProviderChange={(provider) => console.log('Provider changed:', provider)}
  onTileError={(error, provider) => console.error('Tile error:', error, provider)}
/>
```

#### Custom Hook Usage
```typescript
import { useTileProvider } from '@/hooks/useTileProvider';

const {
  currentProvider,
  failedProviders,
  isRetrying,
  switchProvider,
  resetFailedProviders
} = useTileProvider({
  initialProvider: 'cartodb-dark',
  autoFallback: true,
  onProviderChange: (provider) => console.log('Switched to:', provider),
  onError: (error, provider) => console.error('Error:', error)
});
```

## Configuration

### Provider Configuration
Providers are configured in `src/lib/tileProviderConfig.ts`:

```typescript
export const TILE_PROVIDERS: Record<TileProviderName, TileProviderConfig> = {
  'cartodb-dark': {
    name: 'CartoDB Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '...',
    maxZoom: 19,
    subdomains: 'abcd',
    fallbackPriority: 1,
    retryAttempts: 3,
    timeout: 10000
  },
  // ... other providers
};
```

### Fallback Priority
Providers are tried in order of their `fallbackPriority` value:
1. CartoDB Dark (priority 1)
2. OpenStreetMap (priority 2)
3. Stamen Toner (priority 3)
4. Mapbox Dark (priority 4)

### Retry Logic
- Each provider has configurable retry attempts
- Failed providers are tracked and skipped
- Retry counts reset on successful loads
- All providers can be reset manually

## Error Scenarios

### 1. Network Connectivity Issues
- System detects tile loading timeouts
- Automatically switches to next available provider
- Shows loading indicators during transitions
- Provides user feedback for complete failures

### 2. Provider Service Outages
- Marks specific providers as failed
- Skips failed providers in future attempts
- Allows manual reset of failed providers
- Maintains service with working providers

### 3. Invalid Tile URLs
- Detects 404 and other HTTP errors
- Handles malformed tile requests
- Provides fallback to working providers
- Logs errors for debugging

## Testing

### Unit Tests
Comprehensive test suite covers:
- Provider configuration validation
- Hook state management
- Fallback logic
- Error handling
- Manual controls

### Integration Testing
- Map rendering with different providers
- Fallback behavior under network issues
- UI control interactions
- Mobile responsiveness

### Manual Testing
Use the `EnhancedMapExample` component to test:
1. Provider switching
2. Fallback behavior
3. Error recovery
4. Control panel functionality

## Performance Considerations

### Optimization Features
- Tile caching to reduce redundant requests
- Lazy loading of non-visible tiles
- Efficient provider switching without full re-render
- Memory management for failed tile cleanup

### Best Practices
- Use CartoDB Dark as primary for consistent theming
- Enable fallback for production environments
- Configure reasonable timeout values
- Monitor provider performance and adjust priorities

## Troubleshooting

### Common Issues

#### Map Not Loading
1. Check network connectivity
2. Verify provider URLs are accessible
3. Check browser console for tile errors
4. Try manual provider switching

#### Slow Tile Loading
1. Increase timeout values in provider config
2. Check network latency to tile servers
3. Consider using CDN-based providers
4. Enable fallback for automatic switching

#### Provider Control Not Working
1. Ensure `showTileProviderControl` is enabled
2. Check for JavaScript errors in console
3. Verify hook integration is correct
4. Test with different screen sizes

### Debug Information
Enable debug logging by setting:
```typescript
const tileProvider = useTileProvider({
  onProviderChange: (provider) => console.log('Provider:', provider),
  onError: (error, provider) => console.error('Error:', error, provider)
});
```

## Future Enhancements

### Planned Features
- Automatic provider performance monitoring
- Dynamic priority adjustment based on performance
- Offline tile caching
- Custom provider configuration UI
- Analytics for provider usage and failures

### Extensibility
The system is designed to be easily extensible:
- Add new providers by updating configuration
- Implement custom fallback strategies
- Add provider-specific optimizations
- Integrate with monitoring systems

## Requirements Satisfied

This implementation addresses the following requirements:

- **1.1**: Map displays correctly without visual artifacts
- **1.2**: Proper zoom levels and tile alignment maintained
- **1.3**: Fallback tile sources provided for loading issues
- **4.1**: Leaflet used as primary mapping engine
- **4.2**: OpenStreetMap tiles used with fallback options
- **4.3**: Alternative tile providers (CartoDB, Mapbox) available
- **1.4**: Proper aspect ratio maintained during resize
- **4.4**: Cybersecurity dark theme preserved
- **4.5**: All existing overlays and markers preserved during switching