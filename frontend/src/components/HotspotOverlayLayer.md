# HotspotOverlayLayer Component

The `HotspotOverlayLayer` component provides jurisdiction-integrated hotspot visualization for the Cyber Fraud Dashboard. It extends existing hotspot visualization to work with legal boundaries, implements hotspot-jurisdiction mapping and filtering, and adds jurisdiction-aware hotspot clustering and display.

## Features

- **Jurisdiction Integration**: Maps hotspots to legal jurisdictions (state, district, court) with confidence scoring
- **Filtering**: Filter hotspots by jurisdiction type and confidence threshold
- **Visual Association**: Visual indicators showing hotspot-jurisdiction relationships
- **Clustering**: Jurisdiction-aware clustering that shows jurisdiction distribution within clusters
- **Fallback Handling**: Handles hotspots outside defined boundaries with nearest jurisdiction logic
- **Interactive**: Click and hover events with jurisdiction context
- **Responsive**: Optimized for both desktop and mobile viewing

## Usage

### Basic Usage

```tsx
import HotspotOverlayLayer from './HotspotOverlayLayer';
import { mockHotspots } from '../data/mockHotspots';

<MapContainer center={[20.5937, 78.9629]} zoom={5}>
  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
  
  <HotspotOverlayLayer
    hotspots={mockHotspots}
    displayMode={BoundaryDisplayMode.CLUSTERS}
    onHotspotClick={(hotspot, mapping) => {
      console.log('Clicked hotspot:', hotspot.name);
      console.log('Jurisdiction:', mapping.jurisdictions);
    }}
    style={defaultHotspotStyles}
  />
</MapContainer>
```

### With Jurisdiction Filtering

```tsx
<HotspotOverlayLayer
  hotspots={hotspots}
  displayMode={BoundaryDisplayMode.MARKERS}
  jurisdictionFilter={{
    jurisdictionId: 'Maharashtra',
    jurisdictionType: JurisdictionType.STATE
  }}
  onHotspotClick={handleHotspotClick}
  style={hotspotStyles}
  minConfidence={0.7}
  showJurisdictionLabels={true}
/>
```

## Props

### Required Props

| Prop | Type | Description |
|------|------|-------------|
| `hotspots` | `Hotspot[]` | Array of hotspot data to display |
| `displayMode` | `BoundaryDisplayMode` | Display mode: 'markers', 'clusters', or 'heatmap' |
| `onHotspotClick` | `(hotspot: Hotspot, mapping: HotspotJurisdictionMapping) => void` | Callback when hotspot is clicked |
| `style` | `HotspotStyles` | Styling configuration for markers, clusters, and heatmap |

### Optional Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `jurisdictionFilter` | `{ jurisdictionId: string; jurisdictionType: JurisdictionType }` | `undefined` | Filter hotspots by jurisdiction |
| `selectedJurisdiction` | `string` | `undefined` | Highlight hotspots in selected jurisdiction |
| `onHotspotHover` | `(hotspot: Hotspot \| null, mapping?: HotspotJurisdictionMapping) => void` | `undefined` | Callback when hotspot is hovered |
| `showJurisdictionLabels` | `boolean` | `true` | Show jurisdiction information in popups |
| `minConfidence` | `number` | `0.5` | Minimum confidence threshold for displaying hotspots |
| `className` | `string` | `undefined` | Additional CSS class name |

## Display Modes

### Markers Mode
- Individual markers for each hotspot
- Color-coded by risk level
- Small indicator for fraud type
- Opacity based on jurisdiction mapping confidence

### Clusters Mode
- Groups nearby hotspots into clusters
- Cluster color indicates highest risk level in group
- Shows jurisdiction count when cluster spans multiple jurisdictions
- Click to expand cluster

### Heatmap Mode
- Heat density visualization
- Intensity based on incident count and amounts
- Jurisdiction boundaries can be overlaid

## Jurisdiction Integration

### Mapping Process
1. **Coordinate Analysis**: Maps hotspot coordinates to jurisdictions using point-in-polygon algorithms
2. **Confidence Scoring**: Calculates confidence based on boundary precision and coordinate accuracy
3. **Fallback Handling**: Assigns nearest jurisdiction for hotspots outside defined boundaries
4. **Legal Context**: Adds applicable laws, investigating agency, and court jurisdiction

### Confidence Levels
- **High (0.8-1.0)**: Hotspot clearly within jurisdiction boundaries
- **Medium (0.5-0.8)**: Hotspot likely within jurisdiction, some uncertainty
- **Low (0.3-0.5)**: Hotspot possibly within jurisdiction, requires verification
- **Very Low (0.0-0.3)**: Hotspot outside defined boundaries, fallback applied

