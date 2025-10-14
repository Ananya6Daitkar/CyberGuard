'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

// Dynamic import to avoid SSR issues
const IndiaLegalMap = dynamic(() => import('@/components/IndiaLegalMap'), {
  ssr: false,
  loading: () => (
    <div className="h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-cyan-400 text-xl">Loading India Legal Map...</div>
    </div>
  )
});

export default function LegalJurisdictionMapPage() {
  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-slate-800 border-b border-cyan-500/30 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => window.history.back()}
              className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg border border-cyan-500/30 transition-colors"
            >
              ←
            </button>
            <div>
              <h1 className="text-2xl font-bold text-cyan-400">Legal Jurisdiction Map</h1>
              <p className="text-gray-400 text-sm">Complete India including POK, Aksai Chin & All Disputed Territories</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-400">Live Coverage</span>
          </div>
        </div>
      </div>
      
      {/* Map Container */}
      <div className="p-4">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-cyan-400">27</div>
              <div className="text-sm text-gray-400">Total Hotspots</div>
            </div>
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-400">5</div>
              <div className="text-sm text-gray-400">Critical Areas</div>
            </div>
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-orange-400">28</div>
              <div className="text-sm text-gray-400">States Covered</div>
            </div>
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-400">100%</div>
              <div className="text-sm text-gray-400">Legal Coverage</div>
            </div>
          </div>

          {/* Map */}
          <div className="bg-slate-800 border border-cyan-500/30 rounded-lg overflow-hidden shadow-lg shadow-cyan-500/10">
            <div className="p-4 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-cyan-400">Interactive Legal Map</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-400">
                  <span>🔴 Cybercrime Hotspots</span>
                  <span>📍 27 Locations</span>
                  <span>🗺️ Complete Coverage</span>
                </div>
              </div>
            </div>
            <IndiaLegalMap />
          </div>

          {/* Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-cyan-400 mb-3">Coverage Areas</h3>
              <div className="space-y-3 text-sm text-gray-300">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Complete India including POK (Pakistan Occupied Kashmir)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Aksai Chin and all disputed territories</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>All 28 states and 8 union territories</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Legal boundaries as per Government of India</span>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-cyan-400 mb-3">How to Use</h3>
              <div className="space-y-3 text-sm text-gray-300">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  <span>Click red markers to view hotspot details</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>Zoom and pan to explore different regions</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span>View cybercrime incident counts per city</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>Legal jurisdiction information available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}