'use client';

import React, { useState, useCallback } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { Hotspot } from '../types/fraud';
import { 
  JurisdictionType, 
  BoundaryDisplayMode,
  HotspotJurisdictionMapping,
  HotspotStyles
} from '../types/legal';
import HotspotOverlayLayer from './HotspotOverlayLayer';
import { mockHotspots } from '../../../data/mockHotspots';

// Default styles for hotspot display
const defaultHotspotStyles: HotspotStyles = {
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

interface HotspotJurisdictionExampleProps {
  className?: string;
}

/**
 * Example component demonstrating HotspotOverlayLayer with jurisdiction integration
 */
export const HotspotJurisdictionExample: React.FC<HotspotJurisdictionExampleProps> = ({
  className
}) => {
  const [displayMode, setDisplayMode] = useState<BoundaryDisplayMode>(BoundaryDisplayMode.CLUSTERS);
  const [jurisdictionFilter, setJurisdictionFilter] = useState<{
    jurisdictionId: string;
    jurisdictionType: JurisdictionType;
  } | undefined>();
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [selectedMapping, setSelectedMapping] = useState<HotspotJurisdictionMapping | null>(null);
  const [minConfidence, setMinConfidence] = useState(0.5);

  // Handle hotspot click
  const handleHotspotClick = useCallback((hotspot: Hotspot, mapping: HotspotJurisdictionMapping) => {
    setSelectedHotspot(hotspot);
    setSelectedMapping(mapping);
    console.log('Hotspot clicked:', hotspot.name, 'Jurisdiction:', mapping.jurisdictions);
  }, []);

  // Handle hotspot hover
  const handleHotspotHover = useCallback((hotspot: Hotspot | null, mapping?: HotspotJurisdictionMapping) => {
    if (hotspot && mapping) {
      console.log('Hotspot hovered:', hotspot.name, 'Confidence:', mapping.confidence);
    }
  }, []);

  // Apply jurisdiction filter
  const applyJurisdictionFilter = (jurisdictionId: string, type: JurisdictionType) => {
    setJurisdictionFilter({ jurisdictionId, jurisdictionType: type });
  };

  // Clear jurisdiction filter
  const clearJurisdictionFilter = () => {
    setJurisdictionFilter(undefined);
  };

  return (
    <div className={`hotspot-jurisdiction-example ${className || ''}`}>
      {/* Control Panel */}
      <div className="control-panel bg-white p-4 rounded-lg shadow-md mb-4">
        <h3 className="text-lg font-semibold mb-3">Hotspot Jurisdiction Mapping</h3>
        
        {/* Display Mode Controls */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Display Mode:</label>
          <div className="flex gap-2">
            <button
              onClick={() => setDisplayMode(BoundaryDisplayMode.MARKERS)}
              className={`px-3 py-1 rounded text-sm ${
                displayMode === BoundaryDisplayMode.MARKERS 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              Markers
            </button>
            <button
              onClick={() => setDisplayMode(BoundaryDisplayMode.CLUSTERS)}
              className={`px-3 py-1 rounded text-sm ${
                displayMode === BoundaryDisplayMode.CLUSTERS 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              Clusters
            </button>
            <button
              onClick={() => setDisplayMode(BoundaryDisplayMode.HEATMAP)}
              className={`px-3 py-1 rounded text-sm ${
                displayMode === BoundaryDisplayMode.HEATMAP 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              Heatmap
            </button>
          </div>
        </div>

        {/* Jurisdiction Filter Controls */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Jurisdiction Filter:</label>
          <div className="flex gap-2 mb-2">
            <button
              onClick={() => applyJurisdictionFilter('Maharashtra', JurisdictionType.STATE)}
              className="px-3 py-1 rounded text-sm bg-green-500 text-white hover:bg-green-600"
            >
              Maharashtra
            </button>
            <button
              onClick={() => applyJurisdictionFilter('West Bengal', JurisdictionType.STATE)}
              className="px-3 py-1 rounded text-sm bg-green-500 text-white hover:bg-green-600"
            >
              West Bengal
            </button>
            <button
              onClick={() => applyJurisdictionFilter('Mumbai', JurisdictionType.DISTRICT)}
              className="px-3 py-1 rounded text-sm bg-blue-500 text-white hover:bg-blue-600"
            >
              Mumbai District
            </button>
            <button
              onClick={clearJurisdictionFilter}
              className="px-3 py-1 rounded text-sm bg-gray-500 text-white hover:bg-gray-600"
            >
              Clear Filter
            </button>
          </div>
          {jurisdictionFilter && (
            <div className="text-sm text-gray-600">
              Active filter: {jurisdictionFilter.jurisdictionType} - {jurisdictionFilter.jurisdictionId}
            </div>
          )}
        </div>

        {/* Confidence Threshold */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            Minimum Confidence: {(minConfidence * 100).toFixed(0)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={minConfidence}
            onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Selected Hotspot Info */}
        {selectedHotspot && selectedMapping && (
          <div className="selected-hotspot bg-gray-50 p-3 rounded">
            <h4 className="font-medium mb-2">Selected Hotspot</h4>
            <div className="text-sm space-y-1">
              <div><strong>Name:</strong> {selectedHotspot.name}</div>
              <div><strong>Risk Level:</strong> {selectedHotspot.riskLevel}</div>
              <div><strong>Incidents:</strong> {selectedHotspot.incidentCount}</div>
              <div><strong>State:</strong> {selectedMapping.jurisdictions.state}</div>
              <div><strong>District:</strong> {selectedMapping.jurisdictions.district}</div>
              <div><strong>Court:</strong> {selectedMapping.jurisdictions.courtJurisdiction}</div>
              <div><strong>Confidence:</strong> {(selectedMapping.confidence * 100).toFixed(1)}%</div>
            </div>
          </div>
        )}
      </div>

      {/* Map Container */}
      <div className="map-container h-96 rounded-lg overflow-hidden shadow-md">
        <MapContainer
          center={[20.5937, 78.9629]} // Center of India
          zoom={5}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          <HotspotOverlayLayer
            hotspots={mockHotspots}
            displayMode={displayMode}
            jurisdictionFilter={jurisdictionFilter}
            onHotspotClick={handleHotspotClick}
            onHotspotHover={handleHotspotHover}
            style={defaultHotspotStyles}
            showJurisdictionLabels={true}
            minConfidence={minConfidence}
            className="jurisdiction-integrated-hotspots"
          />
        </MapContainer>
      </div>

      {/* Legend */}
      <div className="legend bg-white p-4 rounded-lg shadow-md mt-4">
        <h4 className="font-medium mb-2">Legend</h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h5 className="text-sm font-medium mb-1">Risk Levels</h5>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-600"></div>
                <span>Critical</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <span>High</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <span>Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Low</span>
              </div>
            </div>
          </div>
          <div>
            <h5 className="text-sm font-medium mb-1">Fraud Types</h5>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <span>ATM</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <span>UPI</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <span>Card</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span>Net Banking</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotspotJurisdictionExample;