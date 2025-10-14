'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

// Simple map component without complex dependencies
const SimpleMap = dynamic(() => import('@/components/SimpleMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[600px] bg-slate-900 border border-cyan-500/30 rounded-lg flex items-center justify-center">
      <div className="text-cyan-400">Loading Map...</div>
    </div>
  )
});

export default function SimpleLegalMapPage() {
  const [hotspots, setHotspots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHotspot, setSelectedHotspot] = useState<any>(null);
  const [showLegalBoundaries, setShowLegalBoundaries] = useState(true);

  useEffect(() => {
    // Simple hotspot data
    const simpleHotspots = [
      { id: 1, name: 'Mumbai Central', lat: 19.0728, lng: 72.8826, risk: 'HIGH', incidents: 45 },
      { id: 2, name: 'Delhi CP', lat: 28.6508, lng: 77.2311, risk: 'CRITICAL', incidents: 67 },
      { id: 3, name: 'Bangalore IT Hub', lat: 12.9698, lng: 77.7500, risk: 'MEDIUM', incidents: 23 },
      { id: 4, name: 'Chennai Marina', lat: 13.0878, lng: 80.2785, risk: 'HIGH', incidents: 34 },
      { id: 5, name: 'Hyderabad HITEC', lat: 17.4065, lng: 78.4772, risk: 'MEDIUM', incidents: 28 },
      { id: 6, name: 'Kolkata Park Street', lat: 22.5448, lng: 88.3426, risk: 'HIGH', incidents: 41 },
      { id: 7, name: 'Pune FC Road', lat: 18.5679, lng: 73.9143, risk: 'MEDIUM', incidents: 19 },
      { id: 8, name: 'Ahmedabad CG Road', lat: 23.0395, lng: 72.5660, risk: 'LOW', incidents: 12 },
      { id: 9, name: 'Srinagar Lal Chowk', lat: 34.0837, lng: 74.7973, risk: 'LOW', incidents: 8 },
      { id: 10, name: 'Leh Market', lat: 34.1526, lng: 77.5771, risk: 'LOW', incidents: 3 }
    ];
    
    setHotspots(simpleHotspots);
    setLoading(false);
  }, []);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'CRITICAL': return 'text-red-400';
      case 'HIGH': return 'text-orange-400';
      case 'MEDIUM': return 'text-yellow-400';
      case 'LOW': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const handleHotspotClick = (hotspot: any, jurisdictionInfo: any) => {
    // Generate crime analytics for the selected hotspot
    const crimeAnalytics = generateCrimeAnalytics(hotspot);
    setSelectedHotspot({ ...hotspot, jurisdictionInfo, crimeAnalytics });
    console.log('Hotspot clicked:', hotspot, 'Jurisdiction:', jurisdictionInfo);
  };

  const generateCrimeAnalytics = (hotspot: any) => {
    // Generate realistic crime analytics based on hotspot data
    const baseIncidents = hotspot.incidents;
    const riskMultiplier = hotspot.risk === 'CRITICAL' ? 1.5 : hotspot.risk === 'HIGH' ? 1.2 : hotspot.risk === 'MEDIUM' ? 1.0 : 0.7;
    
    return {
      totalIncidents: baseIncidents,
      fraudTypeDistribution: {
        'UPI Fraud': Math.floor(baseIncidents * 0.4 * riskMultiplier),
        'Card Fraud': Math.floor(baseIncidents * 0.25 * riskMultiplier),
        'Net Banking': Math.floor(baseIncidents * 0.2 * riskMultiplier),
        'ATM Fraud': Math.floor(baseIncidents * 0.15 * riskMultiplier)
      },
      riskAnalysis: {
        currentRisk: hotspot.risk,
        riskScore: hotspot.risk === 'CRITICAL' ? 85 : hotspot.risk === 'HIGH' ? 70 : hotspot.risk === 'MEDIUM' ? 45 : 25,
        trendDirection: Math.random() > 0.5 ? 'INCREASING' : 'DECREASING'
      },
      temporalTrends: {
        lastMonth: Math.floor(baseIncidents * 0.3),
        last3Months: Math.floor(baseIncidents * 0.7),
        last6Months: baseIncidents,
        yearToDate: Math.floor(baseIncidents * 1.8)
      },
      densityMetrics: {
        incidentsPerSqKm: Math.floor(baseIncidents / 5),
        hotspotRadius: '2.5 km',
        populationDensity: 'High',
        economicActivity: hotspot.name.includes('IT') || hotspot.name.includes('Financial') ? 'High' : 'Medium'
      }
    };
  };

  return (
    <div className="min-h-screen bg-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-cyan-400 mb-2">
                Interactive Legal Jurisdiction Map
              </h1>
              <p className="text-gray-400">
                Click hotspots to view legal jurisdiction details across Indian territories
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={showLegalBoundaries}
                  onChange={(e) => setShowLegalBoundaries(e.target.checked)}
                  className="rounded border-cyan-500/30 bg-slate-700 text-cyan-400 focus:ring-cyan-400"
                />
                <span>Show Legal Boundaries</span>
              </label>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
            <div className="text-2xl font-bold text-cyan-400">
              {loading ? '...' : hotspots.length}
            </div>
            <div className="text-sm text-gray-400">Total Hotspots</div>
          </div>
          <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
            <div className="text-2xl font-bold text-red-400">
              {loading ? '...' : hotspots.filter((h: any) => h.risk === 'CRITICAL').length}
            </div>
            <div className="text-sm text-gray-400">Critical Risk</div>
          </div>
          <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
            <div className="text-2xl font-bold text-orange-400">
              {loading ? '...' : hotspots.filter((h: any) => h.risk === 'HIGH').length}
            </div>
            <div className="text-sm text-gray-400">High Risk</div>
          </div>
          <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-400">
              {loading ? '...' : hotspots.filter((h: any) => h.risk === 'LOW').length}
            </div>
            <div className="text-sm text-gray-400">Low Risk</div>
          </div>
        </div>

        {/* Map */}
        <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4 mb-6">
          <SimpleMap 
            hotspots={hotspots} 
            onHotspotClick={handleHotspotClick}
            showLegalBoundaries={showLegalBoundaries}
          />
        </div>

        {/* Selected Hotspot Details with Crime Analytics */}
        {selectedHotspot && (
          <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-cyan-400">Hotspot Crime Analytics & Legal Details</h3>
              <button
                onClick={() => setSelectedHotspot(null)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Basic Information */}
              <div className="bg-slate-700 rounded-lg p-4">
                <h4 className="font-medium text-white mb-3 flex items-center">
                  📍 {selectedHotspot.name}
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Risk Level:</span>
                    <span className={`font-semibold ${getRiskColor(selectedHotspot.risk)}`}>
                      {selectedHotspot.risk}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Incidents:</span>
                    <span className="text-white font-semibold">{selectedHotspot.incidents}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Coordinates:</span>
                    <span className="text-white text-xs">{selectedHotspot.lat.toFixed(4)}, {selectedHotspot.lng.toFixed(4)}</span>
                  </div>
                  {selectedHotspot.crimeAnalytics && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Risk Score:</span>
                      <span className="text-white font-semibold">{selectedHotspot.crimeAnalytics.riskAnalysis.riskScore}/100</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Legal Jurisdiction */}
              {selectedHotspot.jurisdictionInfo && (
                <div className="bg-slate-700 rounded-lg p-4">
                  <h4 className="font-medium text-cyan-400 mb-3 flex items-center">
                    ⚖️ Legal Jurisdiction
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">State:</span>
                      <span className="text-white">{selectedHotspot.jurisdictionInfo.state}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">District:</span>
                      <span className="text-white">{selectedHotspot.jurisdictionInfo.district}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Court:</span>
                      <span className="text-white text-xs">{selectedHotspot.jurisdictionInfo.court}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Police:</span>
                      <span className="text-white text-xs">{selectedHotspot.jurisdictionInfo.policeStation}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Risk Analysis */}
              {selectedHotspot.crimeAnalytics && (
                <div className="bg-slate-700 rounded-lg p-4">
                  <h4 className="font-medium text-red-400 mb-3 flex items-center">
                    📊 Risk Analysis
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Trend:</span>
                      <span className={`font-semibold ${
                        selectedHotspot.crimeAnalytics.riskAnalysis.trendDirection === 'INCREASING' 
                          ? 'text-red-400' : 'text-green-400'
                      }`}>
                        {selectedHotspot.crimeAnalytics.riskAnalysis.trendDirection === 'INCREASING' ? '↗️ Rising' : '↘️ Declining'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Density:</span>
                      <span className="text-white">{selectedHotspot.crimeAnalytics.densityMetrics.incidentsPerSqKm}/km²</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Radius:</span>
                      <span className="text-white">{selectedHotspot.crimeAnalytics.densityMetrics.hotspotRadius}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Economic Activity:</span>
                      <span className="text-white">{selectedHotspot.crimeAnalytics.densityMetrics.economicActivity}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Crime Type Distribution */}
            {selectedHotspot.crimeAnalytics && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-700 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-400 mb-4 flex items-center">
                    🔍 Fraud Type Distribution
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(selectedHotspot.crimeAnalytics.fraudTypeDistribution).map(([type, count]) => {
                      const percentage = ((count as number) / selectedHotspot.incidents * 100).toFixed(1);
                      return (
                        <div key={type} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-300">{type}</span>
                            <span className="text-white font-semibold">{count} ({percentage}%)</span>
                          </div>
                          <div className="w-full bg-slate-600 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-700 rounded-lg p-4">
                  <h4 className="font-medium text-green-400 mb-4 flex items-center">
                    📈 Temporal Trends
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(selectedHotspot.crimeAnalytics.temporalTrends).map(([period, count]) => {
                      const maxCount = Math.max(...Object.values(selectedHotspot.crimeAnalytics.temporalTrends));
                      const percentage = ((count as number) / maxCount * 100).toFixed(1);
                      const periodLabel = period === 'lastMonth' ? 'Last Month' : 
                                        period === 'last3Months' ? 'Last 3 Months' :
                                        period === 'last6Months' ? 'Last 6 Months' : 'Year to Date';
                      return (
                        <div key={period} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-300">{periodLabel}</span>
                            <span className="text-white font-semibold">{count}</span>
                          </div>
                          <div className="w-full bg-slate-600 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 pt-4 border-t border-cyan-500/30 flex space-x-3">
              <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm transition-colors">
                📋 Generate Report
              </button>
              <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
                🚨 Create Alert
              </button>
              <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition-colors">
                📊 View Full Analytics
              </button>
            </div>
          </div>
        )}

        {/* Hotspots List */}
        <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-cyan-400 mb-4">Hotspot Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hotspots.map((hotspot: any) => (
              <div key={hotspot.id} className="bg-slate-700 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-white">{hotspot.name}</h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${getRiskColor(hotspot.risk)} bg-current bg-opacity-20`}>
                    {hotspot.risk}
                  </span>
                </div>
                <div className="text-sm text-gray-400">
                  <p>Incidents: {hotspot.incidents}</p>
                  <p>Coordinates: {hotspot.lat.toFixed(4)}, {hotspot.lng.toFixed(4)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}