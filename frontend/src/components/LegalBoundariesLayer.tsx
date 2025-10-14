'use client';

import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { LegalBoundary, LayerStyle, JurisdictionType, JurisdictionLevel } from '@/types/legal';

interface LegalBoundariesLayerProps {
  boundaries: LegalBoundary[];
  boundaryType: JurisdictionType | 'all'; // Allow showing all boundary types
  style: LayerStyle;
  interactive: boolean;
  onBoundaryClick?: (boundary: LegalBoundary) => void;
  onBoundaryHover?: (boundary: LegalBoundary | null) => void;
  selectedBoundaryId?: string;
  highlightedBoundaryId?: string;
  // Enhanced styling options
  enabledBoundaryTypes?: JurisdictionType[];
  boundaryStyles?: Record<JurisdictionType, LayerStyle>;
  showLabels?: boolean;
  labelMinZoom?: number;
  // Animation and visual effects
  enableHoverAnimation?: boolean;
  enableSelectionAnimation?: boolean;
  zIndex?: number;
}

const LegalBoundariesLayer: React.FC<LegalBoundariesLayerProps> = ({
  boundaries,
  boundaryType,
  style,
  interactive,
  onBoundaryClick,
  onBoundaryHover,
  selectedBoundaryId,
  highlightedBoundaryId,
  enabledBoundaryTypes = [JurisdictionType.STATE, JurisdictionType.DISTRICT, JurisdictionType.COURT_JURISDICTION],
  boundaryStyles,
  showLabels = false,
  labelMinZoom = 6,
  enableHoverAnimation = true,
  enableSelectionAnimation = true,
  zIndex = 1
}) => {
  const map = useMap();
  const [geoJsonLayers, setGeoJsonLayers] = useState<Map<JurisdictionType, L.GeoJSON>>(new Map());
  const [currentZoom, setCurrentZoom] = useState(map.getZoom());

  // Enhanced professional styles for different jurisdiction types
  const getDefaultStyleForType = (type: JurisdictionType): LayerStyle => {
    const defaultStyles: Record<JurisdictionType, LayerStyle> = {
      [JurisdictionType.STATE]: {
        color: '#1e40af', // Professional deep blue for states
        weight: 3,
        opacity: 0.8,
        fillColor: '#1e40af',
        fillOpacity: 0.1,
        dashArray: undefined
      },
      [JurisdictionType.DISTRICT]: {
        color: '#7c3aed', // Professional purple for districts
        weight: 2,
        opacity: 0.7,
        fillColor: '#7c3aed',
        fillOpacity: 0.08,
        dashArray: '5,5'
      },
      [JurisdictionType.COURT_JURISDICTION]: {
        color: '#059669', // Professional green for court jurisdictions
        weight: 1.5,
        opacity: 0.6,
        fillColor: '#059669',
        fillOpacity: 0.05,
        dashArray: '3,3'
      }
    };
    return defaultStyles[type];
  };

  // Create GeoJSON FeatureCollection from boundaries for a specific type
  const createFeatureCollection = (boundaries: LegalBoundary[], filterType: JurisdictionType): GeoJSON.FeatureCollection => {
    return {
      type: 'FeatureCollection',
      features: boundaries
        .filter(boundary => boundary.type === filterType)
        .map(boundary => ({
          type: 'Feature',
          properties: {
            id: boundary.id,
            name: boundary.name,
            type: boundary.type,
            code: boundary.properties.code,
            level: boundary.properties.level,
            parentJurisdiction: boundary.properties.parentJurisdiction,
            population: boundary.properties.population,
            area: boundary.properties.area,
            headquarters: boundary.properties.headquarters,
            contactInfo: boundary.properties.contactInfo
          },
          geometry: boundary.geometry
        }))
    };
  };

  // Enhanced styling for boundaries with professional legal theme
  const getBoundaryStyle = (
    feature: any, 
    isSelected: boolean, 
    isHighlighted: boolean, 
    jurisdictionType: JurisdictionType
  ): L.PathOptions => {
    // Use custom style for the type if provided, otherwise use default
    const typeStyle = boundaryStyles?.[jurisdictionType] || getDefaultStyleForType(jurisdictionType);
    
    const baseStyle: L.PathOptions = {
      color: typeStyle.color,
      weight: typeStyle.weight,
      opacity: typeStyle.opacity,
      fillColor: typeStyle.fillColor,
      fillOpacity: typeStyle.fillOpacity,
      dashArray: typeStyle.dashArray
    };

    // Enhanced selection state styling with professional colors
    if (isSelected) {
      const selectionColors = {
        [JurisdictionType.STATE]: '#1e3a8a', // Darker blue for selected states
        [JurisdictionType.DISTRICT]: '#6d28d9', // Darker purple for selected districts
        [JurisdictionType.COURT_JURISDICTION]: '#047857' // Darker green for selected courts
      };

      const selectionStyle: L.PathOptions = {
        ...baseStyle,
        color: selectionColors[jurisdictionType],
        weight: typeStyle.weight + 2,
        fillColor: selectionColors[jurisdictionType],
        fillOpacity: Math.min(0.25, typeStyle.fillOpacity + 0.15),
        dashArray: undefined
      };

      // Add professional pulsing animation for selection if enabled
      if (enableSelectionAnimation) {
        selectionStyle.className = `legal-boundary-selected legal-boundary-${jurisdictionType}`;
      }

      return selectionStyle;
    }

    // Enhanced hover state styling with professional colors
    if (isHighlighted) {
      const hoverColors = {
        [JurisdictionType.STATE]: '#3b82f6', // Lighter blue for hover
        [JurisdictionType.DISTRICT]: '#8b5cf6', // Lighter purple for hover
        [JurisdictionType.COURT_JURISDICTION]: '#10b981' // Lighter green for hover
      };

      const hoverStyle: L.PathOptions = {
        ...baseStyle,
        color: hoverColors[jurisdictionType],
        weight: typeStyle.weight + 1,
        fillColor: hoverColors[jurisdictionType],
        fillOpacity: Math.min(0.2, typeStyle.fillOpacity + 0.1)
      };

      // Add professional hover animation if enabled
      if (enableHoverAnimation) {
        hoverStyle.className = `legal-boundary-hover legal-boundary-${jurisdictionType}`;
      }

      return hoverStyle;
    }

    // Add base class for consistent styling
    baseStyle.className = `legal-boundary-${jurisdictionType}`;
    return baseStyle;
  };

  // Style function for GeoJSON layer
  const createStyleFunction = (jurisdictionType: JurisdictionType) => (feature: any) => {
    const isSelected = selectedBoundaryId === feature.properties.id;
    const isHighlighted = highlightedBoundaryId === feature.properties.id;
    return getBoundaryStyle(feature, isSelected, isHighlighted, jurisdictionType);
  };

  // Event handlers for boundary interactions
  const createOnEachFeature = (jurisdictionType: JurisdictionType) => (feature: any, layer: L.Layer) => {
    if (!interactive) return;

    const boundary: LegalBoundary = {
      id: feature.properties.id,
      name: feature.properties.name,
      type: feature.properties.type,
      geometry: feature.geometry,
      properties: {
        code: feature.properties.code,
        level: feature.properties.level,
        parentJurisdiction: feature.properties.parentJurisdiction,
        population: feature.properties.population,
        area: feature.properties.area,
        headquarters: feature.properties.headquarters,
        contactInfo: feature.properties.contactInfo
      }
    };

    // Mouse events
    layer.on({
      mouseover: (e) => {
        const layer = e.target;
        
        // Update style on hover
        if (!selectedBoundaryId || selectedBoundaryId !== feature.properties.id) {
          layer.setStyle(getBoundaryStyle(feature, false, true, jurisdictionType));
        }
        
        // Bring to front based on jurisdiction hierarchy
        const zIndexOffset = {
          [JurisdictionType.STATE]: 100,
          [JurisdictionType.DISTRICT]: 200,
          [JurisdictionType.COURT_JURISDICTION]: 300
        };
        
        if (layer.setZIndexOffset) {
          layer.setZIndexOffset(zIndexOffset[jurisdictionType]);
        } else {
          layer.bringToFront();
        }
        
        // Call hover callback
        if (onBoundaryHover) {
          onBoundaryHover(boundary);
        }
      },
      
      mouseout: (e) => {
        const layer = e.target;
        
        // Reset style on mouse out
        if (!selectedBoundaryId || selectedBoundaryId !== feature.properties.id) {
          layer.setStyle(getBoundaryStyle(feature, false, false, jurisdictionType));
        }
        
        // Reset z-index
        if (layer.setZIndexOffset) {
          layer.setZIndexOffset(zIndex);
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

    // Enhanced tooltip with professional legal information
    const getJurisdictionTypeInfo = (type: JurisdictionType) => {
      const info = {
        [JurisdictionType.STATE]: {
          color: 'text-blue-600',
          icon: '🏛️',
          title: 'State Jurisdiction',
          description: 'Administrative and legal boundary'
        },
        [JurisdictionType.DISTRICT]: {
          color: 'text-purple-600',
          icon: '🏢',
          title: 'District Jurisdiction',
          description: 'District court and administrative area'
        },
        [JurisdictionType.COURT_JURISDICTION]: {
          color: 'text-green-600',
          icon: '⚖️',
          title: 'Court Jurisdiction',
          description: 'Judicial authority area'
        }
      };
      return info[type];
    };

    const typeInfo = getJurisdictionTypeInfo(jurisdictionType);
    
    const tooltipContent = `
      <div class="legal-tooltip">
        <div class="tooltip-header">
          <div class="tooltip-title">${typeInfo.icon} ${boundary.name}</div>
          <div class="service-type-badge ${jurisdictionType.replace('_', '-')}">${typeInfo.title}</div>
        </div>
        <div class="tooltip-content">
          <div class="tooltip-item">
            <div class="tooltip-label">Type</div>
            <div class="tooltip-value">${typeInfo.description}</div>
          </div>
          ${boundary.properties.population ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Population</div>
              <div class="tooltip-value">${boundary.properties.population.toLocaleString()}</div>
            </div>
          ` : ''}
          ${boundary.properties.area ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Area</div>
              <div class="tooltip-value">${boundary.properties.area.toFixed(0)} km²</div>
            </div>
          ` : ''}
          ${boundary.properties.headquarters ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Headquarters</div>
              <div class="tooltip-value">${boundary.properties.headquarters}</div>
            </div>
          ` : ''}
          ${boundary.properties.contactInfo?.phone ? `
            <div class="tooltip-item">
              <div class="tooltip-label">Contact</div>
              <div class="tooltip-value">${boundary.properties.contactInfo.phone}</div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    layer.bindTooltip(tooltipContent, {
      permanent: showLabels && currentZoom >= labelMinZoom,
      direction: 'center',
      className: `legal-tooltip legal-boundary-tooltip-${jurisdictionType.replace('_', '-')}`,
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

  // Update layers when boundaries or configuration changes
  useEffect(() => {
    if (!boundaries.length) return;

    // Remove existing layers
    geoJsonLayers.forEach((layer, type) => {
      if (map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    });

    const newLayers = new Map<JurisdictionType, L.GeoJSON>();

    // Determine which boundary types to show
    const typesToShow = boundaryType === 'all' ? enabledBoundaryTypes : [boundaryType as JurisdictionType];

    // Create layers for each enabled boundary type
    typesToShow.forEach(type => {
      const featureCollection = createFeatureCollection(boundaries, type);
      
      if (featureCollection.features.length === 0) return;

      const layer = L.geoJSON(featureCollection, {
        style: createStyleFunction(type),
        onEachFeature: createOnEachFeature(type),
        pane: `legal-boundaries-${type}` // Use custom panes for z-index control
      });

      // Create custom pane if it doesn't exist
      const paneName = `legal-boundaries-${type}`;
      if (!map.getPane(paneName)) {
        const pane = map.createPane(paneName);
        // Set z-index based on jurisdiction hierarchy (states lowest, courts highest)
        const zIndexValues = {
          [JurisdictionType.STATE]: zIndex + 10,
          [JurisdictionType.DISTRICT]: zIndex + 20,
          [JurisdictionType.COURT_JURISDICTION]: zIndex + 30
        };
        pane.style.zIndex = zIndexValues[type].toString();
      }

      // Add to map
      layer.addTo(map);
      newLayers.set(type, layer);
    });

    setGeoJsonLayers(newLayers);

    return () => {
      newLayers.forEach((layer) => {
        if (map.hasLayer(layer)) {
          map.removeLayer(layer);
        }
      });
    };
  }, [boundaries, boundaryType, enabledBoundaryTypes, boundaryStyles, interactive, map, zIndex]);

  // Update styles when selection or highlight changes
  useEffect(() => {
    geoJsonLayers.forEach((layer, type) => {
      layer.eachLayer((leafletLayer: any) => {
        const feature = leafletLayer.feature;
        const isSelected = selectedBoundaryId === feature.properties.id;
        const isHighlighted = highlightedBoundaryId === feature.properties.id;
        leafletLayer.setStyle(getBoundaryStyle(feature, isSelected, isHighlighted, type));
      });
    });
  }, [selectedBoundaryId, highlightedBoundaryId, geoJsonLayers, boundaryStyles]);

  // Update label visibility based on zoom level
  useEffect(() => {
    if (!showLabels) return;

    geoJsonLayers.forEach((layer) => {
      layer.eachLayer((leafletLayer: any) => {
        const tooltip = leafletLayer.getTooltip();
        if (tooltip) {
          if (currentZoom >= labelMinZoom) {
            tooltip.setOpacity(1);
          } else {
            tooltip.setOpacity(0);
          }
        }
      });
    });
  }, [currentZoom, showLabels, labelMinZoom, geoJsonLayers]);

  // Component doesn't render anything directly - uses Leaflet API
  return null;
};

export default LegalBoundariesLayer;