'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import dynamic from 'next/dynamic';
import { LegalBoundary, LegalMapConfig, JurisdictionType, JurisdictionStatistics, LayerStyle } from '@/types/legal';
import { Hotspot } from '@/types';
import { mockHotspots } from '@/data/mockHotspots';
import { jurisdictionService } from '@/lib/jurisdictionService';
import { JurisdictionControlPanel } from './JurisdictionControlPanel';
import { LEGAL_MARKER_CONFIG } from '@/types/legalTransformation';

// Dynamic imports to avoid SSR issues
const LegalBoundariesLayer = dynamic(() => import('./LegalBoundariesLayer'), { ssr: false });
const HotspotOverlayLayer = dynamic(() => import('./HotspotOverlayLayer'), { ssr: false });

interface IndiaLegalMapProps {
  className?: string;
  initialCenter?: [number, number];
  initialZoom?: number;
  onJurisdictionSelect?: (jurisdiction: LegalBoundary | null) => void;
  onHotspotSelect?: (hotspot: Hotspot | null) => void;
}

const IndiaLegalMap: React.FC<IndiaLegalMapProps> = ({
  className = '',
  initialCenter = [20.5937, 78.9629],
  initialZoom = 5,
  onJurisdictionSelect,
  onHotspotSelect
}) => {
  // State management
  const [boundaries, setBoundaries] = useState<LegalBoundary[]>([]);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string | null>(null);
  const [highlightedJurisdiction, setHighlightedJurisdiction] = useState<string | null>(null);
  const [jurisdictionStats, setJurisdictionStats] = useState<JurisdictionStatistics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Map configuration
  const [config, setConfig] = useState<LegalMapConfig>({
    defaultBoundaryType: JurisdictionType.STATE,
    enabledLayers: {
      stateBoundaries: true,
      districtBoundaries: false,
      courtJurisdictions: false,
      hotspotMarkers: true,
      hotspotClusters: false,
      hotspotHeatmap: false
    },
    boundaryStyles: {
      [JurisdictionType.STATE]: {
        color: '#06b6d4',
        weight: 2,
        opacity: 0.8,
        fillColor: '#06b6d4',
        fillOpacity: 0.1
      },
      [JurisdictionType.DISTRICT]: {
        color: '#8b5cf6',
        weight: 1.5,
        opacity: 0.7,
        fillColor: '#8b5cf6',
        fillOpacity: 0.08,
        dashArray: '5,5'
      },
      [JurisdictionType.COURT_JURISDICTION]: {
        color: '#f59e0b',
        weight: 1,
        opacity: 0.6,
        fillColor: '#f59e0b',
        fillOpacity: 0.05,
        dashArray: '3,3'
      }
    },
    hotspotStyles: {
      marker: {
        radius: LEGAL_MARKER_CONFIG.baseRadius, // Updated to use new reduced size
        fillColor: '#dc2626',
        color: '#ffffff',
        weight: LEGAL_MARKER_CONFIG.strokeWidth, // Updated to use new stroke width
        opacity: LEGAL_MARKER_CONFIG.opacity, // Updated to use new opacity
        fillOpacity: 0.8
      },
      cluster: {
        maxClusterRadius: Math.round(40 * LEGAL_MARKER_CONFIG.scaleFactor), // Reduced cluster radius
        showCoverageOnHover: true,
        zoomToBoundsOnClick: true
      },
      heatmap: {
        radius: Math.round(20 * LEGAL_MARKER_CONFIG.scaleFactor), // Reduced heatmap radius
        blur: 12, // Slightly reduced blur
        maxZoom: 17,
        gradient: {
          0.0: 'blue',
          0.5: 'lime',
          0.7: 'yellow',
          1.0: 'red'
        }
      }
    }
  });

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Load boundaries and hotspots
        const [boundariesData, hotspotsData] = await Promise.all([
          jurisdictionService.getBoundaries(),
          Promise.resolve(mockHotspots) // Using mock data for now
        ]);

        setBoundaries(boundariesData);
        setHotspots(hotspotsData);

        // Calculate jurisdiction statistics
        const stats = await jurisdictionService.calculateJurisdictionStatistics(
          boundariesData,
          hotspotsData
        );
        setJurisdictionStats(stats);

      } catch (err) {
        console.error('Error loading legal map data:', err);
        setError('Failed to load legal map data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Handle configuration changes
  const handleConfigChange = (newConfig: Partial<LegalMapConfig>) => {
    setConfig(prev => ({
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
  };

  // Handle jurisdiction selection
  const handleJurisdictionClick = (jurisdiction: LegalBoundary) => {
    const newSelectedId = selectedJurisdiction === jurisdiction.id ? null : jurisdiction.id;
    setSelectedJurisdiction(newSelectedId);
    
    if (onJurisdictionSelect) {
      onJurisdictionSelect(newSelectedId ? jurisdiction : null);
    }
  };

  // Handle jurisdiction hover
  const handleJurisdictionHover = (jurisdiction: LegalBoundary | null) => {
    setHighlightedJurisdiction(jurisdiction?.id || null);
  };

  // Handle hotspot selection
  const handleHotspotClick = (hotspot: Hotspot) => {
    if (onHotspotSelect) {
      onHotspotSelect(hotspot);
    }
  };

  // Handle jurisdiction filtering
  const handleJurisdictionFilter = (jurisdictionId: string | null) => {
    setSelectedJurisdiction(jurisdictionId);
  };

  // Filter hotspots based on selected jurisdiction
  const filteredHotspots = useMemo(() => {
    if (!selectedJurisdiction) return hotspots;
    
    return hotspots.filter(hotspot => {
      // This would use the jurisdiction mapping service to check if hotspot is in jurisdiction
      // For now, return all hotspots
      return true;
    });
  }, [hotspots, selectedJurisdiction]);

  // Get enabled boundary types
  const enabledBoundaryTypes = useMemo(() => {
    const types: JurisdictionType[] = [];
    if (config.enabledLayers.stateBoundaries) types.push(JurisdictionType.STATE);
    if (config.enabledLayers.districtBoundaries) types.push(JurisdictionType.DISTRICT);
    if (config.enabledLayers.courtJurisdictions) types.push(JurisdictionType.COURT_JURISDICTION);
    return types;
  }, [config.enabledLayers]);

  // Get hotspot display mode
  const hotspotDisplayMode = useMemo(() => {
    if (config.enabledLayers.hotspotClusters) return 'clusters';
    if (config.enabledLayers.hotspotHeatmap) return 'heatmap';
    if (config.enabledLayers.hotspotMarkers) return 'markers';
    return 'none';
  }, [config.enabledLayers]);

  if (isLoading) {
    return (
      <div className={`relative w-full h-full bg-slate-900 flex items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <div className="text-cyan-400 text-lg">Loading Legal Jurisdiction Map...</div>
          <div className="text-gray-400 text-sm mt-2">Preparing boundaries and hotspot data</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`relative w-full h-full bg-slate-900 flex items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="text-red-400 text-lg mb-2">⚠️ Error Loading Map</div>
          <div className="text-gray-400 text-sm">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* Map Container */}
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        className="w-full h-full"
        zoomControl={false}
        attributionControl={false}
        maxBounds={[[6.4627, 68.1097], [37.6, 97.25]]} // India bounds
        maxBoundsViscosity={1.0}
        minZoom={4}
        maxZoom={15}
      >
        {/* Base Tile Layer */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | CyberGuard Legal Map'
        />

        {/* Legal Boundaries Layer */}
        {boundaries.length > 0 && (
          <LegalBoundariesLayer
            boundaries={boundaries}
            boundaryType="all"
            style={config.boundaryStyles[config.defaultBoundaryType]}
            interactive={true}
            onBoundaryClick={handleJurisdictionClick}
            onBoundaryHover={handleJurisdictionHover}
            selectedBoundaryId={selectedJurisdiction}
            highlightedBoundaryId={highlightedJurisdiction}
            enabledBoundaryTypes={enabledBoundaryTypes}
            boundaryStyles={config.boundaryStyles}
            showLabels={true}
            labelMinZoom={6}
            enableHoverAnimation={true}
            enableSelectionAnimation={true}
            zIndex={100}
          />
        )}

        {/* Hotspot Overlay Layer */}
        {filteredHotspots.length > 0 && hotspotDisplayMode !== 'none' && (
          <HotspotOverlayLayer
            hotspots={filteredHotspots}
            displayMode={hotspotDisplayMode as any}
            jurisdictionFilter={selectedJurisdiction}
            onHotspotClick={handleHotspotClick}
            style={config.hotspotStyles}
          />
        )}
      </MapContainer>

      {/* Jurisdiction Control Panel */}
      <JurisdictionControlPanel
        config={config}
        onConfigChange={handleConfigChange}
        jurisdictionStats={jurisdictionStats}
        selectedJurisdiction={selectedJurisdiction}
        onJurisdictionFilter={handleJurisdictionFilter}
        position="top-right"
        collapsible={true}
        defaultCollapsed={false}
      />

      {/* Statistics Display */}
      {selectedJurisdiction && (
        <div className="absolute bottom-4 left-4 bg-slate-800/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4 min-w-[300px] shadow-lg shadow-cyan-500/20">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <h3 className="text-sm font-semibold text-cyan-400">Jurisdiction Statistics</h3>
          </div>
          
          {jurisdictionStats
            .filter(stat => stat.jurisdictionId === selectedJurisdiction)
            .map(stat => (
              <div key={stat.jurisdictionId} className="space-y-2">
                <div className="text-lg font-semibold text-white">{stat.jurisdictionName}</div>
                <div className="text-sm text-gray-400 capitalize">{stat.jurisdictionType.replace('_', ' ')}</div>
                
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div className="text-center">
                    <div className="text-xl font-bold text-red-400">{stat.hotspotCount}</div>
                    <div className="text-xs text-gray-400">Hotspots</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-orange-400">{stat.totalIncidents}</div>
                    <div className="text-xs text-gray-400">Incidents</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-green-400">₹{(stat.totalAmount / 1000000).toFixed(1)}M</div>
                    <div className="text-xs text-gray-400">Total Amount</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-cyan-400">{stat.densityMetrics.incidentsPerSqKm.toFixed(1)}</div>
                    <div className="text-xs text-gray-400">Per km²</div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-700">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Trend:</span>
                    <span className={`font-medium ${
                      stat.trendAnalysis.direction === 'INCREASING' ? 'text-red-400' :
                      stat.trendAnalysis.direction === 'DECREASING' ? 'text-green-400' :
                      'text-yellow-400'
                    }`}>
                      {stat.trendAnalysis.direction} {Math.abs(stat.trendAnalysis.changePercentage)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Map Legend */}
      <div className="absolute bottom-4 right-4 bg-slate-800/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-3 shadow-lg shadow-cyan-500/20">
        <div className="text-xs font-semibold text-cyan-400 mb-2">Legend</div>
        <div className="space-y-1 text-xs">
          {config.enabledLayers.stateBoundaries && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-cyan-400"></div>
              <span className="text-gray-300">State Boundaries</span>
            </div>
          )}
          {config.enabledLayers.districtBoundaries && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-violet-400 border-dashed border-t"></div>
              <span className="text-gray-300">District Boundaries</span>
            </div>
          )}
          {config.enabledLayers.courtJurisdictions && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-0.5 bg-amber-400 border-dotted border-t"></div>
              <span className="text-gray-300">Court Jurisdictions</span>
            </div>
          )}
          {config.enabledLayers.hotspotMarkers && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-gray-300">Cybercrime Hotspots</span>
            </div>
          )}
        </div>
        <div className="mt-2 pt-2 border-t border-gray-700 text-xs text-gray-400">
          Coverage: Complete India + POK + Aksai Chin
        </div>
      </div>
    </div>
  );
};

export default IndiaLegalMap;