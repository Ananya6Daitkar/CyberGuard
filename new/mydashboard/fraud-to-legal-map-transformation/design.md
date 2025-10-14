# Design Document

## Overview

This design outlines the transformation of the existing fraud hotspot mapping system into a comprehensive legal jurisdiction mapping platform. The transformation involves three main components: rebranding from fraud to legal focus, reducing hotspot marker sizes for better usability, and implementing comprehensive multilingual support across the entire website.

The system will maintain the existing technical architecture while updating data models, UI components, and content to reflect legal jurisdiction information rather than fraud detection data.

## Architecture

### Current System Analysis
Based on the existing codebase, the system currently has:
- React/Next.js frontend with TypeScript
- Leaflet-based mapping with multiple layers
- Existing multilingual support (English, Hindi, Bengali)
- Component-based architecture with contexts for state management
- Multiple map implementations (LegalJurisdictionMap, FraudMap, etc.)

### Transformation Strategy
The design follows a systematic replacement approach:
1. **Data Layer Transformation**: Update hotspot data to represent legal entities
2. **Component Rebranding**: Modify existing components to use legal terminology
3. **Visual Adjustments**: Reduce marker sizes and update styling
4. **Content Translation**: Extend multilingual support to all pages
5. **Navigation Updates**: Update routing and navigation to reflect legal focus

## Components and Interfaces

### 1. Data Model Updates

#### Legal Hotspot Interface
```typescript
interface LegalHotspot extends Omit<Hotspot, 'fraudTypes' | 'dominantFraudType'> {
  legalServices: {
    [LegalServiceType.COURT]: number;
    [LegalServiceType.LEGAL_AID]: number;
    [LegalServiceType.POLICE_STATION]: number;
    [LegalServiceType.LAWYER_OFFICE]: number;
  };
  dominantServiceType: LegalServiceType;
  jurisdictionLevel: 'DISTRICT' | 'STATE' | 'HIGH_COURT' | 'SUPREME_COURT';
  courtType?: 'CIVIL' | 'CRIMINAL' | 'FAMILY' | 'COMMERCIAL';
}

enum LegalServiceType {
  COURT = 'COURT',
  LEGAL_AID = 'LEGAL_AID', 
  POLICE_STATION = 'POLICE_STATION',
  LAWYER_OFFICE = 'LAWYER_OFFICE'
}
```

#### Updated Location Interface
```typescript
interface LegalLocation extends Location {
  jurisdictionCode: string;
  courtDistrict: string;
  highCourtJurisdiction: string;
}
```

### 2. Component Architecture

#### Core Components to Update
1. **LegalJurisdictionMap** (existing) - Main map component
2. **HotspotOverlayLayer** - Update for smaller markers and legal data
3. **JurisdictionDetailsModal** - Update content for legal information
4. **LanguageSwitcher** - Extend to all pages
5. **Navigation Components** - Update terminology and links

#### New Components Required
1. **LegalHotspotLayer** - Specialized layer for legal service markers
2. **JurisdictionBoundaryLayer** - Enhanced boundary visualization
3. **LegalServiceFilter** - Filter by legal service types
4. **CourtHierarchyDisplay** - Show court jurisdiction levels

### 3. Marker Size Optimization

#### Current Marker Configuration
- Default radius: Based on incident count and risk level
- Size range: 8-24px radius

#### New Marker Configuration
```typescript
const LEGAL_MARKER_CONFIG = {
  baseRadius: 6, // Reduced from 10
  maxRadius: 16, // Reduced from 24
  minRadius: 4,  // Reduced from 8
  scaleFactor: 0.6, // 60% of original size
  strokeWidth: 1.5, // Reduced from 2
  opacity: 0.8
};
```

#### Responsive Sizing
- Mobile: Further 20% reduction
- Tablet: 10% reduction  
- Desktop: Standard reduced size

### 4. Multilingual Architecture

#### Translation System Enhancement
The existing translation system will be extended to cover:

