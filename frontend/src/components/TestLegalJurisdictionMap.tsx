'use client';

import React from 'react';
import LegalJurisdictionMap from './LegalJurisdictionMap';
import { mockHotspots } from '../../data/mockHotspots';

/**
 * Test component to demonstrate the Legal Jurisdiction Map with updated hotspot positions
 */
const TestLegalJurisdictionMap: React.FC = () => {
  return (
    <div className="w-full h-screen bg-slate-900">
      <div className="p-4">
        <h1 className="text-2xl font-bold text-cyan-400 mb-4">
          Legal Jurisdiction Map - Updated Hotspot Positions
        </h1>
        <div className="text-sm text-gray-400 mb-4">
          Hotspots are now distributed across all Indian states with proper coordinates.
          Red markers indicate high/critical risk areas, green markers indicate low risk areas.
        </div>
      </div>
      
      <div className="h-[calc(100vh-120px)] px-4 pb-4">
        <LegalJurisdictionMap
          hotspots={mockHotspots}
          onJurisdictionSelect={(jurisdiction) => {
            console.log('Selected jurisdiction:', jurisdiction);
          }}
          onHotspotSelect={(hotspot) => {
            console.log('Selected hotspot:', hotspot);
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
};

export default TestLegalJurisdictionMap;