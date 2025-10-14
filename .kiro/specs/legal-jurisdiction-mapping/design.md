# Design Document

## Overview

The Legal Jurisdiction Mapping feature integrates cybercrime hotspot visualization with India's legal and administrative boundaries. This system overlays cybercrime incident data on a comprehensive legal map of India, displaying state boundaries, district boundaries, and court jurisdictions to provide context for crime patterns within the legal framework.

The design leverages existing hotspot data structures and map infrastructure while adding legal boundary layers and jurisdiction-aware analytics. The system will use GeoJSON data for India's complete legal boundaries and provide interactive visualization of cybercrime patterns within jurisdictional contexts.

## Architecture

### Component Hierarchy
```
LegalJurisdictionMap
├── IndiaMapContainer (Leaflet Map)
├── LegalBoundariesLayer
│   ├── StateBoundariesLayer
│   ├── DistrictBoundariesLayer
│   └── CourtJurisdictionLayer
├── HotspotOverlayLayer
│   ├── HotspotMarkers
│   ├── HotspotClusters
│   └── HotspotHeatmap
├── JurisdictionControlPanel
│   ├── BoundaryTypeSelector
│   ├── HotspotFilters
│   └── StatisticsDisplay
└── JurisdictionDetailsModal
    ├── JurisdictionInfo
    ├── HotspotStatistics
    └── CrimeAnalytics
```

### Data Flow Architecture
```
Legal Boundary Data (GeoJSON) → Boundary Processing Service → Map Layers
Hotspot Data (existing) → Jurisdiction Mapping Service → Overlay Layers
User Interactions → State Management → Component Updates
```

## Components and Interfaces

### Core Interfaces

```typescript
interface LegalBoundary {
  id: string;
  name: string;
  type: 'state' | 'district' | 'court_jurisdiction';
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
  properties: {
    code: string;
    level: 'state' | 'district' | 'high_court' | 'district_court' | 'supreme_court';
    parentJurisdiction?: string;
    population?: number;
    area?: number; // in sq km
    establishedDate?: Date;
    headquarters?: string;
    contactInfo?: JurisdictionContact;
  };
}

interface JurisdictionContact {
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  emergencyContact?: string;
}

interface HotspotJurisdictionMapping {
  hotspotId: string;
  jurisdictions: {
    state: string;
    district: string;
    courtJurisdiction: string;
  };
  coordinates: [number, number];
  confidence: number; // 0-1 for boundary accuracy
}

interface JurisdictionStatistics {
  jurisdictionId: string;
  jurisdictionName: string;
  jurisdictionType: 'state' | 'district' | 'court_jurisdiction';
  hotspotCount: number;
  totalIncidents: number;
  totalAmount: number;
  riskDistribution: Record<RiskLevel, number>;
  fraudTypeDistribution: Record<FraudType, number>;
  trendAnalysis: {
    direction: 'INCREASING' | 'DECREASING' | 'STABLE';
    changePercentage: number;
    timeframe: string;
  };
  densityMetrics: {
    incidentsPerSqKm: number;
    incidentsPerCapita: number;
    hotspotsPerSqKm: number;
  };
}

interface LegalMapConfig {
  defaultBoundaryType: 'state' | 'district' | 'court_jurisdiction';
  enabledLayers: {
    stateBoundaries: boolean;
    districtBoundaries: boolean;
    courtJurisdictions: boolean;
    hotspotMarkers: boolean;
    hotspotClusters: boolean;
    hotspotHeatmap: boolean;
  };
  boundaryStyles: {
    state: LayerStyle;
    district: LayerStyle;
    courtJurisdiction: LayerStyle;
  };
  hotspotStyles: {
    marker: MarkerStyle;
    cluster: ClusterStyle;
    heatmap: HeatmapStyle;
  };
}

interface LayerStyle {
  color: string;
  weight: number;
  opacity: number;
  fillColor: string;
  fillOpacity: number;
  dashArray?: string;
}
```

### Component Specifications

#### LegalJurisdictionMap Component
```typescript
interface LegalJurisdictionMapProps {
  hotspots: Hotspot[];
  config: LegalMapConfig;
  onJurisdictionSelect: (jurisdiction: LegalBoundary) => void;
  onHotspotSelect: (hotspot: Hotspot) => void;
  initialCenter?: [number, number];
  initialZoom?: number;
  className?: string;
}
```

#### LegalBoundariesLayer Component
```typescript
interface LegalBoundariesLayerProps {
  boundaries: LegalBoundary[];
  boundaryType: 'state' | 'district' | 'court_jurisdiction';
  style: LayerStyle;
  interactive: boolean;
  onBoundaryClick: (boundary: LegalBoundary) => void;
  onBoundaryHover: (boundary: LegalBoundary | null) => void;
}
```

