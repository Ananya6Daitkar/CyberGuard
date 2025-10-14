'use client';

import React, { useState } from 'react';
import { FraudMap } from './FraudMap';
import { LayerControlState } from './LayerControlPanel';

/**
 * Example component demonstrating the enhanced map features with mobile optimizations and GPS integration
 */
export const EnhancedMapExample: React.FC = () => {
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [userPosition, setUserPosition] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const handleLocationFound = (position: { latitude: number; longitude: number; accuracy: number }) => {
    setUserPosition(position);
    setLocationError(null);
    console.log('User location found:', position);
  };

  const handleLocationError = (error: { code: number; message: string }) => {
    setLocationError(error.message);
    console.error('Location error:', error);
  };

  const handleLayerStateChange = (layerState: LayerControlState) => {
    console.log('Layer state changed:', layerState);
  };

  return (
    <div className="w-full h-screen bg-slate-900">
      {/* Header with status information */}
      <div className="bg-slate-800 border-b border-cyan-500/30 p-4">
        <h1 className="text-xl font-bold text-cyan-400 mb-2">Enhanced Fraud Map</h1>
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="text-gray-300">
            <span className="text-cyan-400">Features:</span> Mobile-optimized POI interactions, GPS location, swipe gestures
          </div>
          {userPosition && (
            <div className="text-green-400">
              📍 Location: {userPosition.latitude.toFixed(4)}, {userPosition.longitude.toFixed(4)} (±{Math.round(userPosition.accuracy)}m)
            </div>
          )}
          {locationError && (
            <div className="text-red-400">
              ❌ Location Error: {locationError}
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Map with all features enabled */}
      <div className="h-[calc(100vh-120px)]">
        <FraudMap
          className="w-full h-full"
          height="100%"
          
          // Basic map features
          showHeatmap={true}
          showMarkers={true}
          showHotspots={true}
          showPythonHotspots={true}
          
          // POI layers with mobile optimizations
          showBanks={true}
          showPoliceStations={true}
          showATMs={true}
          
          // Layer controls
          showLayerControls={true}
          layerControlPosition="top-right"
          layerControlCollapsible={true}
          layerControlDefaultCollapsed={false}
          onLayerStateChange={handleLayerStateChange}
          
          // GPS location features
          showUserLocation={locationEnabled}
          enableLocationControl={true}
          locationControlPosition="top-left"
          showLocationAccuracy={true}
          followUserLocation={false}
          onLocationFound={handleLocationFound}
          onLocationError={handleLocationError}
          
          // Tile provider settings
          tileProvider="cartodb-dark"
          enableTileFallback={true}
          showTileProviderControl={false}
          
          // Heatmap settings
          showHeatmapControls={false}
          heatmapConfig={{
            radius: 25,
            blur: 15,
            maxZoom: 18,
            gradient: {
              0.0: '#000080',
              0.2: '#0000ff',
              0.4: '#00ffff',
              0.6: '#ffff00',
              0.8: '#ff8000',
              1.0: '#ff0000'
            }
          }}
        />
      </div>

      {/* Mobile instructions */}
      <div className="bg-slate-800 border-t border-cyan-500/30 p-2 text-xs text-gray-400 text-center md:hidden">
        💡 Tap POI markers for details • Swipe down on modals to close • Use location button to find yourself
      </div>
    </div>
  );
};

export default EnhancedMapExample;