'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { mockHotspots } from '../../../../data/mockHotspots';

// Dynamically import the map component to avoid SSR issues with Leaflet
const LegalJurisdictionMap = dynamic(
  () => import('../../components/LegalJurisdictionMap'),
  { 
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <div className="text-cyan-400 text-lg font-semibold">Loading Map...</div>
        </div>
      </div>
    )
  }
);

export default function TestMapPage() {
  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-slate-800 border-b border-cyan-500/30 p-4">
        <h1 className="text-2xl font-bold text-cyan-400 mb-2">
          🇮🇳 Legal Jurisdiction Map - India
        </h1>
        <p className="text-gray-400 text-sm">
          Interactive map showing cybercrime hotspots across Indian states. 
          Hotspot colors: <span className="text-green-400">●</span> Low Risk, 
          <span className="text-yellow-400">●</span> Medium Risk, 
          <span className="text-orange-400">●</span> High Risk, 
          <span className="text-red-400">●</span> Critical Risk
        </p>
        <div className="mt-2 text-xs text-gray-500">
          Total Hotspots: {mockHotspots.length} | 
          Critical: {mockHotspots.filter(h => h.riskLevel === 'CRITICAL').length} | 
          High: {mockHotspots.filter(h => h.riskLevel === 'HIGH').length} | 
          Medium: {mockHotspots.filter(h => h.riskLevel === 'MEDIUM').length} | 
          Low: {mockHotspots.filter(h => h.riskLevel === 'LOW').length}
        </div>
      </div>

      {/* Map Container */}
      <div className="h-[calc(100vh-120px)]">
        <LegalJurisdictionMap
          hotspots={mockHotspots}
          onJurisdictionSelect={(jurisdiction) => {
            if (jurisdiction) {
              console.log('Selected jurisdiction:', jurisdiction.name);
            }
          }}
          onHotspotSelect={(hotspot) => {
            if (hotspot) {
              console.log('Selected hotspot:', hotspot.name, 'Risk:', hotspot.riskLevel);
            }
          }}
          showControlPanel={true}
          controlPanelPosition="top-right"
          enableKeyboardNavigation={true}
          enableMobileOptimization={true}
          className="w-full h-full"
        />
      </div>
    </div>
  );
}