1. **Page-Level Translations**
   - All route pages (/legal-map/*, /analytics, /about, etc.)
   - Dynamic content and metadata
   - Error messages and notifications

2. **Component-Level Translations**
   - All UI components and controls
   - Form labels and validation messages
   - Tooltips and help text

3. **Legal Terminology Translation**
   - Court names and types
   - Legal service categories
   - Jurisdiction levels and boundaries

#### Translation Coverage Matrix
```typescript
interface ExtendedTranslations extends Translations {
  legal: {
    courtTypes: Record<string, string>;
    serviceTypes: Record<string, string>;
    jurisdictionLevels: Record<string, string>;
    legalTerms: Record<string, string>;
  };
  pages: {
    home: PageTranslations;
    about: PageTranslations;
    analytics: PageTranslations;
    documentation: PageTranslations;
    demo: PageTranslations;
  };
}
```

## Data Models

### Legal Hotspot Data Structure
```typescript
interface LegalHotspotData {
  id: string;
  name: string;
  location: LegalLocation;
  serviceLevel: 'BASIC' | 'INTERMEDIATE' | 'COMPREHENSIVE' | 'SPECIALIZED';
  serviceCount: number;
  totalCapacity: number;
  averageProcessingTime: number;
  dominantServiceType: LegalServiceType;
  legalServices: Record<LegalServiceType, number>;
  jurisdictionInfo: {
    level: string;
    coverage: string[];
    parentJurisdiction?: string;
  };
  operationalHours: {
    weekdays: string;
    weekends: string;
    holidays: string;
  };
  contactInfo: {
    phone?: string;
    email?: string;
    website?: string;
  };
  accessibility: {
    wheelchairAccessible: boolean;
    languageSupport: string[];
    specialServices: string[];
  };
}
```

### Jurisdiction Boundary Data
```typescript
interface JurisdictionBoundary {
  id: string;
  name: string;
  type: 'DISTRICT' | 'STATE' | 'HIGH_COURT' | 'POLICE_DISTRICT';
  geometry: GeoJSON.Geometry;
  properties: {
    code: string;
    parentJurisdiction?: string;
    population: number;
    area: number;
    headquarters: string;
    establishedDate: Date;
  };
  legalServices: LegalHotspotData[];
}
```

## Error Handling

### Data Transformation Errors
1. **Migration Validation**: Ensure all fraud data is properly converted to legal data
2. **Missing Translations**: Fallback to English for untranslated content
3. **Marker Rendering**: Handle edge cases with very small markers on mobile
4. **Geolocation Errors**: Graceful degradation when location services fail

### User Experience Errors
1. **Language Switching**: Maintain user state during language changes
2. **Map Performance**: Optimize rendering with reduced marker sizes
3. **Mobile Responsiveness**: Ensure touch targets remain accessible

### Error Recovery Strategies
```typescript
const errorHandling = {
  translationFallback: (key: string, language: Language) => {
    return translations[language][key] || translations.en[key] || key;
  },
  markerSizeFallback: (originalSize: number) => {
    return Math.max(LEGAL_MARKER_CONFIG.minRadius, originalSize * 0.6);
  },
  dataValidation: (hotspot: any) => {
    return validateLegalHotspot(hotspot) || createDefaultLegalHotspot();
  }
};
```

## Testing Strategy

### Unit Testing
1. **Data Transformation Tests**
   - Fraud to legal data conversion
   - Translation key coverage
   - Marker size calculations

2. **Component Tests**
   - Legal terminology rendering
   - Language switching functionality
   - Marker size responsiveness

### Integration Testing
1. **Map Functionality**
   - Layer rendering with new data
   - Interaction with smaller markers
   - Multi-language map controls

2. **Navigation Testing**
   - Page routing with legal URLs
   - Language persistence across pages
   - Mobile navigation usability

### Visual Regression Testing
1. **Marker Size Verification**
   - Before/after marker size comparison
   - Mobile responsiveness validation
   - Accessibility compliance (minimum touch targets)

2. **Translation Accuracy**
   - Legal terminology correctness
   - UI layout with different text lengths
   - RTL language support (future consideration)

### Performance Testing
1. **Map Rendering Performance**
   - Impact of smaller markers on rendering speed
   - Memory usage with legal data
   - Mobile device performance

2. **Translation Loading**
   - Language switching response time
   - Bundle size impact of extended translations
   - Caching effectiveness

### Accessibility Testing
1. **Marker Accessibility**
   - Keyboard navigation with smaller markers
   - Screen reader compatibility
   - Color contrast compliance

2. **Multilingual Accessibility**
   - Language announcement for screen readers
   - Proper language attributes in HTML
   - Cultural appropriateness of translations

## Implementation Phases

### Phase 1: Data Layer Transformation
- Convert fraud hotspot data to legal service data
- Update type definitions and interfaces
- Implement data validation and migration utilities

### Phase 2: Visual Updates
- Implement reduced marker sizes
- Update styling and responsive behavior
- Test touch target accessibility

### Phase 3: Content Rebranding
- Update all fraud-related terminology to legal focus
- Modify navigation and page titles
- Update component names and descriptions

### Phase 4: Multilingual Extension
- Extend translations to all pages and components
- Implement language persistence
- Add legal terminology translations

### Phase 5: Testing and Optimization
- Comprehensive testing across all devices and languages
- Performance optimization
- Accessibility validation and improvements