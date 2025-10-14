# Implementation Plan

- [x] 1. Update data models and type definitions for legal jurisdiction focus
  - Create new LegalServiceType enum and LegalHotspot interface extending existing Hotspot
  - Update Location interface to include jurisdictionCode, courtDistrict, and highCourtJurisdiction fields
  - Add JurisdictionBoundary interface for enhanced boundary data
  - _Requirements: 1.1, 1.3_

- [x] 2. Transform hotspot data from fraud to legal services
  - [x] 2.1 Create data transformation utility to convert fraud hotspots to legal service points
    - Write conversion function that maps fraud types to legal service types
    - Transform incident counts to service capacity and processing metrics
    - Update location data with jurisdiction information
    - _Requirements: 1.1, 1.2_

  - [x] 2.2 Update mockHotspots.ts with legal service data
    - Replace fraud-related properties with legal service properties
    - Update hotspot names to reflect legal services (courts, legal aid centers, police stations)
    - Modify risk levels to service levels (BASIC, INTERMEDIATE, COMPREHENSIVE, SPECIALIZED)
    - _Requirements: 1.1, 1.3_

- [x] 3. Implement reduced marker sizes across all map components
  - [x] 3.1 Update HotspotOverlayLayer component with smaller marker configuration
    - Reduce base marker radius from 10px to 6px and max radius from 24px to 16px
    - Implement 60% scale factor for all marker sizes
    - Add responsive sizing for mobile (additional 20% reduction) and tablet (10% reduction)
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 3.2 Update LegalJurisdictionMap component marker rendering
    - Apply new LEGAL_MARKER_CONFIG to all marker layers
    - Ensure minimum touch target size of 44px for accessibility compliance
    - Test marker visibility and clickability across zoom levels
    - _Requirements: 2.1, 2.4_

  - [ ]* 3.3 Write unit tests for marker size calculations
    - Test responsive marker sizing logic
    - Validate accessibility compliance for touch targets
    - Test marker rendering performance with reduced sizes
    - _Requirements: 2.1, 2.2, 2.3_

- [x] 4. Rebrand components and content from fraud to legal focus
  - [x] 4.1 Update component names and terminology throughout the codebase
    - Replace "fraud" references with "legal jurisdiction" in component names and descriptions
    - Update FraudMap component to focus on legal services instead of fraud detection
    - Modify navigation labels and page titles to reflect legal mapping focus
    - _Requirements: 4.1, 4.2, 4.3_

  - [x] 4.2 Update JurisdictionDetailsModal to display legal service information
    - Replace fraud statistics with legal service capacity and availability
    - Add court hierarchy information and jurisdiction scope details
    - Include contact information and operational hours for legal services
    - _Requirements: 1.2, 4.1, 4.3_

  - [x] 4.3 Modify main page routing and navigation structure
    - Update page.tsx files to use legal jurisdiction terminology
    - Modify navigation menus to reflect legal services focus
    - Update meta descriptions and page titles for SEO
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 5. Extend multilingual support to all website pages and components
  - [x] 5.1 Expand translation system with legal terminology and page-specific content
    - Add legal service types, court names, and jurisdiction levels to translation files
    - Create page-specific translation sections for home, about, analytics, documentation, and demo pages
    - Implement ExtendedTranslations interface with legal and pages sections
    - _Requirements: 3.1, 3.2, 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 5.2 Update all page components with multilingual support
    - Integrate LanguageProvider and useLanguage hook in all page components
    - Replace hardcoded text with translation keys in home, about, analytics, documentation, and demo pages
    - Add LanguageSwitcher component to all page layouts
    - _Requirements: 3.2, 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 5.3 Implement language persistence and seamless switching
    - Ensure selected language persists across page navigation
    - Implement immediate text updates without page reload when language changes
    - Add proper HTML lang attributes for accessibility and SEO
    - _Requirements: 3.2, 3.4_

  - [ ]* 5.4 Create comprehensive translation coverage tests
    - Test translation key coverage across all components and pages
    - Validate legal terminology accuracy in Hindi and Bengali translations
    - Test language switching functionality and persistence
    - _Requirements: 3.1, 3.2, 3.4_

- [x] 6. Update main application layout and routing
  - [x] 6.1 Modify root layout.tsx to include LanguageProvider for entire application
    - Wrap entire application with LanguageProvider context
    - Add global language switching capability in main navigation
    - Ensure proper language attribute propagation to HTML document
    - _Requirements: 3.2, 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 6.2 Update main page.tsx to serve as legal jurisdiction mapping homepage
    - Transform main landing page to focus on legal jurisdiction mapping
    - Add overview of legal services and jurisdiction coverage
    - Include quick navigation to different legal map sections
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 7. Implement legal service filtering and search functionality
  - [x] 7.1 Create LegalServiceFilter component for filtering by service types
    - Add filter options for courts, legal aid centers, police stations, and lawyer offices
    - Implement jurisdiction level filtering (district, state, high court, supreme court)
    - Add service level filtering (basic, intermediate, comprehensive, specialized)
    - _Requirements: 1.2, 1.4_

  - [x] 7.2 Add advanced search functionality for legal services
    - Implement location-based search for legal services
    - Add search by court type (civil, criminal, family, commercial)
    - Include accessibility and language support filters
    - _Requirements: 1.2, 1.4_

- [x] 8. Enhance map styling and visual elements for legal focus
  - [x] 8.1 Update map color scheme and styling to reflect legal theme
    - Implement professional color palette suitable for legal services
    - Update marker colors to distinguish different legal service types
    - Add appropriate icons for courts, legal aid centers, and police stations
    - _Requirements: 1.1, 2.1, 4.1_

  - [x] 8.2 Add jurisdiction boundary visualization enhancements
    - Implement clear district and state boundary lines
    - Add high court jurisdiction boundary overlays
    - Include hover effects and boundary information tooltips
    - _Requirements: 1.2, 1.4_

- [x] 9. Optimize performance and accessibility for the transformed system
  - [x] 9.1 Implement performance optimizations for smaller markers and multilingual content
    - Optimize marker rendering performance with reduced sizes
    - Implement efficient translation loading and caching
    - Add lazy loading for translation resources
    - _Requirements: 2.3, 3.2_

  - [x] 9.2 Ensure accessibility compliance across all components
    - Validate minimum touch target sizes for smaller markers
    - Implement proper ARIA labels for multilingual content
    - Add keyboard navigation support for all interactive elements
    - _Requirements: 2.4, 3.3_

  - [ ]* 9.3 Create comprehensive integration tests
    - Test complete user workflows across different languages
    - Validate map functionality with legal data and smaller markers
    - Test mobile responsiveness and touch interactions
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.4_