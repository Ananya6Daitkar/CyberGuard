'use client';

import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { LegalBoundary, LayerStyle, JurisdictionType } from '@/types/legal';

interface HighCourtJurisdictionLayerProps {
  boundaries: LegalBoundary[];
  interactive: boolean;
  onBoundaryClick?: (boundary: LegalBoundary) => void;
  onBoundaryHover?: (boundary: LegalBoundary | null) => void;
  selectedBoundaryId?: string;
  highlightedBoundaryId?: string;
  showLabels?: boolean;
  labelMinZoom?: number;
  enableHoverAnimation?: boolean;
  enableSelectionAnimation?: boolean;
  zIndex?: number;
}

/**
 * HighCourtJurisdictionLayer - Specialized layer for High Court jurisdiction boundaries
 * Provides enhanced visualization for judicial administrative areas
 */
const HighCourtJurisdictionLayer: React.FC<HighCourtJurisdictionLayerProps> = ({
  boundaries,
  interactive,
  onBoundaryClick,
  onBoundaryHover,
  selectedBoundaryId,
  highlightedBoundaryId,
  showLabels = false,
  labelMinZoom = 6,
  enableHoverAnimation = true,
  enableSelectionAnimation = true,
  zIndex = 50
}) => {
  const map = useMap();
  const [geoJsonLayer, setGeoJsonLayer] = useState<L.GeoJSON | null>(null);
  const [currentZoom, setCurrentZoom] = useState(map.getZoom());

  // High Court jurisdiction style configuration
  const getHighCourtStyle = (isSelected: boolean, isHighlighted: boolean): L.PathOptions => {
    const baseStyle: L.PathOptions = {
      color: '#dc2626', // Red for High Court jurisdictions
      weight: 2.5,
      opacity: 0.8,
      fillColor: '#dc2626',
      fillOpacity: 0.08,
      dashArray: '8,4' // Distinctive dash pattern for High Courts
    };

    if (isSelected) {
      return {
        ...baseStyle,
        color: '#b91c1c', // Darker red for selection
        weight: 3.5,
        fillColor: '#b91c1c',
        fillOpacity: 0.2,
        dashArray: undefined,
        className: 'legal-boundary-high-court selected'
      };
    }

    if (isHighlighted) {
      return {
        ...baseStyle,
        color: '#ef4444', // Lighter red for hover
        weight: 3,
        fillColor: '#ef4444',
        fillOpacity: 0.15,
        className: 'legal-boundary-high-court hover'
      };
    }

    return {
      ...baseStyle,
      className: 'legal-boundary-high-court'
    };
  };

  // Create feature collection for High Court jurisdictions
  const createHighCourtFeatureCollection = (boundaries: LegalBoundary[]): GeoJSON.FeatureCollection => {
    // Filter for High Court related boundaries or create synthetic ones
    const highCourtBoundaries = boundaries.filter(boundary => 
      boundary.properties.level === 'high_court' || 
      boundary.name.toLowerCase().includes('high court') ||
      boundary.type === 'court_jurisdiction'
    );

    return {
      type: 'FeatureCollection',
      features: highCourtBoundaries.map(boundary => ({
        type: 'Feature',
        properties: {
          id: boundary.id,
          name: boundary.name,
          type: 'high_court_jurisdiction',
          code: boundary.properties.code,
          level: 'high_court',
          parentJurisdiction: boundary.properties.parentJurisdiction,
          population: boundary.properties.population,
          area: boundary.properties.area,
          headquarters: boundary.properties.headquarters,
          contactInfo: boundary.properties.contactInfo,
          // High Court specific properties
          highCourtName: boundary.name.includes('High Court') ? boundary.name : `${boundary.name} High Court`,
          establishedYear: boundary.properties.establishedDate ? new Date(boundary.properties.establishedDate).getFullYear() : null,
          chiefJustice: null, // Could be populated from additional data
          jurisdiction: `High Court jurisdiction covering ${boundary.name}`
        },
        geometry: boundary.geometry
      }))
    };
  };

  // Style function for High Court boundaries
  const styleFunction = (feature: any) => {
    const isSelected = selectedBoundaryId === feature.properties.id;
    const isHighlighted = highlightedBoundaryId === feature.properties.id;
    return getHighCourtStyle(isSelected, isHighlighted);
  };

  // Event handlers for High Court boundary interactions
  const onEachFeature = (feature: any, layer: L.Layer) => {
    if (!interactive) return;

    const boundary: LegalBoundary = {
      id: feature.properties.id,
      name: feature.properties.name,
      type: 'court_jurisdiction' as JurisdictionType,
      geometry: feature.geometry,
      properties: {
        code: feature.properties.code,
        level: feature.properties.level,
        parentJurisdiction: feature.properties.parentJurisdiction,
        population: feature.properties.population,
        area: feature.properties.area,
        headquarters: feature.properties.headquarters,
        contactInfo: feature.properties.contactInfo,
        establishedDate: feature.properties.establishedYear ? new Date(feature.properties.establishedYear, 0, 1) : undefined
      }
    };

    // Enhanced mouse events for High Court boundaries
    layer.on({
      mouseover: (e) => {
        const layer = e.target;
        
        // Update style on hover
        if (!selectedBoundaryId || selectedBoundaryId !== feature.properties.id) {
          layer.setStyle(getHighCourtStyle(false, true));
        }
        
        // Bring to front with high z-index
        layer.bringToFront();
        
        // Call hover callback
        if (onBoundaryHover) {
          onBoundaryHover(boundary);
        }
      },
      
      mouseout: (e) => {
        const layer = e.target;
        
        // Reset style on mouse out
        if (!selectedBoundaryId || selectedBoundaryId !== feature.properties.id) {
          layer.setStyle(getHighCourtStyle(false, false));
        }
        
        // Call hover callback with null
        if (onBoundaryHover) {
          onBoundaryHover(null);
        }
      },
      
      click: (e) => {
        // Prevent map click event
        L.DomEvent.stopPropagation(e);
        
        // Call click callback
        if (onBoundaryClick) {
          onBoundaryClick(boundary);
        }
      }
    });

    // Enhanced tooltip for High Court jurisdictions
    const tooltipContent = `
      <div class="legal-tooltip">
        <div class="tooltip-header">
          <div class="tooltip-title">⚖️ ${feature.properties.highCourtName || feature.properties.name}</div>
          <div class="service-type-badge high-court">High Court</div>
        </div>
        <div class="tooltip-content">
          <div class="tooltip-item">
            <div class="tooltip-label">Jurisdiction Type</div>
            <div class="tooltip-value">High Court Judicial Area</div>
          </div>
          <div class="tooltip-item">
            <div class="tooltip-label">Coverage</div>
            <div class="tooltip-value">${feature.properties.jurisdiction || 'Judicial authority area'}</div>
          </div>
          ${feature.properties.population ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Population</div>
              <div class="tooltip-value">${feature.properties.population.toLocaleString()}</div>
            </div>
          ` : ''}
          ${feature.properties.area ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Area</div>
              <div class="tooltip-value">${feature.properties.area.toFixed(0)} km²</div>
            </div>
          ` : ''}
          ${feature.properties.headquarters ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Seat</div>
              <div class="tooltip-value">${feature.properties.headquarters}</div>
            </div>
          ` : ''}
          ${feature.properties.establishedYear ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Established</div>
              <div class="tooltip-value">${feature.properties.establishedYear}</div>
            </div>
          ` : ''}
          ${feature.properties.contactInfo?.phone ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Registry</div>
              <div class="tooltip-value">${feature.properties.contactInfo.phone}</div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    layer.bindTooltip(tooltipContent, {
      permanent: showLabels && currentZoom >= labelMinZoom,
      direction: 'center',
      className: 'legal-tooltip legal-boundary-tooltip-high-court',
      offset: [0, 0],
      opacity: 0.95
    });
  };

  // Track zoom level for label visibility
  useEffect(() => {
    const handleZoomEnd = () => {
      setCurrentZoom(map.getZoom());
    };

    map.on('zoomend', handleZoomEnd);
    return () => {
      map.off('zoomend', handleZoomEnd);
    };
  }, [map]);

  // Create and manage High Court jurisdiction layer
  useEffect(() => {
    if (!boundaries.length) return;

    // Remove existing layer
    if (geoJsonLayer && map.hasLayer(geoJsonLayer)) {
      map.removeLayer(geoJsonLayer);
    }

    const featureCollection = createHighCourtFeatureCollection(boundaries);
    
    if (featureCollection.features.length === 0) {
      setGeoJsonLayer(null);
      return;
    }

    // Create custom pane for High Court boundaries
    const paneName = 'high-court-boundaries';
    if (!map.getPane(paneName)) {
      const pane = map.createPane(paneName);
      pane.style.zIndex = (zIndex + 40).toString(); // Higher than regular boundaries
    }

    const layer = L.geoJSON(featureCollection, {
      style: styleFunction,
      onEachFeature: onEachFeature,
      pane: paneName
    });

    // Add to map
    layer.addTo(map);
    setGeoJsonLayer(layer);

    return () => {
      if (map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    };
  }, [boundaries, interactive, map, zIndex]);

  // Update styles when selection or highlight changes
  useEffect(() => {
    if (!geoJsonLayer) return;

    geoJsonLayer.eachLayer((leafletLayer: any) => {
      const feature = leafletLayer.feature;
      const isSelected = selectedBoundaryId === feature.properties.id;
      const isHighlighted = highlightedBoundaryId === feature.properties.id;
      leafletLayer.setStyle(getHighCourtStyle(isSelected, isHighlighted));
    });
  }, [selectedBoundaryId, highlightedBoundaryId, geoJsonLayer]);

  // Update label visibility based on zoom level
  useEffect(() => {
    if (!showLabels || !geoJsonLayer) return;

    geoJsonLayer.eachLayer((leafletLayer: any) => {
      const tooltip = leafletLayer.getTooltip();
      if (tooltip) {
        if (currentZoom >= labelMinZoom) {
          tooltip.setOpacity(1);
        } else {
          tooltip.setOpacity(0);
        }
      }
    });
  }, [currentZoom, showLabels, labelMinZoom, geoJsonLayer]);

  // Component doesn't render anything directly - uses Leaflet API
  return null;
};

export default HighCourtJurisdictionLayer;