'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';

// Dynamically import FraudMap to avoid SSR issues
const FraudMap = dynamic(() => import('@/components/FraudMap'), {
  ssr: false,
  loading: () => (
    <div className="bg-slate-900 border border-cyan-500/30 rounded-lg flex items-center justify-center h-[700px]">
      <div className="text-cyan-400 text-lg">Loading map...</div>
    </div>
  )
});

export default function HotspotsPage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-cyan-400 mb-2">
              Legal Services Map
            </h1>
            <p className="text-gray-400">
              Loading interactive map...
            </p>
          </div>
          <div className="bg-slate-900 border border-cyan-500/30 rounded-lg flex items-center justify-center h-[700px]">
            <div className="text-cyan-400 text-lg">Loading map...</div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-900 p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-cyber-gradient mb-2">
            Legal Services Map
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">
            Interactive map showing legal service centers and jurisdictions across India
          </p>
        </div>
        
        <div className="card-cyber">
          <FraudMap 
            height="500px sm:600px lg:700px" 
            className="w-full" 
            showHeatmap={true}
            showMarkers={true}
            showHotspots={true}
            showPythonHotspots={true}
            showScatteredHotspots={true}
            showBanks={true}
            showPoliceStations={true}
            showATMs={true}
            showLayerControls={true}
            layerControlDefaultCollapsed={false}
            enableLocationControl={true}
            showTileProviderControl={true}
            enableTileFallback={true}
          />
        </div>
        
        <div className="mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="card-cyber">
            <h3 className="text-base sm:text-lg font-semibold text-cyan-400 mb-3">Map Controls</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>• Zoom: Use mouse wheel or zoom controls</p>
              <p>• Pan: Click and drag to move around</p>
              <p>• Mobile: Pinch to zoom, drag to pan</p>
              <p>• Boundaries: India state boundaries shown</p>
            </div>
          </div>
          
          <div className="card-cyber">
            <h3 className="text-base sm:text-lg font-semibold text-cyan-400 mb-3">Map Features</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>• Dark theme optimized for cybersecurity</p>
              <p>• Interactive India boundaries</p>
              <p>• Responsive design for all devices</p>
              <p>• Custom controls with cyber styling</p>
            </div>
          </div>
          
          <div className="card-cyber lg:col-span-1">
            <h3 className="text-base sm:text-lg font-semibold text-cyan-400 mb-3">Interactive Features</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>✅ Fraud incident markers with clustering</p>
              <p>✅ Heatmap overlay showing fraud density</p>
              <p>✅ Severity-based color coding</p>
              <p>✅ Interactive popups with incident details</p>
              <p>✅ Hotspot markers with risk-based styling</p>
              <p>✅ Interactive hotspot details modal</p>
              <p>✅ Incident timeline and risk assessment</p>
              <p>🤖 ML-predicted hotspots from Python backend</p>
              <p>🔄 Real-time hotspot updates (30s interval)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}