'use client';

import React, { useMemo, useCallback, useEffect, useState, useRef } from 'react';
import { Marker, Popup, useMap } from 'react-leaflet';
// import MarkerClusterGroup from 'react-leaflet-cluster'; // Package not installed
import L from 'leaflet';
import { 
  MarkerRenderingOptimizer, 
  PerformanceMonitor, 
  debounce, 
  throttle 
} from '../lib/performanceOptimizations';
import {
  ensureMinimumTouchTarget,
  createAccessibleMarkerLabel,
  generateAriaAttributes,
  ARIA_ROLES,
  KEYBOARD_KEYS,
  setupKeyboardNavigation,
  ScreenReaderUtils
} from '../lib/accessibilityUtils';
import { 
  Hotspot, 
  RiskLevel, 
  FraudType 
} from '../types/fraud';
import { 
  JurisdictionType, 
  BoundaryDisplayMode,
  HotspotJurisdictionMapping,
  HotspotStyles,
  EnhancedHotspot
} from '../types/legal';
import { LEGAL_MARKER_CONFIG } from '../types/legalTransformation';
import {
  filterHotspotsByJurisdiction,
  createEnhancedHotspot,
  groupHotspotsByJurisdiction,
  batchCreateHotspotMappings
} from '../lib/hotspotJurisdictionService';
import { useMobileDetection } from '../hooks/useMobileDetection';

// Legal service colors for professional legal theme
const LEGAL_SERVICE_COLORS = {
  'COURT': '#1e40af',        // Deep blue for courts
  'LEGAL_AID': '#059669',    // Green for legal aid
  'POLICE_STATION': '#dc2626', // Red for police stations
  'LAWYER_OFFICE': '#7c3aed'  // Purple for lawyer offices
};

// Service level colors for jurisdiction context
const SERVICE_LEVEL_COLORS = {
  'BASIC': '#6b7280',        // Gray for basic services
  'INTERMEDIATE': '#f59e0b', // Amber for intermediate
  'COMPREHENSIVE': '#10b981', // Emerald for comprehensive
  'SPECIALIZED': '#8b5cf6'   // Violet for specialized
};

// Legacy support - map risk levels to service levels
const RISK_TO_SERVICE_COLORS = {
  [RiskLevel.LOW]: SERVICE_LEVEL_COLORS.BASIC,
  [RiskLevel.MEDIUM]: SERVICE_LEVEL_COLORS.INTERMEDIATE,
  [RiskLevel.HIGH]: SERVICE_LEVEL_COLORS.COMPREHENSIVE,
  [RiskLevel.CRITICAL]: SERVICE_LEVEL_COLORS.SPECIALIZED
};

// Legacy support - map fraud types to legal services
const FRAUD_TO_LEGAL_COLORS = {
  [FraudType.ATM]: LEGAL_SERVICE_COLORS.POLICE_STATION,
  [FraudType.UPI]: LEGAL_SERVICE_COLORS.COURT,
  [FraudType.CARD]: LEGAL_SERVICE_COLORS.LEGAL_AID,
  [FraudType.NET_BANKING]: LEGAL_SERVICE_COLORS.LAWYER_OFFICE
};

interface HotspotOverlayLayerProps {
  hotspots: Hotspot[];
  displayMode: 'markers' | 'clusters' | 'heatmap';
  jurisdictionFilter?: string;
  onHotspotClick: (hotspot: Hotspot) => void;
  onHotspotHover?: (hotspot: Hotspot | null) => void;
  style: HotspotStyles;
  showJurisdictionLabels?: boolean;
  minConfidence?: number;
  className?: string;
}

/**
 * HotspotOverlayLayer - Renders hotspots with jurisdiction integration
 * Supports filtering by jurisdiction, visual association with boundaries,
 * and jurisdiction-aware clustering
 */
