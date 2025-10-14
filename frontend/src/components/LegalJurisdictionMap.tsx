'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Component imports
import LegalBoundariesLayer from './LegalBoundariesLayer';
import HighCourtJurisdictionLayer from './HighCourtJurisdictionLayer';
import HotspotOverlayLayer from './HotspotOverlayLayer';
import { JurisdictionControlPanel } from './JurisdictionControlPanel';
import JurisdictionDetailsModal from './JurisdictionDetailsModal';

// Type imports
import { 
  LegalBoundary, 
  LegalMapConfig, 
  JurisdictionStatistics,
  JurisdictionType,
  JurisdictionLevel,
  LayerStyle,
  HotspotStyles,
  BoundaryDisplayMode
} from '@/types/legal';
import { Hotspot } from '@/types/fraud';
import { LEGAL_MARKER_CONFIG } from '@/types/legalTransformation';

// Service imports
import { jurisdictionService } from '@/lib/jurisdictionService';
import { ScreenReaderUtils, initializeAccessibility } from '@/lib/accessibilityUtils';

// Default map configuration for India
const DEFAULT_INDIA_CENTER: [number, number] = [20.5937, 78.9629]; // Geographic center of India
const DEFAULT_ZOOM = 5;
const MIN_ZOOM = 4;
const MAX_ZOOM = 18;

// India bounds for map restriction
const INDIA_BOUNDS: L.LatLngBoundsExpression = [
  [6.4627, 68.1097], // Southwest corner
  [35.5044, 97.3953]  // Northeast corner
];

// Default map configuration - Professional legal map with enhanced styling
const DEFAULT_CONFIG: LegalMapConfig = {
  defaultBoundaryType: JurisdictionType.STATE,
  enabledLayers: {
    stateBoundaries: true,
    districtBoundaries: true,
    courtJurisdictions: false,
    highCourtJurisdictions: false,
    hotspotMarkers: false, // Disabled for clean legal map
    hotspotClusters: false,
    hotspotHeatmap: false
  },
  boundaryStyles: {
    state: {
      color: '#1e40af', // Professional deep blue for states
      weight: 3,
      opacity: 0.8,
      fillColor: '#1e40af',
      fillOpacity: 0.1,
      dashArray: undefined
    },
    district: {
      color: '#7c3aed', // Professional purple for districts
      weight: 2,
      opacity: 0.7,
      fillColor: '#7c3aed',
      fillOpacity: 0.08,
      dashArray: '5,5'
    },
    courtJurisdiction: {
      color: '#059669', // Professional green for court jurisdictions
      weight: 1.5,
      opacity: 0.6,
      fillColor: '#059669',
      fillOpacity: 0.05,
      dashArray: '3,3'
    },
    highCourtJurisdiction: {
      color: '#dc2626', // Professional red for high court jurisdictions
      weight: 2.5,
      opacity: 0.8,
      fillColor: '#dc2626',
      fillOpacity: 0.08,
      dashArray: '8,4'
    }
  },
  hotspotStyles: {
    marker: {
      radius: LEGAL_MARKER_CONFIG.baseRadius, // Updated to use new reduced size
      color: '#ffffff',
      weight: LEGAL_MARKER_CONFIG.strokeWidth, // Updated to use new stroke width
      opacity: LEGAL_MARKER_CONFIG.opacity, // Updated to use new opacity
      fillColor: '#ef4444',
      fillOpacity: 0.9
    },
    cluster: {
      maxClusterRadius: Math.round(40 * LEGAL_MARKER_CONFIG.scaleFactor), // Reduced cluster radius
      disableClusteringAtZoom: 15,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true
    },
    heatmap: {
      radius: Math.round(20 * LEGAL_MARKER_CONFIG.scaleFactor), // Reduced heatmap radius
      blur: 12, // Slightly reduced blur
      maxZoom: 12,
      max: 1.0,
      gradient: {
        0.0: '#0000ff',
        0.2: '#00ffff',
        0.4: '#00ff00',
        0.6: '#ffff00',
        0.8: '#ff8000',
        1.0: '#ff0000'
      }
    }
  }
};