#### HotspotOverlayLayer Component
```typescript
interface HotspotOverlayLayerProps {
  hotspots: Hotspot[];
  displayMode: 'markers' | 'clusters' | 'heatmap';
  jurisdictionFilter?: string;
  onHotspotClick: (hotspot: Hotspot) => void;
  style: HotspotStyles;
}
```

#### JurisdictionControlPanel Component
```typescript
interface JurisdictionControlPanelProps {
  config: LegalMapConfig;
  onConfigChange: (config: Partial<LegalMapConfig>) => void;
  jurisdictionStats: JurisdictionStatistics[];
  selectedJurisdiction?: string;
  onJurisdictionFilter: (jurisdictionId: string | null) => void;
}
```

## Data Models

### Legal Boundary Data Structure
The system will use India's complete GeoJSON data with hierarchical jurisdiction mapping:

```typescript
// Extended from existing completeIndiaMap.ts
interface IndiaLegalBoundaries {
  country: GeoJSON.Feature; // Complete India boundary
  states: GeoJSON.FeatureCollection; // All 28 states + 8 UTs
  districts: GeoJSON.FeatureCollection; // All 766 districts
  courtJurisdictions: GeoJSON.FeatureCollection; // High Court and District Court areas
}

// Jurisdiction hierarchy mapping
interface JurisdictionHierarchy {
  [stateCode: string]: {
    name: string;
    districts: {
      [districtCode: string]: {
        name: string;
        courtJurisdiction: string;
        highCourtJurisdiction: string;
      };
    };
  };
}
```

### Hotspot-Jurisdiction Integration
```typescript
interface EnhancedHotspot extends Hotspot {
  jurisdictionMapping: HotspotJurisdictionMapping;
  legalContext: {
    applicableLaws: string[];
    jurisdictionalCourt: string;
    investigatingAgency: string;
    legalPrecedents?: string[];
  };
}
```

## Error Handling

### Boundary Data Validation
- Validate GeoJSON structure and coordinate systems
- Handle missing or incomplete boundary data
- Provide fallback to simplified boundaries if detailed data unavailable
- Validate coordinate precision and boundary intersections

### Hotspot-Jurisdiction Mapping Errors
- Handle hotspots outside defined boundaries (border areas, disputed territories)
- Provide confidence scores for jurisdiction assignments
- Handle overlapping jurisdictions (concurrent jurisdiction cases)
- Fallback to nearest jurisdiction for unmapped hotspots

### Performance Error Handling
- Implement progressive loading for large boundary datasets
- Handle memory constraints with boundary simplification
- Provide degraded functionality for low-performance devices
- Cache boundary data for offline access

## Testing Strategy

### Unit Testing
- Test boundary data parsing and validation functions
- Test hotspot-jurisdiction mapping algorithms
- Test coordinate transformation and projection functions
- Test jurisdiction statistics calculation methods

### Integration Testing
- Test map layer rendering with boundary data
- Test hotspot overlay integration with legal boundaries
- Test user interaction flows (click, hover, filter)
- Test data synchronization between layers

### Performance Testing
- Test rendering performance with full India boundary data
- Test memory usage with large hotspot datasets
- Test map interaction responsiveness
- Test data loading and caching performance

### Visual Testing
- Test boundary rendering accuracy against official maps
- Test hotspot positioning within correct jurisdictions
- Test layer styling and visual hierarchy
- Test responsive design across device sizes

## Implementation Considerations

### GeoJSON Data Management
- Use simplified boundaries for performance (Douglas-Peucker algorithm)
- Implement multi-resolution boundaries (zoom-level dependent)
- Cache processed boundary data in browser storage
- Use Web Workers for heavy geometric calculations

### Coordinate System Handling
- Ensure consistent WGS84 coordinate system usage
- Handle coordinate precision for accurate boundary mapping
- Implement coordinate validation and transformation utilities
- Account for India's specific projection requirements

### Performance Optimization
- Implement viewport-based boundary loading
- Use spatial indexing for fast hotspot-boundary queries
- Optimize GeoJSON rendering with canvas-based layers
- Implement progressive enhancement for complex visualizations

### Legal Data Accuracy
- Source boundary data from official Government of India sources
- Implement data versioning for boundary changes
- Provide disclaimers for disputed territories
- Maintain audit trail for legal boundary updates

### Accessibility and Compliance
- Ensure keyboard navigation for all map interactions
- Provide alternative text descriptions for visual elements
- Implement screen reader support for jurisdiction information
- Comply with government accessibility standards

### Mobile Optimization
- Optimize touch interactions for boundary selection
- Implement gesture-based map navigation
- Provide simplified boundary rendering for mobile devices
- Ensure offline functionality for essential features