export const HotspotOverlayLayer: React.FC<HotspotOverlayLayerProps> = ({
  hotspots,
  displayMode,
  jurisdictionFilter,
  onHotspotClick,
  onHotspotHover,
  style,
  showJurisdictionLabels = true,
  minConfidence = 0.5,
  className
}) => {
  const map = useMap();
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);
  const { isMobile, isTablet, isTouchDevice } = useMobileDetection();

  // Performance monitoring refs
  const renderCountRef = useRef(0);
  const lastRenderTimeRef = useRef(0);

  // Calculate responsive marker size based on device and risk level with performance optimization
  const calculateMarkerSize = useCallback((riskLevel: RiskLevel): number => {
    PerformanceMonitor.startMeasurement('marker-size-calculation');
    
    let baseSize: number;
    
    // Determine base size from risk level using new reduced configuration
    switch (riskLevel) {
      case RiskLevel.CRITICAL:
        baseSize = LEGAL_MARKER_CONFIG.maxRadius;
        break;
      case RiskLevel.HIGH:
        baseSize = Math.round(LEGAL_MARKER_CONFIG.maxRadius * 0.8);
        break;
      case RiskLevel.MEDIUM:
        baseSize = LEGAL_MARKER_CONFIG.baseRadius;
        break;
      case RiskLevel.LOW:
      default:
        baseSize = LEGAL_MARKER_CONFIG.minRadius;
        break;
    }

    // Apply responsive scaling
    if (isMobile) {
      baseSize = Math.round(baseSize * LEGAL_MARKER_CONFIG.responsive.mobile);
    } else if (isTablet) {
      baseSize = Math.round(baseSize * LEGAL_MARKER_CONFIG.responsive.tablet);
    }

    // Ensure minimum touch target size for accessibility using utility
    baseSize = ensureMinimumTouchTarget(baseSize, isTouchDevice);

    PerformanceMonitor.endMeasurement('marker-size-calculation');
    return baseSize;
  }, [isMobile, isTablet, isTouchDevice]);

  // Create jurisdiction mappings for all hotspots
  const hotspotMappings = useMemo(() => {
    return batchCreateHotspotMappings(hotspots);
  }, [hotspots]);

  // Filter hotspots based on jurisdiction and confidence
  const filteredHotspots = useMemo(() => {
    let filtered = hotspots;

    // Apply confidence threshold
    filtered = filtered.filter(hotspot => {
      const mapping = hotspotMappings.find(m => m.hotspotId === hotspot.id);
      return mapping && mapping.confidence >= minConfidence;
    });

    return filtered;
  }, [hotspots, minConfidence, hotspotMappings]);

  // Group hotspots by jurisdiction for clustering
  const jurisdictionGroups = useMemo(() => {
    return groupHotspotsByJurisdiction(
      filteredHotspots,
      JurisdictionType.STATE
    );
  }, [filteredHotspots]);

  // Create custom icons based on legal service type and jurisdiction context with performance optimization
  const createHotspotIcon = useCallback((hotspot: Hotspot, mapping: HotspotJurisdictionMapping) => {
    PerformanceMonitor.startMeasurement('marker-icon-creation');
    
    // Map fraud data to legal services for professional appearance
    const serviceColor = RISK_TO_SERVICE_COLORS[hotspot.riskLevel];
    const legalServiceColor = FRAUD_TO_LEGAL_COLORS[hotspot.dominantFraudType];
    
    // Add jurisdiction context to icon
    const isSelected = jurisdictionFilter && (
      mapping.jurisdictions.state === jurisdictionFilter ||
      mapping.jurisdictions.district === jurisdictionFilter ||
      mapping.jurisdictions.courtJurisdiction === jurisdictionFilter
    );

    // Use new responsive marker sizing
    const size = calculateMarkerSize(hotspot.riskLevel);
    
    const opacity = mapping.confidence * LEGAL_MARKER_CONFIG.opacity;

    // Get appropriate icon based on fraud type mapped to legal service
    const getServiceIcon = (fraudType: FraudType) => {
      switch (fraudType) {
        case FraudType.ATM: return '🚔'; // Police station
        case FraudType.UPI: return '⚖️'; // Court
        case FraudType.CARD: return '🤝'; // Legal aid
        case FraudType.NET_BANKING: return '👨‍💼'; // Lawyer office
        default: return '⚖️';
      }
    };

    const serviceIcon = getServiceIcon(hotspot.dominantFraudType);

    // Create accessible label for the marker
    const getServiceType = (fraudType: FraudType) => {
      switch (fraudType) {
        case FraudType.ATM: return 'Police Station';
        case FraudType.UPI: return 'Court';
        case FraudType.CARD: return 'Legal Aid Center';
        case FraudType.NET_BANKING: return 'Lawyer Office';
        default: return 'Legal Service';
      }
    };

    const getServiceLevel = (riskLevel: RiskLevel) => {
      switch (riskLevel) {
        case RiskLevel.LOW: return 'Basic';
        case RiskLevel.MEDIUM: return 'Intermediate';
        case RiskLevel.HIGH: return 'Comprehensive';
        case RiskLevel.CRITICAL: return 'Specialized';
        default: return 'Basic';
      }
    };

    const accessibleLabel = createAccessibleMarkerLabel(
      hotspot.name,
      getServiceType(hotspot.dominantFraudType),
      getServiceLevel(hotspot.riskLevel)
    );

    // Use optimized marker creation for better performance with accessibility
    const optimizedIcon = MarkerRenderingOptimizer.createOptimizedMarker(
      size,
      serviceColor,
      serviceIcon,
      isSelected,
      mapping.confidence
    );

    // Add accessibility attributes to the icon
    if (optimizedIcon.options.html) {
      const ariaAttributes = generateAriaAttributes({
        label: accessibleLabel,
        role: ARIA_ROLES.BUTTON,
        expanded: false
      });
      
      // Update HTML with accessibility attributes
      const parser = new DOMParser();
      const doc = parser.parseFromString(optimizedIcon.options.html, 'text/html');
      const markerElement = doc.querySelector('.legal-service-marker, img');
      
      if (markerElement) {
        Object.entries(ariaAttributes).forEach(([key, value]) => {
          markerElement.setAttribute(key, value.toString());
        });
        
        // Add tabindex for keyboard navigation
        markerElement.setAttribute('tabindex', '0');
        
        // Add focus styles
        markerElement.setAttribute('style', 
          (markerElement.getAttribute('style') || '') + 
          '; outline: none; transition: box-shadow 0.2s ease;'
        );
        
        optimizedIcon.options.html = doc.body.innerHTML;
      }
    }

    PerformanceMonitor.endMeasurement('marker-icon-creation');
    return optimizedIcon;
  }, [jurisdictionFilter, className, calculateMarkerSize]);

  // Create cluster icon with legal service context
  const createClusterIcon = useCallback((cluster: any) => {
    const count = cluster.getChildCount();
    const markers = cluster.getAllChildMarkers();
    
    // Analyze jurisdiction distribution in cluster
    const jurisdictions = new Set();
    const serviceLevels = { [RiskLevel.CRITICAL]: 0, [RiskLevel.HIGH]: 0, [RiskLevel.MEDIUM]: 0, [RiskLevel.LOW]: 0 };
    
    markers.forEach((marker: any) => {
      const hotspotId = marker.options.hotspotId;
      const mapping = hotspotMappings.find(m => m.hotspotId === hotspotId);
      if (mapping) {
        jurisdictions.add(mapping.jurisdictions.state);
        const hotspot = hotspots.find(h => h.id === hotspotId);
        if (hotspot) {
          serviceLevels[hotspot.riskLevel]++;
        }
      }
    });

    // Determine cluster color based on highest service level (mapped from risk level)
    let clusterColor = SERVICE_LEVEL_COLORS.BASIC;
    if (serviceLevels[RiskLevel.CRITICAL] > 0) clusterColor = SERVICE_LEVEL_COLORS.SPECIALIZED;
    else if (serviceLevels[RiskLevel.HIGH] > 0) clusterColor = SERVICE_LEVEL_COLORS.COMPREHENSIVE;
    else if (serviceLevels[RiskLevel.MEDIUM] > 0) clusterColor = SERVICE_LEVEL_COLORS.INTERMEDIATE;

    // Apply reduced cluster sizing with responsive behavior
    let baseSize = count < 10 ? 40 : count < 100 ? 50 : 60; // Professional sizing
    baseSize = Math.round(baseSize * LEGAL_MARKER_CONFIG.scaleFactor);
    
    // Apply responsive scaling
    if (isMobile) {
      baseSize = Math.round(baseSize * LEGAL_MARKER_CONFIG.responsive.mobile);
    } else if (isTablet) {
      baseSize = Math.round(baseSize * LEGAL_MARKER_CONFIG.responsive.tablet);
    }

    // Ensure minimum touch target for accessibility
    if (isTouchDevice) {
      baseSize = Math.max(baseSize, 44);
    }

    const jurisdictionCount = jurisdictions.size;
    const fontSize = baseSize < 35 ? '11px' : baseSize < 45 ? '12px' : baseSize < 55 ? '14px' : '16px';
    const badgeSize = Math.max(10, Math.round(baseSize * 0.2));

    // Determine cluster size class for styling
    const sizeClass = count < 10 ? 'small' : count < 100 ? 'medium' : 'large';

    return L.divIcon({
      html: `
        <div class="legal-cluster-marker ${sizeClass}" style="
          width: ${baseSize}px;
          height: ${baseSize}px;
          background: linear-gradient(135deg, ${clusterColor} 0%, ${clusterColor}dd 100%);
          border: 3px solid white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: ${fontSize};
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          position: relative;
          opacity: ${LEGAL_MARKER_CONFIG.opacity};
          transition: all 0.3s ease;
        ">
          <span>${count}</span>
          ${jurisdictionCount > 1 ? `
            <div style="
              position: absolute;
              top: -3px;
              right: -3px;
              width: ${badgeSize}px;
              height: ${badgeSize}px;
              background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
              border: 2px solid white;
              border-radius: 50%;
              font-size: ${Math.max(7, Math.round(badgeSize * 0.5))}px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 600;
              box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            ">${jurisdictionCount}</div>
          ` : ''}
        </div>
      `,
      className: `legal-cluster-marker ${sizeClass}`,
      iconSize: [baseSize, baseSize],
      iconAnchor: [baseSize / 2, baseSize / 2]
    });
  }, [hotspotMappings, hotspots, isMobile, isTablet, isTouchDevice]);

  // Handle hotspot click with jurisdiction context - throttled for performance
  const handleHotspotClick = useCallback(
    throttle((hotspot: Hotspot) => {
      PerformanceMonitor.startMeasurement('hotspot-click-handler');
      onHotspotClick(hotspot);
      PerformanceMonitor.endMeasurement('hotspot-click-handler');
    }, 100),
    [onHotspotClick]
  );

  // Handle hotspot hover with jurisdiction context - debounced for performance
  const handleHotspotHover = useCallback(
    debounce((hotspot: Hotspot | null) => {
      PerformanceMonitor.startMeasurement('hotspot-hover-handler');
      if (hotspot) {
        setHoveredHotspot(hotspot.id);
        onHotspotHover?.(hotspot);
      } else {
        setHoveredHotspot(null);
        onHotspotHover?.(null);
      }
      PerformanceMonitor.endMeasurement('hotspot-hover-handler');
    }, 50),
    [onHotspotHover]
  );

  // Create popup content with legal service information
  const createPopupContent = useCallback((hotspot: Hotspot, mapping: HotspotJurisdictionMapping) => {
    const enhancedHotspot = createEnhancedHotspot(hotspot);
    
    // Map fraud data to legal service terminology
    const getServiceType = (fraudType: FraudType) => {
      switch (fraudType) {
        case FraudType.ATM: return 'Police Station';
        case FraudType.UPI: return 'Court';
        case FraudType.CARD: return 'Legal Aid Center';
        case FraudType.NET_BANKING: return 'Lawyer Office';
        default: return 'Legal Service';
      }
    };

    const getServiceLevel = (riskLevel: RiskLevel) => {
      switch (riskLevel) {
        case RiskLevel.LOW: return 'Basic';
        case RiskLevel.MEDIUM: return 'Intermediate';
        case RiskLevel.HIGH: return 'Comprehensive';
        case RiskLevel.CRITICAL: return 'Specialized';
        default: return 'Basic';
      }
    };

    const serviceType = getServiceType(hotspot.dominantFraudType);
    const serviceLevel = getServiceLevel(hotspot.riskLevel);
    
    return (
      <div className="legal-popup">
        <div className="popup-header">
          <h3 className="popup-title">{hotspot.name}</h3>
          <span className={`service-level-badge ${serviceLevel.toLowerCase()}`}>
            {serviceLevel}
          </span>
        </div>
        
        <div className="popup-content">
          <div className="info-section">
            <div className="info-section-title">Service Information</div>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Service Type:</span>
                <span className="info-value">{serviceType}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Service Level:</span>
                <span className="info-value">{serviceLevel}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Cases Handled:</span>
                <span className="info-value">{hotspot.incidentCount}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Total Value:</span>
                <span className="info-value">₹{hotspot.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
          
          {showJurisdictionLabels && (
            <div className="info-section">
              <div className="info-section-title">Jurisdiction Details</div>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">State:</span>
                  <span className="info-value">{mapping.jurisdictions.state}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">District:</span>
                  <span className="info-value">{mapping.jurisdictions.district}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Court:</span>
                  <span className="info-value">{mapping.jurisdictions.courtJurisdiction}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Agency:</span>
                  <span className="info-value">{enhancedHotspot.legalContext.investigatingAgency}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }, [showJurisdictionLabels]);

  // Render markers based on display mode with performance optimization
  const renderHotspots = useCallback(() => {
    PerformanceMonitor.startMeasurement('hotspot-rendering');
    renderCountRef.current++;
    lastRenderTimeRef.current = Date.now();

    const renderMarkers = () => {
      return filteredHotspots.map(hotspot => {
        const mapping = hotspotMappings.find(m => m.hotspotId === hotspot.id);
        if (!mapping) return null;

        // Create accessible marker with keyboard support
        const MarkerComponent = () => {
          const markerRef = useRef<L.Marker>(null);
          
          useEffect(() => {
            const marker = markerRef.current;
            if (!marker) return;
            
            const markerElement = marker.getElement();
            if (!markerElement) return;
            
            // Setup keyboard navigation
            const cleanup = setupKeyboardNavigation(
              markerElement,
              {
                enableEnterActivation: true,
                enableSpaceActivation: true,
                enableEscapeClose: true,
                customKeyHandlers: {
                  [KEYBOARD_KEYS.TAB]: (e) => {
                    // Allow default tab behavior for navigation between markers
                  }
                }
              },
              () => {
                // On activation (Enter/Space)
                handleHotspotClick(hotspot);
                ScreenReaderUtils.announce(
                  `Selected ${hotspot.name} legal service point`
                );
              },
              () => {
                // On close (Escape)
                handleHotspotHover(null);
                ScreenReaderUtils.announce('Selection cleared');
              }
            );
            
            // Add focus event handlers
            const handleFocus = () => {
              markerElement.style.boxShadow = '0 0 0 3px rgba(6, 182, 212, 0.5)';
              handleHotspotHover(hotspot);
            };
            
            const handleBlur = () => {
              markerElement.style.boxShadow = '';
              // Don't clear hover on blur as it might be intentional navigation
            };
            
            markerElement.addEventListener('focus', handleFocus);
            markerElement.addEventListener('blur', handleBlur);
            
            return () => {
              cleanup();
              markerElement.removeEventListener('focus', handleFocus);
              markerElement.removeEventListener('blur', handleBlur);
            };
          }, []);
          
          return (
            <Marker
              ref={markerRef}
              key={hotspot.id}
              position={[hotspot.location.latitude, hotspot.location.longitude]}
              icon={createHotspotIcon(hotspot, mapping)}
              eventHandlers={{
                click: () => handleHotspotClick(hotspot),
                mouseover: () => handleHotspotHover(hotspot),
                mouseout: () => handleHotspotHover(null)
              }}
            >
              <Popup>
                {createPopupContent(hotspot, mapping)}
              </Popup>
            </Marker>
          );
        };
        
        return <MarkerComponent key={hotspot.id} />;
      });
    };

    const result = displayMode === 'clusters' ? (
      <div>
        {/* MarkerClusterGroup not available - using regular markers */}
        {renderMarkers()}
      </div>
    ) : (
      <>
        {renderMarkers()}
      </>
    );

    PerformanceMonitor.endMeasurement('hotspot-rendering');
    return result;
  }, [filteredHotspots, hotspotMappings, displayMode, createHotspotIcon, handleHotspotClick, handleHotspotHover, createPopupContent]);

  // Update map view when jurisdiction filter changes
  useEffect(() => {
    if (filteredHotspots.length > 0) {
      const bounds = L.latLngBounds(
        filteredHotspots.map(hotspot => [hotspot.location.latitude, hotspot.location.longitude])
      );
      
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [20, 20] });
      }
    }
  }, [filteredHotspots, map]);

  return (
    <div className={`hotspot-overlay-layer ${className || ''}`}>
      {renderHotspots()}
      
      {/* Jurisdiction filter indicator */}
      {jurisdictionFilter && (
        <div className="absolute top-4 left-4 bg-white p-2 rounded shadow-md z-1000">
          <div className="text-xs font-medium text-gray-600">
            Filtered by: {jurisdictionFilter}
          </div>
          <div className="text-xs text-gray-500">
            Showing {filteredHotspots.length} of {hotspots.length} hotspots
          </div>
        </div>
      )}
    </div>
  );
};

export default HotspotOverlayLayer;