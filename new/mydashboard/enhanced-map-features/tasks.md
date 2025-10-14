# Implementation Plan

- [x] 1. Fix map rendering and implement tile provider fallback system
  - Create TileProviderConfig interface and fallback mechanism
  - Implement automatic tile source switching on failures
  - Add error handling for tile loading issues
  - _Requirements: 1.1, 1.2, 1.3, 4.1, 4.2, 4.3_

- [x] 1.1 Fix map visual appearance and styling issues
  - Fix map container styling and dark theme implementation
  - Ensure proper map bounds and zoom levels for India
  - Fix tile layer rendering issues and visual artifacts
  - Improve map responsiveness and mobile display
  - _Requirements: 1.1, 1.2, 1.4, 4.4_

- [x] 1.2 Switch from OpenStreetMap to better tile provider if needed
  - Evaluate current tile provider performance and visual quality
  - Switch to CartoDB Dark or other providers if OSM has issues
  - Ensure consistent dark theme across all tile providers
  - Test tile loading performance and fallback behavior
  - _Requirements: 4.2, 4.3, 4.4_

- [-] 1.3 URGENT: Fix current map display issues
  - Investigate why map is not displaying properly
  - Fix tile layer loading and rendering problems
  - Ensure map container has proper dimensions and styling
  - Test map functionality with different browsers
  - Switch to Leaflet native tile handling if React-Leaflet has issues
  - _Requirements: 1.1, 1.2, 4.1_

- [x] 2. Create POI data models and type definitions
  - [x] 2.1 Create BankLocation interface and type definitions
    - Define BankLocation interface with contact information structure
    - Add bank type classifications (public, private, cooperative)
    - _Requirements: 3.1, 3.4_

  - [x] 2.2 Create PoliceStation interface and type definitions
    - Define PoliceStation interface with emergency contact structure
    - Add station type classifications and jurisdiction info
    - _Requirements: 3.2, 3.5_

  - [x] 2.3 Create ATMLocation interface and type definitions
    - Define ATMLocation interface with operational status
    - Add ATM type classifications and service information
    - _Requirements: 3.3, 3.6_

  - [x] 2.4 Create unified POI data structure and utilities
    - Implement POIData interface combining all POI types
    - Create utility functions for POI data validation
    - _Requirements: 3.1, 3.2, 3.3_

- [x] 3. Generate mock POI data for development and testing
  - [x] 3.1 Create mock banks data with realistic contact information
    - Generate bank locations across major Indian cities
    - Include realistic contact details, IFSC codes, and operating hours
    - _Requirements: 3.1, 3.4_

  - [x] 3.2 Create mock police stations data with emergency contacts
    - Generate police station locations with jurisdiction mapping
    - Include emergency numbers and officer-in-charge information
    - _Requirements: 3.2, 3.5_

  - [x] 3.3 Create mock ATM data with operational status
    - Generate ATM locations with bank affiliations
    - Include operational status and accessibility information
    - _Requirements: 3.3, 3.6_

- [x] 4. Create proper heatmap visualization
  - [x] 4.1 Fix existing heatmap implementation
    - Debug current HeatmapLayer component issues
    - Ensure leaflet.heat plugin loads correctly
    - Fix heatmap data formatting and intensity calculations
    - Implement proper gradient colors for cybersecurity theme
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 4.2 Create HeatmapConfig interface and controller
    - Define configurable heatmap parameters (radius, blur, gradient)
    - Implement dynamic radius adjustment based on zoom level
    - Add heatmap toggle controls and intensity settings
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 4.3 Enhance HeatmapLayer component with improved calculations
    - Implement multiple intensity calculation methods (count, amount, severity)
    - Add real-time data update capabilities
    - Optimize heatmap performance for large datasets
    - Ensure heatmap displays properly on all tile providers
    - _Requirements: 2.1, 2.4, 2.5_

- [x] 5. Display Banks, Police Stations, and ATMs on map with contact details
  - [x] 5.1 Implement BanksLayer component with contact information
    - Create custom bank markers with distinctive icons (🏦)
    - Implement click handlers showing bank contact details in popups
    - Include bank name, address, phone number, IFSC code, operating hours
    - Add marker clustering for dense bank areas
    - _Requirements: 3.1, 3.4, 5.2_

  - [x] 5.2 Implement PoliceStationsLayer component with emergency contacts
    - Create custom police station markers with emergency indicators (🚔)
    - Implement click handlers showing emergency contact information
    - Include station name, address, emergency numbers, officer-in-charge
    - Add jurisdiction boundary visualization if possible
    - _Requirements: 3.2, 3.5, 5.2_

  - [x] 5.3 Implement ATMsLayer component with operational details
    - Create custom ATM markers with operational status indicators (🏧)
    - Implement click handlers showing ATM details and services
    - Include ATM location, bank affiliation, operational status, accessibility
    - Add filtering by bank affiliation and operational status
    - _Requirements: 3.3, 3.6, 5.2_

