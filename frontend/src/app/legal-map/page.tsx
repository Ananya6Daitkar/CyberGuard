'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { mockHotspots } from '../../../../data/mockHotspots';
import { LegalBoundary } from '../../types/legal';
import { Hotspot } from '../../types/fraud';
import { useLanguage, LanguageSelector } from '../../contexts/LanguageContext';
import { initializePerformanceOptimizations } from '../../lib/performanceOptimizations';
import { initializeAccessibility } from '../../lib/accessibilityUtils';

// Dynamically import the map component to avoid SSR issues
const LegalJurisdictionMap = dynamic(
  () => import('../../components/LegalJurisdictionMap'),
  { 
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-96 bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <div className="text-cyan-400 text-lg font-semibold">Loading Legal Map...</div>
        </div>
      </div>
    )
  }
);

export default function LegalMapPage() {
  const { t } = useLanguage();
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<LegalBoundary | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [showStats, setShowStats] = useState(true);
  const [showLegalServices, setShowLegalServices] = useState(true);

  // Initialize performance and accessibility optimizations
  useEffect(() => {
    initializePerformanceOptimizations();
    initializeAccessibility();
  }, []);

  const handleJurisdictionSelect = (jurisdiction: LegalBoundary | null) => {
    setSelectedJurisdiction(jurisdiction);
  };

  const handleHotspotSelect = (hotspot: Hotspot | null) => {
    setSelectedHotspot(hotspot);
  };

  // Legal service statistics (transformed from fraud data)
  const specializedServices = mockHotspots.filter(h => h.riskLevel === 'CRITICAL');
  const comprehensiveServices = mockHotspots.filter(h => h.riskLevel === 'HIGH');
  const intermediateServices = mockHotspots.filter(h => h.riskLevel === 'MEDIUM');
  const basicServices = mockHotspots.filter(h => h.riskLevel === 'LOW');

  // Service type distribution
  const courtServices = mockHotspots.filter(h => h.dominantFraudType === 'UPI');
  const policeStations = mockHotspots.filter(h => h.dominantFraudType === 'ATM');
  const legalAidCenters = mockHotspots.filter(h => h.dominantFraudType === 'CARD');
  const lawyerOffices = mockHotspots.filter(h => h.dominantFraudType === 'NET_BANKING');

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Navigation Header */}
      <nav className="bg-slate-800 border-b border-cyan-500/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🇮🇳</span>
                <h1 className="text-xl font-bold text-cyan-400">{t.nav.title}</h1>
              </div>
              <div className="hidden md:flex items-center space-x-1 text-sm text-gray-400">
                <span>•</span>
                <span>{t.nav.subtitle}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              
              <button
                onClick={() => setShowStats(!showStats)}
                className="px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-colors text-sm min-h-[44px] min-w-[44px]"
                aria-label={showStats ? t.map.hideStats : t.map.showStats}
              >
                {showStats ? t.map.hideStats : t.map.showStats}
              </button>
              
              <button
                onClick={() => setShowLegalServices(!showLegalServices)}
                className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors text-sm min-h-[44px] min-w-[44px]"
                aria-label={showLegalServices ? 'Hide Legal Services' : 'Show Legal Services'}
              >
                {showLegalServices ? '🏛️ Services' : '🏛️ Show'}
              </button>
              
              <Link 
                href="/legal-map/about"
                className="text-gray-300 hover:text-cyan-400 transition-colors text-sm"
              >
                {t.nav.about}
              </Link>
              
              <Link 
                href="/legal-map/documentation"
                className="text-gray-300 hover:text-cyan-400 transition-colors text-sm"
              >
                {t.nav.documentation}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        {/* Sidebar Stats */}
        {showStats && (
          <div className="lg:w-80 bg-slate-800/50 border-r border-gray-700 p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Legal Coverage Stats */}
              <div>
                <h2 className="text-lg font-semibold text-cyan-400 mb-4">🇮🇳 Legal India Coverage</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-cyan-400">28</div>
                    <div className="text-xs text-gray-400">States</div>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-400">8</div>
                    <div className="text-xs text-gray-400">Union Territories</div>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-orange-400">766</div>
                    <div className="text-xs text-gray-400">Districts</div>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-purple-400">25</div>
                    <div className="text-xs text-gray-400">High Courts</div>
                  </div>
                </div>
              </div>

              {/* Legal Services Stats - NEW FEATURE */}
              {showLegalServices && (
                <div>
                  <h3 className="text-md font-semibold text-green-400 mb-3">🏛️ Legal Services</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-blue-400 font-medium">⚖️ Courts</span>
                      </div>
                      <span className="text-white font-bold">{courtServices.length}</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="text-red-400 font-medium">🚔 Police Stations</span>
                      </div>
                      <span className="text-white font-bold">{policeStations.length}</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-green-400 font-medium">🤝 Legal Aid Centers</span>
                      </div>
                      <span className="text-white font-bold">{legalAidCenters.length}</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                        <span className="text-purple-400 font-medium">👨‍💼 Lawyer Offices</span>
                      </div>
                      <span className="text-white font-bold">{lawyerOffices.length}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Service Levels - NEW FEATURE */}
              {showLegalServices && (
                <div>
                  <h3 className="text-md font-semibold text-amber-400 mb-3">📊 Service Levels</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 bg-violet-500/10 rounded border border-violet-500/20">
                      <span className="text-violet-400 text-sm">🌟 Specialized</span>
                      <span className="text-white font-bold">{specializedServices.length}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-emerald-500/10 rounded border border-emerald-500/20">
                      <span className="text-emerald-400 text-sm">📋 Comprehensive</span>
                      <span className="text-white font-bold">{comprehensiveServices.length}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-amber-500/10 rounded border border-amber-500/20">
                      <span className="text-amber-400 text-sm">📄 Intermediate</span>
                      <span className="text-white font-bold">{intermediateServices.length}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-gray-500/10 rounded border border-gray-500/20">
                      <span className="text-gray-400 text-sm">📝 Basic</span>
                      <span className="text-white font-bold">{basicServices.length}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Legal Jurisdictions */}
              <div>
                <h3 className="text-md font-semibold text-white mb-3">⚖️ Legal Jurisdictions</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                      <span className="text-cyan-400 font-medium">{t.jurisdiction.state} Boundaries</span>
                    </div>
                    <span className="text-white font-bold">36</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <span className="text-purple-400 font-medium">{t.jurisdiction.district} Boundaries</span>
                    </div>
                    <span className="text-white font-bold">766</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                      <span className="text-amber-400 font-medium">{t.jurisdiction.courtJurisdiction}</span>
                    </div>
                    <span className="text-white font-bold">25</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-green-400 font-medium">Complete Coverage</span>
                    </div>
                    <span className="text-white font-bold">100%</span>
                  </div>
                </div>
              </div>

              {/* Current Selection */}
              {selectedJurisdiction && (
                <div>
                  <h3 className="text-md font-semibold text-white mb-3">{t.map.currentSelection}</h3>
                  
                  <div className="bg-cyan-500/10 rounded-lg p-4 border border-cyan-500/20 mb-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg">🏛️</span>
                      <span className="text-cyan-400 font-medium">{t.jurisdiction.jurisdiction}</span>
                    </div>
                    <div className="text-white font-semibold">{selectedJurisdiction.name}</div>
                    <div className="text-gray-400 text-sm capitalize">
                      {selectedJurisdiction.type.replace('_', ' ')}
                    </div>
                    {selectedJurisdiction.properties.population && (
                      <div className="text-gray-400 text-sm mt-1">
                        {t.jurisdiction.population}: {selectedJurisdiction.properties.population.toLocaleString()}
                      </div>
                    )}
                    {selectedJurisdiction.properties.area && (
                      <div className="text-gray-400 text-sm">
                        {t.jurisdiction.area}: {selectedJurisdiction.properties.area.toLocaleString()} km²
                      </div>
                    )}
                    {selectedJurisdiction.properties.headquarters && (
                      <div className="text-gray-400 text-sm">
                        {t.jurisdiction.headquarters}: {selectedJurisdiction.properties.headquarters}
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => {
                      setSelectedJurisdiction(null);
                    }}
                    className="w-full mt-3 px-3 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors text-sm"
                  >
                    {t.map.clearSelection}
                  </button>
                </div>
              )}

              {/* Legend */}
              <div>
                <h3 className="text-md font-semibold text-white mb-3">{t.map.mapLegend}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-0.5 bg-cyan-500"></div>
                    <span className="text-gray-300">{t.jurisdiction.state} Boundaries</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-0.5 bg-purple-500 border-dashed border-t"></div>
                    <span className="text-gray-300">{t.jurisdiction.district} Boundaries</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-0.5 bg-amber-500 border-dotted border-t"></div>
                    <span className="text-gray-300">Court Jurisdictions</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-gray-300">Legal Territories</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h3 className="text-md font-semibold text-white mb-3">{t.map.quickActions}</h3>
                <div className="space-y-2">
                  <Link 
                    href="/legal-map/analytics"
                    className="block w-full px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors text-sm text-center"
                  >
                    {t.map.viewAnalytics}
                  </Link>
                  <Link 
                    href="/legal-map/reports"
                    className="block w-full px-3 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors text-sm text-center"
                  >
                    {t.map.generateReports}
                  </Link>
                  <Link 
                    href="/legal-map/export"
                    className="block w-full px-3 py-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors text-sm text-center"
                  >
                    {t.map.exportData}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Map Container */}
        <div className="flex-1 relative">
          <LegalJurisdictionMap
            hotspots={showLegalServices ? mockHotspots : []} // Show legal services when enabled
            onJurisdictionSelect={handleJurisdictionSelect}
            onHotspotSelect={handleHotspotSelect}
            showControlPanel={true} // Enable control panel for enhanced features
            controlPanelPosition="top-right"
            enableKeyboardNavigation={true}
            enableMobileOptimization={true}
            className="w-full h-full"
          />
          
          {/* Floating Info Panel */}
          <div className="absolute bottom-4 left-4 bg-slate-800/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4 max-w-sm">
            <div className="text-cyan-400 font-semibold mb-2">🇮🇳 {t.nav.title}</div>
            <div className="text-gray-300 text-sm mb-2">
              {t.nav.subtitle}
            </div>
            <div className="text-xs text-gray-400">
              Click on boundaries to explore jurisdiction details and legal information.
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-slate-800 border-t border-gray-700 px-6 py-4">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="text-sm text-gray-400 mb-2 md:mb-0">
            {t.footer.copyright} 
            <span className="text-cyan-400 ml-1">{t.footer.completeTerritorialIntegrity}</span>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <Link href="/legal-map/privacy" className="text-gray-400 hover:text-cyan-400 transition-colors">
              {t.footer.privacyPolicy}
            </Link>
            <Link href="/legal-map/terms" className="text-gray-400 hover:text-cyan-400 transition-colors">
              {t.footer.termsOfUse}
            </Link>
            <Link href="/legal-map/contact" className="text-gray-400 hover:text-cyan-400 transition-colors">
              {t.footer.contact}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}