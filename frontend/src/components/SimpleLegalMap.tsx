'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Component imports
import LegalBoundariesLayer from './LegalBoundariesLayer';

// Type imports
import { 
  LegalBoundary, 
  JurisdictionType,
  LayerStyle
} from '@/types/legal';

// Service imports
import { jurisdictionService } from '@/lib/jurisdictionService';

// Default map configuration for India
const DEFAULT_INDIA_CENTER: [number, number] = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;
const MIN_ZOOM = 4;
const MAX_ZOOM = 12;

// India bounds for map restriction
const INDIA_BOUNDS: L.LatLngBoundsExpression = [
  [6.4627, 68.1097], // Southwest corner
  [35.5044, 97.3953]  // Northeast corner
];

// Clean boundary styles for legal map
const BOUNDARY_STYLES = {
  state: {
    color: '#06b6d4',
    weight: 2,
    opacity: 0.9,
    fillColor: '#06b6d4',
    fillOpacity: 0.15,
    dashArray: undefined
  },
  district: {
    color: '#8b5cf6',
    weight: 1.5,
    opacity: 0.8,
    fillColor: '#8b5cf6',
    fillOpacity: 0.1,
    dashArray: '5,5'
  },
  courtJurisdiction: {
    color: '#f59e0b',
    weight: 1,
    opacity: 0.7,
    fillColor: '#f59e0b',
    fillOpacity: 0.08,
    dashArray: '3,3'
  }
};

interface SimpleLegalMapProps {
  onJurisdictionSelect?: (jurisdiction: LegalBoundary | null) => void;
  showStateLabels?: boolean;
  showDistrictBoundaries?: boolean;
  className?: string;
}

/**
 * Simple Legal Map Component - Clean India map with legal boundaries only
 * No hotspots, no complex controls, just clean legal jurisdiction boundaries
 */
const SimpleLegalMap: React.FC<SimpleLegalMapProps> = ({
  onJurisdictionSelect,
  showStateLabels = true,
  showDistrictBoundaries = true,
  className = ''
}) => {
  const [boundaries, setBoundaries] = useState<LegalBoundary[]>([]);
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<LegalBoundary | null>(null);
  const [hoveredJurisdiction, setHoveredJurisdiction] = useState<LegalBoundary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);

  // Load boundaries
  useEffect(() => {
    const loadBoundaries = async () => {
      try {
        setIsLoading(true);
        const loadedBoundaries = await jurisdictionService.getBoundaries();
        setBoundaries(loadedBoundaries);
      } catch (err) {
        console.error('Error loading boundaries:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadBoundaries();
  }, []);

  // Handle jurisdiction selection
  const handleJurisdictionClick = useCallback((jurisdiction: LegalBoundary) => {
    setSelectedJurisdiction(jurisdiction);
    onJurisdictionSelect?.(jurisdiction);

    // Zoom to jurisdiction bounds
    if (mapInstance && jurisdiction.geometry) {
      try {
        const geoJsonLayer = L.geoJSON(jurisdiction.geometry);
        const bounds = geoJsonLayer.getBounds();
        if (bounds.isValid()) {
          mapInstance.fitBounds(bounds, { 
            padding: [20, 20],
            maxZoom: 8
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

  // Handle map ready
  const handleMapReady = useCallback((map: L.Map) => {
    setMapInstance(map);
    map.setMaxBounds(INDIA_BOUNDS);
  }, []);

  // Filter boundaries for display
  const displayBoundaries = boundaries.filter(boundary => {
    if (boundary.type === JurisdictionType.STATE) return true;
    if (boundary.type === JurisdictionType.DISTRICT) return showDistrictBoundaries;
    return false; // Hide court jurisdictions for cleaner view
  });

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-96 bg-slate-900 rounded-lg ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <div className="text-cyan-400 text-lg font-semibold">Loading Legal Map...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`simple-legal-map relative ${className}`}>
      <MapContainer
        center={DEFAULT_INDIA_CENTER}
        zoom={DEFAULT_ZOOM}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        maxBounds={INDIA_BOUNDS}
        maxBoundsViscosity={1.0}
        className="h-full w-full rounded-lg"
        whenReady={({ target }) => handleMapReady(target)}
        zoomControl={true}
        attributionControl={false}
      >
        {/* Base Tile Layer */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={MAX_ZOOM}
        />

        {/* Legal Boundaries Layer */}
        <LegalBoundariesLayer
          boundaries={displayBoundaries}
          boundaryType="all"
          style={BOUNDARY_STYLES.state}
          interactive={true}
          onBoundaryClick={handleJurisdictionClick}
          onBoundaryHover={handleJurisdictionHover}
          selectedBoundaryId={selectedJurisdiction?.id}
          highlightedBoundaryId={hoveredJurisdiction?.id}
          enabledBoundaryTypes={[
            JurisdictionType.STATE,
            ...(showDistrictBoundaries ? [JurisdictionType.DISTRICT] : [])
          ]}
          boundaryStyles={BOUNDARY_STYLES}
          showLabels={showStateLabels}
          labelMinZoom={6}
          enableHoverAnimation={true}
          enableSelectionAnimation={true}
          zIndex={100}
        />
      </MapContainer>

      {/* Clean Attribution */}
      <div className="absolute bottom-1 right-1 bg-white/80 px-2 py-1 text-xs text-gray-600 rounded">
        Official GoI Boundaries
      </div>
    </div>
  );
};

export default SimpleLegalMap;