- [x] 6. Create layer management system
  - [x] 6.1 Implement LayerControlPanel component
    - Create toggle controls for all map layers (heatmap, POI, fraud markers)
    - Implement layer visibility state management
    - Add layer control styling consistent with cybersecurity theme
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [x] 6.2 Integrate layer controls with existing FraudMap component
    - Add layer control props to FraudMapProps interface
    - Implement layer state persistence for user session
    - Connect layer toggles to respective layer components
    - _Requirements: 5.1, 5.5_

- [x] 7. Create POI details modal system
  - [x] 7.1 Implement POIDetailsModal component
    - Create unified modal for displaying POI contact information
    - Implement responsive design for mobile and desktop
    - Add click-to-call functionality for phone numbers
    - _Requirements: 3.4, 3.5, 3.6, 6.2, 6.4_

  - [x] 7.2 Integrate modal with POI layer click handlers
    - Connect bank, police, and ATM markers to details modal
    - Implement modal state management and data passing
    - Add modal close handlers and keyboard navigation
    - _Requirements: 3.4, 3.5, 3.6_

- [x] 8. Add mobile optimizations and GPS integration
  - [x] 8.1 Implement mobile-responsive POI interactions
    - Optimize touch interactions for POI markers
    - Implement mobile-optimized popup sizing and positioning
    - Add swipe gestures for modal navigation
    - _Requirements: 6.1, 6.2, 6.3_

  - [x] 8.2 Add optional GPS location display
    - Implement user location detection and display
    - Add location permission handling and error states
    - Create user location marker with accuracy indicator
    - _Requirements: 6.5_

- [x] 9. Create API endpoints for POI data
  - [x] 9.1 Implement banks API endpoint
    - Create /api/poi/banks route with filtering and pagination
    - Implement data validation and error handling
    - Add caching for improved performance
    - _Requirements: 3.1, 3.4_

  - [x] 9.2 Implement police stations API endpoint
    - Create /api/poi/police route with jurisdiction filtering
    - Implement emergency contact validation
    - Add location-based search capabilities
    - _Requirements: 3.2, 3.5_

  - [x] 9.3 Implement ATMs API endpoint
    - Create /api/poi/atms route with bank and status filtering
    - Implement operational status updates
    - Add proximity-based search functionality
    - _Requirements: 3.3, 3.6_

- [x] 10. Integrate POI data fetching with map components
  - [x] 10.1 Create POI data hooks and services
    - Implement usePOIData hook for data fetching and caching
    - Add error handling and loading states
    - Implement automatic data refresh mechanisms
    - _Requirements: 3.7_

  - [x] 10.2 Connect API endpoints to POI layer components
    - Replace mock data with API data in POI layers
    - Implement data loading indicators and error states
    - Add offline fallback to cached/mock data
    - _Requirements: 3.7_

- [x] 11. Add comprehensive error handling and fallbacks
  - [x] 11.1 Implement tile provider fallback system
    - Create automatic switching between OSM, CartoDB, and Mapbox tiles
    - Add user notification for tile loading failures
    - Implement tile source preference persistence
    - _Requirements: 1.3, 4.3_

  - [x] 11.2 Add POI data error handling
    - Implement graceful degradation when POI data is unavailable
    - Add user notifications for missing contact information
    - Create fallback displays for incomplete data
    - _Requirements: 3.7_

- [ ]* 12. Write comprehensive tests for enhanced map features
  - [ ]* 12.1 Write unit tests for POI components and data models
    - Test POI data validation and formatting functions
    - Test POI layer component rendering and interactions
    - Test layer control state management
    - _Requirements: All POI-related requirements_

  - [ ]* 12.2 Write integration tests for map layer interactions
    - Test layer toggling and visibility management
    - Test POI modal integration and data flow
    - Test heatmap configuration and rendering
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 12.3 Write end-to-end tests for complete user workflows
    - Test POI marker clicks and contact detail display
    - Test layer controls and map interaction flows
    - Test mobile responsiveness and touch interactions
    - _Requirements: 6.1, 6.2, 6.3, 6.4_