## Visual Indicators

### Risk Level Colors
- **Critical**: Dark red (#dc2626)
- **High**: Red (#ef4444)
- **Medium**: Amber (#f59e0b)
- **Low**: Green (#22c55e)

### Fraud Type Indicators
- **ATM**: Blue dot
- **UPI**: Purple dot
- **Card**: Amber dot
- **Net Banking**: Emerald dot

### Jurisdiction Context
- **Selected Jurisdiction**: White border highlight
- **Confidence**: Marker opacity reflects mapping confidence
- **Multi-Jurisdiction Clusters**: Orange badge showing jurisdiction count

## Event Handling

### Click Events
```tsx
const handleHotspotClick = (hotspot: Hotspot, mapping: HotspotJurisdictionMapping) => {
  // Access hotspot data
  console.log('Hotspot:', hotspot.name, hotspot.riskLevel);
  
  // Access jurisdiction information
  console.log('State:', mapping.jurisdictions.state);
  console.log('District:', mapping.jurisdictions.district);
  console.log('Court:', mapping.jurisdictions.courtJurisdiction);
  console.log('Confidence:', mapping.confidence);
  
  // Show detailed modal or update state
  setSelectedHotspot(hotspot);
  setSelectedMapping(mapping);
};
```

### Hover Events
```tsx
const handleHotspotHover = (hotspot: Hotspot | null, mapping?: HotspotJurisdictionMapping) => {
  if (hotspot && mapping) {
    // Show tooltip or update hover state
    setHoveredHotspot(hotspot);
    setTooltipContent({
      name: hotspot.name,
      jurisdiction: mapping.jurisdictions.state,
      confidence: mapping.confidence
    });
  } else {
    // Clear hover state
    setHoveredHotspot(null);
    setTooltipContent(null);
  }
};
```

## Styling Configuration

```tsx
const hotspotStyles: HotspotStyles = {
  marker: {
    radius: 8,
    color: '#ffffff',
    weight: 2,
    opacity: 1,
    fillColor: '#3b82f6',
    fillOpacity: 0.8
  },
  cluster: {
    maxClusterRadius: 50,
    disableClusteringAtZoom: 15,
    spiderfyOnMaxZoom: true,
    showCoverageOnHover: false,
    zoomToBoundsOnClick: true
  },
  heatmap: {
    radius: 25,
    blur: 15,
    maxZoom: 18,
    max: 1.0,
    gradient: {
      0.2: '#3b82f6',
      0.4: '#10b981',
      0.6: '#f59e0b',
      0.8: '#ef4444',
      1.0: '#dc2626'
    }
  }
};
```

## Performance Considerations

### Large Datasets
- Use clustering mode for datasets with >100 hotspots
- Implement viewport-based loading for >1000 hotspots
- Consider heatmap mode for dense urban areas

### Jurisdiction Mapping
- Mappings are cached to avoid recalculation
- Batch processing for multiple hotspots
- Spatial indexing for fast boundary queries

### Mobile Optimization
- Touch-friendly marker sizes
- Simplified clustering for mobile devices
- Reduced animation complexity

## Integration with Legal Boundaries

The component works seamlessly with the `LegalBoundariesLayer` component:

```tsx
<MapContainer>
  <LegalBoundariesLayer
    boundaries={legalBoundaries}
    boundaryType={JurisdictionType.STATE}
    onBoundaryClick={handleBoundaryClick}
  />
  
  <HotspotOverlayLayer
    hotspots={hotspots}
    displayMode={BoundaryDisplayMode.CLUSTERS}
    jurisdictionFilter={selectedJurisdiction}
    onHotspotClick={handleHotspotClick}
    style={styles}
  />
</MapContainer>
```

## Error Handling

### Invalid Coordinates
- Validates coordinate ranges
- Provides fallback to nearest valid jurisdiction
- Shows warning indicators for low-confidence mappings

### Missing Jurisdiction Data
- Graceful degradation when boundary data unavailable
- Fallback to simplified jurisdiction assignment
- User notifications for mapping failures

### Performance Issues
- Progressive loading for large datasets
- Viewport-based rendering
- Automatic clustering threshold adjustment

## Accessibility

- Keyboard navigation support
- Screen reader compatible popups
- High contrast mode support
- Alternative text for visual indicators

## Dependencies

- `react-leaflet`: Map integration
- `react-leaflet-cluster`: Clustering functionality
- `leaflet`: Core mapping library
- Custom jurisdiction services and types

## Example Implementation

See `HotspotJurisdictionExample.tsx` for a complete working example with controls for display mode, jurisdiction filtering, and confidence thresholds.