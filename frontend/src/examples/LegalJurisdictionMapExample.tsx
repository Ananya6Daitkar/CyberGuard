'use client';

import React, { useState } from 'react';
import LegalJurisdictionMap from '../components/LegalJurisdictionMap';
import { mockHotspots } from '../../data/mockHotspots';
import { LegalBoundary } from '../types/legal';
import { Hotspot } from '../types/fraud';

/**
 * Example usage of the Legal Jurisdiction Map component
 * Shows how to integrate the map with proper hotspot positioning across India
 */
const LegalJurisdictionMapExample: React.FC = () => {
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<LegalBoundary | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);

  const handleJurisdictionSelect = (jurisdiction: LegalBoundary | null) => {
    setSelectedJurisdiction(jurisdiction);
    console.log('Jurisdiction selected:', jurisdiction?.name);
  };

  const handleHotspotSelect = (hotspot: Hotspot | null) => {
    setSelectedHotspot(hotspot);
    console.log('Hotspot selected:', hotspot?.name);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <div className="bg-slate-800 border-b border-cyan-500/30 p-6">
        <h1 className="text-3xl font-bold text-cyan-400 mb-2">
          Legal Jurisdiction Map - India
        </h1>
        <p className="text-gray-400">
          Interactive map showing cybercrime hotspots across Indian states with legal jurisdiction boundaries.
          Hotspot colors: <span className="text-green-400">Green (Low Risk)</span>, 
          <span className="text-yellow-400"> Yellow (Medium Risk)</span>, 
          <span className="text-orange-400"> Orange (High Risk)</span>, 
          <span className="text-red-400"> Red (Critical Risk)</span>
        </p>
      </div>

      {/* Selection Info */}
      {(selectedJurisdiction || selectedHotspot) && (
        <div className="bg-slate-800/50 border-b border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {selectedJurisdiction && (
                <div className="text-sm">
                  <span className="text-gray-400">Selected Jurisdiction:</span>
                  <span className="text-cyan-400 font-medium ml-2">
                    {selectedJurisdiction.name} ({selectedJurisdiction.type.replace('_', ' ')})
                  </span>
                </div>
              )}
              {selectedHotspot && (
                <div className="text-sm">
                  <span className="text-gray-400">Selected Hotspot:</span>
                  <span className="text-orange-400 font-medium ml-2">
                    {selectedHotspot.name} - {selectedHotspot.riskLevel} Risk
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setSelectedJurisdiction(null);
                setSelectedHotspot(null);
              }}
              className="text-gray-400 hover:text-white transition-colors"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Map Container */}
      <div className="h-[calc(100vh-200px)]">
        <LegalJurisdictionMap
          hotspots={mockHotspots}
          onJurisdictionSelect={handleJurisdictionSelect}
          onHotspotSelect={handleHotspotSelect}
          showControlPanel={true}
          controlPanelPosition="top-right"
          enableKeyboardNavigation={true}
          enableMobileOptimization={true}
          className="w-full h-full"
        />
      </div>

      {/* Statistics Footer */}
      <div className="bg-slate-800 border-t border-cyan-500/30 p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-cyan-400">{mockHotspots.length}</div>
            <div className="text-xs text-gray-400">Total Hotspots</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-400">
              {mockHotspots.filter(h => h.riskLevel === 'CRITICAL').length}
            </div>
            <div className="text-xs text-gray-400">Critical Risk</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-400">
              {mockHotspots.filter(h => h.riskLevel === 'HIGH').length}
            </div>
            <div className="text-xs text-gray-400">High Risk</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-400">
              {mockHotspots.filter(h => h.riskLevel === 'LOW').length}
            </div>
            <div className="text-xs text-gray-400">Low Risk</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalJurisdictionMapExample;