'use client';

import React from 'react';
import Link from 'next/link';
import { mockHotspots } from '../../../../../data/mockHotspots';
import { useLanguage } from '../../../contexts/LanguageContext';
import { LanguageSwitcher } from '../../../components/LanguageSwitcher';

export default function LegalMapHomePage() {
  const { t } = useLanguage();
  const criticalHotspots = mockHotspots.filter(h => h.riskLevel === 'CRITICAL');
  const totalIncidents = mockHotspots.reduce((sum, h) => sum + h.incidentCount, 0);
  const totalAmount = mockHotspots.reduce((sum, h) => sum + h.totalAmount, 0);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-24">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <span className="text-6xl">🇮🇳</span>
              <h1 className="text-5xl font-bold text-cyan-400">{t.nav.title}</h1>
            </div>
            
            {/* Language Selector */}
            <div className="flex justify-center mb-6">
              <LanguageSwitcher compact={true} />
            </div>
            
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              {t.map.description}
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link 
                href="/legal-map"
                className="px-8 py-4 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors font-semibold text-lg"
              >
                🗺️ {t.pages.home.content.launchMap}
              </Link>
              <Link 
                href="/legal-map/about"
                className="px-8 py-4 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-semibold text-lg"
              >
                📖 {t.nav.about}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-slate-800/50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-cyan-400 mb-4">{t.pages.home.content.realTimeStats}</h2>
            <p className="text-gray-400">{t.pages.home.content.liveData}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-cyan-400 mb-2">{mockHotspots.length}</div>
              <div className="text-gray-300">{t.map.totalHotspots}</div>
              <div className="text-sm text-gray-500">{t.pages.home.content.liveData}</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl font-bold text-orange-400 mb-2">{totalIncidents.toLocaleString()}</div>
              <div className="text-gray-300">{t.analytics.totalIncidents}</div>
              <div className="text-sm text-gray-500">{t.pages.home.content.liveData}</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl font-bold text-red-400 mb-2">₹{(totalAmount / 10000000).toFixed(1)}Cr</div>
              <div className="text-gray-300">{t.analytics.financialImpact}</div>
              <div className="text-sm text-gray-500">{t.pages.home.content.liveData}</div>
            </div>
            
            <div className="text-center">
              <div className="text-4xl font-bold text-yellow-400 mb-2">{criticalHotspots.length}</div>
              <div className="text-gray-300">{t.map.criticalAreas}</div>
              <div className="text-sm text-gray-500">{t.analytics.requiresAttention}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-cyan-400 mb-4">{t.pages.home.content.keyFeatures}</h2>
            <p className="text-gray-400">{t.pages.home.content.comprehensiveTools}</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">🗺️</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.features.interactiveMapping}</h3>
              <p className="text-gray-400">
                {t.features.interactiveMappingDesc}
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">🔥</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.features.hotspotAnalysis}</h3>
              <p className="text-gray-400">
                {t.features.hotspotAnalysisDesc}
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">⚖️</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.features.legalJurisdictions}</h3>
              <p className="text-gray-400">
                {t.features.legalJurisdictionsDesc}
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.features.analyticsDashboard}</h3>
              <p className="text-gray-400">
                {t.features.analyticsDashboardDesc}
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.features.advancedSearch}</h3>
              <p className="text-gray-400">
                {t.features.advancedSearchDesc}
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.features.mobileReady}</h3>
              <p className="text-gray-400">
                {t.features.mobileReadyDesc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Territorial Integrity Section */}
      <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-cyan-400 mb-4">{t.pages.home.content.territorialCoverage}</h2>
            <p className="text-gray-400">{t.pages.home.content.officialBoundaries}</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">🏔️</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.territories.jammukashmir}</h3>
              <p className="text-gray-400">
                {t.territories.jammukashmirDesc}
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">🏔️</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.territories.ladakh}</h3>
              <p className="text-gray-400">
                {t.territories.ladakhDesc}
              </p>
            </div>
            
            <div className="bg-slate-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-4">🌲</div>
              <h3 className="text-xl font-semibold text-white mb-3">{t.territories.arunachalPradesh}</h3>
              <p className="text-gray-400">
                {t.territories.arunachalPradeshDesc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-cyan-400 mb-4">{t.pages.home.content.readyToExplore}</h2>
          <p className="text-xl text-gray-300 mb-8">
            {t.pages.home.content.startExploring}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link 
              href="/legal-map"
              className="px-8 py-4 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors font-semibold text-lg"
            >
              🗺️ {t.pages.home.content.launchMap}
            </Link>
            <Link 
              href="/legal-map/analytics"
              className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-semibold text-lg"
            >
              📊 {t.pages.home.content.viewAnalytics}
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-800 border-t border-gray-700 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-sm text-gray-400 mb-4 md:mb-0">
              {t.footer.copyright}
              <span className="text-cyan-400 ml-1">{t.footer.completeTerritorialIntegrity}</span>
            </div>
            <div className="flex items-center space-x-6 text-sm">
              <Link href="/legal-map/about" className="text-gray-400 hover:text-cyan-400 transition-colors">
                {t.nav.about}
              </Link>
              <Link href="/legal-map/documentation" className="text-gray-400 hover:text-cyan-400 transition-colors">
                {t.nav.documentation}
              </Link>
              <Link href="/legal-map/analytics" className="text-gray-400 hover:text-cyan-400 transition-colors">
                {t.nav.analytics}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}