interface LegalJurisdictionMapProps {
  hotspots: Hotspot[];
  onJurisdictionSelect?: (jurisdiction: LegalBoundary | null) => void;
  onHotspotSelect?: (hotspot: Hotspot | null) => void;
  initialCenter?: [number, number];
  initialZoom?: number;
  className?: string;
  showControlPanel?: boolean;
  controlPanelPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  enableKeyboardNavigation?: boolean;
  enableMobileOptimization?: boolean;
}

/**
 * Main Legal Jurisdiction Map Component
 * Integrates all boundary and hotspot layers with state management
 */
const LegalJurisdictionMap: React.FC<LegalJurisdictionMapProps> = ({
  hotspots,
  onJurisdictionSelect,
  onHotspotSelect,
  initialCenter = DEFAULT_INDIA_CENTER,
  initialZoom = DEFAULT_ZOOM,
  className = '',
  showControlPanel = true,
  controlPanelPosition = 'top-right',
  enableKeyboardNavigation = true,
  enableMobileOptimization = true
}) => {
  // State management
  const [mapConfig, setMapConfig] = useState<LegalMapConfig>(DEFAULT_CONFIG);
  const [boundaries, setBoundaries] = useState<LegalBoundary[]>([]);
  const [jurisdictionStats, setJurisdictionStats] = useState<JurisdictionStatistics[]>([]);
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<LegalBoundary | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [hoveredJurisdiction, setHoveredJurisdiction] = useState<LegalBoundary | null>(null);
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Initialize accessibility and mobile detection
  useEffect(() => {
    // Initialize accessibility utilities
    initializeAccessibility();
    
    if (!enableMobileOptimization) return;

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [enableMobileOptimization]);

  // Load boundaries and calculate statistics
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Load legal boundaries
        const loadedBoundaries = await jurisdictionService.getBoundaries();
        setBoundaries(loadedBoundaries);

        // Calculate jurisdiction statistics
        const stats = await jurisdictionService.calculateJurisdictionStatistics(
          loadedBoundaries,
          hotspots
        );
        setJurisdictionStats(stats);

      } catch (err) {
        console.error('Error loading jurisdiction data:', err);
        setError('Failed to load jurisdiction data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [hotspots]);

  // Filter boundaries based on enabled layers
  const filteredBoundaries = useMemo(() => {
    return boundaries.filter(boundary => {
      switch (boundary.type) {
        case JurisdictionType.STATE:
          return mapConfig.enabledLayers.stateBoundaries;
        case JurisdictionType.DISTRICT:
          return mapConfig.enabledLayers.districtBoundaries;
        case JurisdictionType.COURT_JURISDICTION:
          return mapConfig.enabledLayers.courtJurisdictions;
        default:
          return false;
      }
    });
  }, [boundaries, mapConfig.enabledLayers]);

  // Determine hotspot display mode
  const hotspotDisplayMode = useMemo((): 'markers' | 'clusters' | 'heatmap' => {
    if (mapConfig.enabledLayers.hotspotHeatmap) return 'heatmap';
    if (mapConfig.enabledLayers.hotspotClusters) return 'clusters';
    return 'markers';
  }, [mapConfig.enabledLayers]);

  // Handle map configuration changes
  const handleConfigChange = useCallback((newConfig: Partial<LegalMapConfig>) => {
    setMapConfig(prev => ({
      ...prev,
      ...newConfig,
      enabledLayers: {
        ...prev.enabledLayers,
        ...newConfig.enabledLayers
      },
      boundaryStyles: {
        ...prev.boundaryStyles,
        ...newConfig.boundaryStyles
      },
      hotspotStyles: {
        ...prev.hotspotStyles,
        ...newConfig.hotspotStyles
      }
    }));
  }, []);

  // Handle jurisdiction selection
  const handleJurisdictionClick = useCallback((jurisdiction: LegalBoundary) => {
    setSelectedJurisdiction(jurisdiction);
    setJurisdictionFilter(jurisdiction.name);
    onJurisdictionSelect?.(jurisdiction);

    // Zoom to jurisdiction bounds if map is available
    if (mapInstance && jurisdiction.geometry) {
      try {
        const geoJsonLayer = L.geoJSON(jurisdiction.geometry);
        const bounds = geoJsonLayer.getBounds();
        if (bounds.isValid()) {
          mapInstance.fitBounds(bounds, { 
            padding: [20, 20],
            maxZoom: 10
          });
        }
      } catch (err) {
        console.warn('Could not zoom to jurisdiction bounds:', err);
      }
    }
  }, [mapInstance, onJurisdictionSelect]);

  // Handle jurisdiction hover
  const handleJurisdictionHover = useCallback((jurisdiction: LegalBoundary | null) => {
    setHoveredJurisdiction(jurisdiction);
  }, []);

  // Handle hotspot selection with jurisdiction context
  const handleHotspotClick = useCallback((hotspot: Hotspot) => {
    setSelectedHotspot(hotspot);
    onHotspotSelect?.(hotspot);

    // Find and highlight the jurisdiction containing this hotspot
    const hotspotMapping = jurisdictionService.mapHotspotToJurisdictions(hotspot);
    const containingJurisdiction = boundaries.find(b => 
      b.name === hotspotMapping.jurisdictions.state ||
      b.name === hotspotMapping.jurisdictions.district ||
      b.name === hotspotMapping.jurisdictions.courtJurisdiction
    );

    if (containingJurisdiction) {
      setHoveredJurisdiction(containingJurisdiction);
      
      // Optionally auto-select the jurisdiction
      if (hotspotMapping.confidence > 0.8) {
        setSelectedJurisdiction(containingJurisdiction);
        setJurisdictionFilter(containingJurisdiction.name);
        onJurisdictionSelect?.(containingJurisdiction);
      }
    }

    // Pan to hotspot location with appropriate zoom
    if (mapInstance) {
      const currentZoom = mapInstance.getZoom();
      const targetZoom = Math.max(currentZoom, 10); // Ensure minimum zoom level
      
      mapInstance.setView(
        [hotspot.location.latitude, hotspot.location.longitude], 
        targetZoom,
        { animate: true, duration: 0.5 }
      );
    }
  }, [mapInstance, onHotspotSelect, boundaries, onJurisdictionSelect]);

  // Handle hotspot hover with jurisdiction context
  const handleHotspotHover = useCallback((hotspot: Hotspot | null) => {
    if (hotspot) {
      // Find jurisdiction containing this hotspot
      const hotspotMapping = jurisdictionService.mapHotspotToJurisdictions(hotspot);
      const containingJurisdiction = boundaries.find(b => 
        b.name === hotspotMapping.jurisdictions.state ||
        b.name === hotspotMapping.jurisdictions.district ||
        b.name === hotspotMapping.jurisdictions.courtJurisdiction
      );

      if (containingJurisdiction && hotspotMapping.confidence > 0.5) {
        setHoveredJurisdiction(containingJurisdiction);
      }
    } else {
      // Clear hover state when not hovering over any hotspot
      if (!selectedJurisdiction) {
        setHoveredJurisdiction(null);
      }
    }
  }, [boundaries, selectedJurisdiction]);

  // Handle jurisdiction filter changes
  const handleJurisdictionFilter = useCallback((jurisdictionId: string | null) => {
    setJurisdictionFilter(jurisdictionId);
    
    if (jurisdictionId) {
      const jurisdiction = boundaries.find(b => b.name === jurisdictionId);
      if (jurisdiction) {
        setSelectedJurisdiction(jurisdiction);
        onJurisdictionSelect?.(jurisdiction);
      }
    } else {
      setSelectedJurisdiction(null);
      onJurisdictionSelect?.(null);
    }
  }, [boundaries, onJurisdictionSelect]);

  // Handle map ready
  const handleMapReady = useCallback((map: L.Map) => {
    setMapInstance(map);

    // Set India bounds restriction
    map.setMaxBounds(INDIA_BOUNDS);

    // Add keyboard navigation if enabled
    if (enableKeyboardNavigation) {
      // Make map container focusable for keyboard navigation with enhanced accessibility
      const mapContainer = map.getContainer();
      mapContainer.setAttribute('tabindex', '0');
      mapContainer.setAttribute('role', 'application');
      mapContainer.setAttribute('aria-label', 'Interactive legal jurisdiction map of India. Use arrow keys to pan, plus and minus to zoom, tab to navigate between markers, enter or space to select.');
      mapContainer.setAttribute('aria-describedby', 'map-instructions');
      
      // Add hidden instructions for screen readers
      const instructionsElement = document.createElement('div');
      instructionsElement.id = 'map-instructions';
      instructionsElement.className = 'sr-only';
      instructionsElement.textContent = 'Use arrow keys to pan the map, plus and minus keys to zoom in and out, tab key to navigate between legal service markers, enter or space to select a marker, and escape to clear selections.';
      mapContainer.appendChild(instructionsElement);

      // Add keyboard event handlers
      const handleKeyDown = (e: KeyboardEvent) => {
        const { key, ctrlKey, shiftKey } = e;
        
        switch (key) {
          case 'Escape':
            // Clear all selections
            setSelectedJurisdiction(null);
            setSelectedHotspot(null);
            setJurisdictionFilter(null);
            onJurisdictionSelect?.(null);
            onHotspotSelect?.(null);
            break;
            
          case 'Tab':
            // Handle tab navigation between jurisdictions
            if (!shiftKey) {
              e.preventDefault();
              navigateToNextJurisdiction();
            } else {
              e.preventDefault();
              navigateToPreviousJurisdiction();
            }
            break;
            
          case 'Enter':
          case ' ':
            // Select focused jurisdiction
            if (hoveredJurisdiction) {
              e.preventDefault();
              handleJurisdictionClick(hoveredJurisdiction);
            }
            break;
            
          case 'ArrowUp':
          case 'ArrowDown':
          case 'ArrowLeft':
          case 'ArrowRight':
            // Navigate map with arrow keys
            e.preventDefault();
            handleArrowKeyNavigation(key, ctrlKey);
            break;
            
          case '+':
          case '=':
            // Zoom in
            e.preventDefault();
            map.zoomIn();
            break;
            
          case '-':
          case '_':
            // Zoom out
            e.preventDefault();
            map.zoomOut();
            break;
            
          case 'Home':
            // Reset to default view
            e.preventDefault();
            map.setView(DEFAULT_INDIA_CENTER, DEFAULT_ZOOM);
            setSelectedJurisdiction(null);
            setJurisdictionFilter(null);
            onJurisdictionSelect?.(null);
            break;
            
          case '1':
          case '2':
          case '3':
          case '4':
            // Quick layer toggles
            if (ctrlKey) {
              e.preventDefault();
              handleQuickLayerToggle(key);
            }
            break;
        }
      };

      mapContainer.addEventListener('keydown', handleKeyDown);
      
      // Enhanced focus management with accessibility
      mapContainer.addEventListener('focus', () => {
        mapContainer.style.outline = '3px solid #06b6d4';
        mapContainer.style.outlineOffset = '2px';
        mapContainer.style.boxShadow = '0 0 0 5px rgba(6, 182, 212, 0.3)';
        
        // Announce focus to screen readers
        ScreenReaderUtils.announce('Map focused. Use keyboard shortcuts to navigate.', 'polite');
      });
      
      mapContainer.addEventListener('blur', () => {
        mapContainer.style.outline = 'none';
        mapContainer.style.boxShadow = 'none';
      });

      // Cleanup function
      return () => {
        mapContainer.removeEventListener('keydown', handleKeyDown);
      };
    }

    // Mobile-specific optimizations
    if (isMobile && enableMobileOptimization) {
      // Disable double-click zoom on mobile to prevent accidental zooming
      map.doubleClickZoom.disable();
      
      // Add touch-specific event handlers
      let touchStartTime = 0;
      let touchStartPosition = { x: 0, y: 0 };
      
      map.on('touchstart', (e: L.LeafletEvent) => {
        touchStartTime = Date.now();
        const touch = (e.originalEvent as TouchEvent).touches[0];
        touchStartPosition = { x: touch.clientX, y: touch.clientY };
      });
      
      map.on('touchend', (e: L.LeafletEvent) => {
        const touchEndTime = Date.now();
        const touchDuration = touchEndTime - touchStartTime;
        const touch = (e.originalEvent as TouchEvent).changedTouches[0];
        const touchEndPosition = { x: touch.clientX, y: touch.clientY };
        
        // Calculate touch distance
        const touchDistance = Math.sqrt(
          Math.pow(touchEndPosition.x - touchStartPosition.x, 2) +
          Math.pow(touchEndPosition.y - touchStartPosition.y, 2)
        );
        
        // If it's a quick tap (not a drag), close modals
        if (touchDuration < 300 && touchDistance < 10) {
          // Only close if tapping on empty area (not on markers or boundaries)
          const target = e.originalEvent?.target as HTMLElement;
          if (target && target.classList.contains('leaflet-container')) {
            setTimeout(() => {
              setSelectedJurisdiction(null);
              setSelectedHotspot(null);
            }, 100);
          }
        }
      });
    }
  }, [enableKeyboardNavigation, enableMobileOptimization, isMobile, onJurisdictionSelect, onHotspotSelect, hoveredJurisdiction]);

  // Navigation helper functions
  const navigateToNextJurisdiction = useCallback(() => {
    if (filteredBoundaries.length === 0) return;
    
    const currentIndex = hoveredJurisdiction 
      ? filteredBoundaries.findIndex(b => b.id === hoveredJurisdiction.id)
      : -1;
    
    const nextIndex = (currentIndex + 1) % filteredBoundaries.length;
    const nextJurisdiction = filteredBoundaries[nextIndex];
    
    setHoveredJurisdiction(nextJurisdiction);
    
    // Pan to jurisdiction
    if (mapInstance && nextJurisdiction.geometry) {
      try {
        const geoJsonLayer = L.geoJSON(nextJurisdiction.geometry);
        const bounds = geoJsonLayer.getBounds();
        if (bounds.isValid()) {
          mapInstance.panToBounds(bounds, { padding: [50, 50] });
        }
      } catch (err) {
        console.warn('Could not pan to jurisdiction:', err);
      }
    }
  }, [filteredBoundaries, hoveredJurisdiction, mapInstance]);

  const navigateToPreviousJurisdiction = useCallback(() => {
    if (filteredBoundaries.length === 0) return;
    
    const currentIndex = hoveredJurisdiction 
      ? filteredBoundaries.findIndex(b => b.id === hoveredJurisdiction.id)
      : 0;
    
    const prevIndex = currentIndex === 0 ? filteredBoundaries.length - 1 : currentIndex - 1;
    const prevJurisdiction = filteredBoundaries[prevIndex];
    
    setHoveredJurisdiction(prevJurisdiction);
    
    // Pan to jurisdiction
    if (mapInstance && prevJurisdiction.geometry) {
      try {
        const geoJsonLayer = L.geoJSON(prevJurisdiction.geometry);
        const bounds = geoJsonLayer.getBounds();
        if (bounds.isValid()) {
          mapInstance.panToBounds(bounds, { padding: [50, 50] });
        }
      } catch (err) {
        console.warn('Could not pan to jurisdiction:', err);
      }
    }
  }, [filteredBoundaries, hoveredJurisdiction, mapInstance]);

  const handleArrowKeyNavigation = useCallback((key: string, ctrlKey: boolean) => {
    if (!mapInstance) return;
    
    const panDistance = ctrlKey ? 100 : 50; // Larger pan with Ctrl
    const currentCenter = mapInstance.getCenter();
    
    switch (key) {
      case 'ArrowUp':
        mapInstance.panTo([currentCenter.lat + (panDistance / 111000), currentCenter.lng]);
        break;
      case 'ArrowDown':
        mapInstance.panTo([currentCenter.lat - (panDistance / 111000), currentCenter.lng]);
        break;
      case 'ArrowLeft':
        mapInstance.panTo([currentCenter.lat, currentCenter.lng - (panDistance / 111000)]);
        break;
      case 'ArrowRight':
        mapInstance.panTo([currentCenter.lat, currentCenter.lng + (panDistance / 111000)]);
        break;
    }
  }, [mapInstance]);

  const handleQuickLayerToggle = useCallback((key: string) => {
    switch (key) {
      case '1':
        // Toggle state boundaries
        handleConfigChange({
          enabledLayers: {
            ...mapConfig.enabledLayers,
            stateBoundaries: !mapConfig.enabledLayers.stateBoundaries
          }
        });
        break;
      case '2':
        // Toggle district boundaries
        handleConfigChange({
          enabledLayers: {
            ...mapConfig.enabledLayers,
            districtBoundaries: !mapConfig.enabledLayers.districtBoundaries
          }
        });
        break;
      case '3':
        // Toggle court jurisdictions
        handleConfigChange({
          enabledLayers: {
            ...mapConfig.enabledLayers,
            courtJurisdictions: !mapConfig.enabledLayers.courtJurisdictions
          }
        });
        break;
      case '4':
        // Toggle high court jurisdictions
        handleConfigChange({
          enabledLayers: {
            ...mapConfig.enabledLayers,
            highCourtJurisdictions: !mapConfig.enabledLayers.highCourtJurisdictions
          }
        });
        break;
    }
  }, [mapConfig.enabledLayers, handleConfigChange]);

  // Handle modal close
  const handleModalClose = useCallback(() => {
    setSelectedJurisdiction(null);
    setSelectedHotspot(null);
  }, []);

  // Error state
  if (error) {
    return (
      <div className={`legal-jurisdiction-map-error ${className}`}>
        <div className="flex items-center justify-center h-96 bg-slate-900 rounded-lg border border-red-500/30">
          <div className="text-center">
            <div className="text-red-400 text-lg font-semibold mb-2">
              Error Loading Map
            </div>
            <div className="text-gray-400 text-sm">
              {error}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className={`legal-jurisdiction-map-loading ${className}`}>
        <div className="flex items-center justify-center h-96 bg-slate-900 rounded-lg border border-cyan-500/30">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
            <div className="text-cyan-400 text-lg font-semibold mb-2">
              Loading Legal Jurisdiction Map
            </div>
            <div className="text-gray-400 text-sm">
              Preparing boundaries and hotspot data...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`legal-jurisdiction-map relative ${className}`}>
      {/* Map Container */}
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        maxBounds={INDIA_BOUNDS}
        maxBoundsViscosity={1.0}
        className="legal-map-container h-full w-full"
        whenReady={({ target }) => handleMapReady(target)}
        zoomControl={!isMobile} // Hide zoom control on mobile to save space
        attributionControl={false} // We'll add custom attribution
      >
        {/* Base Tile Layer */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={MAX_ZOOM}
        />

        {/* Legal Boundaries Layer */}
        <LegalBoundariesLayer
          boundaries={filteredBoundaries}
          boundaryType={mapConfig.defaultBoundaryType}
          style={mapConfig.boundaryStyles[mapConfig.defaultBoundaryType]}
          interactive={true}
          onBoundaryClick={handleJurisdictionClick}
          onBoundaryHover={handleJurisdictionHover}
          selectedBoundaryId={selectedJurisdiction?.id}
          highlightedBoundaryId={hoveredJurisdiction?.id}
          enabledBoundaryTypes={[
            ...(mapConfig.enabledLayers.stateBoundaries ? [JurisdictionType.STATE] : []),
            ...(mapConfig.enabledLayers.districtBoundaries ? [JurisdictionType.DISTRICT] : []),
            ...(mapConfig.enabledLayers.courtJurisdictions ? [JurisdictionType.COURT_JURISDICTION] : [])
          ]}
          boundaryStyles={mapConfig.boundaryStyles}
          showLabels={!isMobile} // Hide labels on mobile for performance
          labelMinZoom={6}
          enableHoverAnimation={!isMobile} // Disable hover animations on mobile
          enableSelectionAnimation={true}
          zIndex={100}
        />

        {/* High Court Jurisdiction Layer */}
        {mapConfig.enabledLayers.highCourtJurisdictions && (
          <HighCourtJurisdictionLayer
            boundaries={boundaries}
            interactive={true}
            onBoundaryClick={handleJurisdictionClick}
            onBoundaryHover={handleJurisdictionHover}
            selectedBoundaryId={selectedJurisdiction?.id}
            highlightedBoundaryId={hoveredJurisdiction?.id}
            showLabels={!isMobile}
            labelMinZoom={7}
            enableHoverAnimation={!isMobile}
            enableSelectionAnimation={true}
            zIndex={150}
          />
        )}

        {/* Hotspot Overlay Layer */}
        {(mapConfig.enabledLayers.hotspotMarkers || 
          mapConfig.enabledLayers.hotspotClusters || 
          mapConfig.enabledLayers.hotspotHeatmap) && (
          <HotspotOverlayLayer
            hotspots={hotspots}
            displayMode={hotspotDisplayMode}
            jurisdictionFilter={jurisdictionFilter}
            onHotspotClick={handleHotspotClick}
            onHotspotHover={handleHotspotHover}
            style={mapConfig.hotspotStyles}
            showJurisdictionLabels={!isMobile}
            minConfidence={0.5}
            className="hotspot-overlay"
          />
        )}
      </MapContainer>

      {/* Control Panel - Made less intrusive */}
      {showControlPanel && (
        <JurisdictionControlPanel
          config={mapConfig}
          onConfigChange={handleConfigChange}
          jurisdictionStats={jurisdictionStats}
          selectedJurisdiction={selectedJurisdiction?.name}
          onJurisdictionFilter={handleJurisdictionFilter}
          position={controlPanelPosition}
          collapsible={true}
          defaultCollapsed={true}
          className="jurisdiction-control-panel"
        />
      )}

      {/* Jurisdiction Details Modal */}
      {selectedJurisdiction && (
        <JurisdictionDetailsModal
          jurisdiction={selectedJurisdiction}
          hotspots={hotspots}
          onClose={handleModalClose}
          className="jurisdiction-details-modal"
        />
      )}

      {/* Accessibility and Keyboard Shortcuts Help - Hidden by default */}
      {false && enableKeyboardNavigation && (
        <div className="absolute top-4 left-4 z-[999]">
          <details className="bg-white/95 rounded-lg shadow-lg border border-gray-200">
            <summary className="px-3 py-2 text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-50 rounded-lg">
              Keyboard Shortcuts
            </summary>
            <div className="px-3 py-2 text-xs text-gray-600 border-t border-gray-200 space-y-1 min-w-[200px]">
              <div><kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Tab</kbd> Navigate jurisdictions</div>
              <div><kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Enter/Space</kbd> Select jurisdiction</div>
              <div><kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Escape</kbd> Clear selection</div>
              <div><kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Arrow keys</kbd> Pan map</div>
              <div><kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">+/-</kbd> Zoom in/out</div>
              <div><kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Home</kbd> Reset view</div>
              <div><kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">Ctrl+1/2/3/4</kbd> Toggle layers</div>
            </div>
          </details>
        </div>
      )}

      {/* Screen Reader Announcements */}
      <div 
        id="map-announcements" 
        className="sr-only" 
        aria-live="polite" 
        aria-atomic="true"
      >
        {selectedJurisdiction && (
          `Selected jurisdiction: ${selectedJurisdiction.name}, ${selectedJurisdiction.type}`
        )}
        {selectedHotspot && (
          `Selected hotspot: ${selectedHotspot.name}, Risk level: ${selectedHotspot.riskLevel}`
        )}
        {hoveredJurisdiction && !selectedJurisdiction && (
          `Focused on: ${hoveredJurisdiction.name}`
        )}
      </div>

      {/* Custom Attribution - Made smaller and less intrusive */}
      <div className="absolute bottom-1 right-1 bg-white/70 px-1 py-0.5 text-xs text-gray-500 rounded text-[10px]">
        Legal boundaries for reference only
      </div>

      {/* Mobile-specific UI elements */}
      {isMobile && (
        <>
          {/* Mobile zoom controls */}
          <div className="absolute bottom-20 right-4 flex flex-col space-y-2 z-[1000]">
            <button
              onClick={() => mapInstance?.zoomIn()}
              className="w-10 h-10 bg-white/90 rounded-lg shadow-md flex items-center justify-center text-gray-700 hover:bg-white transition-colors"
              aria-label="Zoom in"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
            <button
              onClick={() => mapInstance?.zoomOut()}
              className="w-10 h-10 bg-white/90 rounded-lg shadow-md flex items-center justify-center text-gray-700 hover:bg-white transition-colors"
              aria-label="Zoom out"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
              </svg>
            </button>
          </div>

          {/* Mobile reset view button */}
          <button
            onClick={() => {
              mapInstance?.setView(DEFAULT_INDIA_CENTER, DEFAULT_ZOOM);
              setSelectedJurisdiction(null);
              setJurisdictionFilter(null);
              onJurisdictionSelect?.(null);
            }}
            className="absolute bottom-4 left-4 px-3 py-2 bg-white/90 rounded-lg shadow-md text-sm text-gray-700 hover:bg-white transition-colors z-[1000]"
          >
            Reset View
          </button>
        </>
      )}

      {/* Selection Status Indicator - Hidden to avoid blocking map */}
      {false && (selectedJurisdiction || selectedHotspot) && (
        <div className="absolute top-4 right-4 bg-slate-800/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg shadow-lg p-3 max-w-xs z-[999]">
          {selectedJurisdiction && (
            <div className="text-cyan-400 text-sm font-medium mb-1">
              📍 {selectedJurisdiction.name}
            </div>
          )}
          {selectedHotspot && (
            <div className="text-orange-400 text-sm font-medium mb-1">
              🔥 {selectedHotspot.name}
            </div>
          )}
          <div className="flex items-center justify-between">
            <div className="text-gray-400 text-xs">
              {selectedJurisdiction && `${selectedJurisdiction.type.replace('_', ' ')}`}
              {selectedHotspot && `${selectedHotspot.riskLevel} risk`}
            </div>
            <button
              onClick={handleModalClose}
              className="text-gray-400 hover:text-white transition-colors ml-2"
              aria-label="Clear selection"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Jurisdiction Context Indicator - Hidden to avoid blocking map */}
      {false && hoveredJurisdiction && !selectedJurisdiction && (
        <div className="absolute top-16 right-4 bg-slate-700/90 backdrop-blur-sm rounded-lg shadow-md p-2 max-w-xs z-[998]">
          <div className="text-gray-300 text-xs">
            Hovering: {hoveredJurisdiction.name}
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalJurisdictionMap;