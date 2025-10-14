'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '../../../contexts/LanguageContext';
import { LanguageSwitcher } from '../../../components/LanguageSwitcher';

export default function DocumentationPage() {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState('getting-started');

  const sections = [
    { id: 'getting-started', title: t.pages.documentation.content.gettingStarted, icon: '🚀' },
    { id: 'features', title: t.pages.documentation.content.features, icon: '⚡' },
    { id: 'api', title: t.pages.documentation.content.apiReference, icon: '🔧' },
    { id: 'jurisdictions', title: t.pages.documentation.content.jurisdictions, icon: '⚖️' },
    { id: 'hotspots', title: t.features.hotspotAnalysis, icon: '🔥' },
    { id: 'troubleshooting', title: t.pages.documentation.content.troubleshooting, icon: '🛠️' }
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Navigation */}
      <nav className="bg-slate-800 border-b border-cyan-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/legal-map" className="flex items-center space-x-2">
              <span className="text-2xl">🇮🇳</span>
              <h1 className="text-xl font-bold text-cyan-400">{t.nav.title}</h1>
            </Link>
            
            <div className="flex items-center space-x-4">
              <LanguageSwitcher />
              <Link href="/legal-map/about" className="text-gray-300 hover:text-cyan-400 transition-colors">
                {t.nav.about}
              </Link>
              <Link href="/legal-map" className="text-gray-300 hover:text-cyan-400 transition-colors">
                {t.nav.backToMap}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-slate-800/50 border-r border-gray-700 min-h-screen p-6">
          <h2 className="text-lg font-semibold text-cyan-400 mb-4">{t.pages.documentation.title}</h2>
          <nav className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                  activeSection === section.id
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'text-gray-300 hover:bg-slate-700/50 hover:text-white'
                }`}
              >
                <span>{section.icon}</span>
                <span>{section.title}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-8">
          {activeSection === 'getting-started' && (
            <div>
              <h1 className="text-3xl font-bold text-cyan-400 mb-6">{t.pages.documentation.content.gettingStarted}</h1>
              
              <div className="space-y-6">
                <div className="bg-slate-800/50 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-white mb-4">{t.pages.documentation.content.quickStartGuide}</h2>
                  <ol className="list-decimal list-inside space-y-3 text-gray-300">
                    <li>Navigate to the main map interface</li>
                    <li>Use mouse or touch to pan and zoom the map</li>
                    <li>Click on colored hotspot markers to view details</li>
                    <li>Click on boundary lines to select jurisdictions</li>
                    <li>Use the control panel to toggle different layers</li>
                  </ol>
                </div>

                <div className="bg-slate-800/50 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-white mb-4">{t.pages.documentation.content.keyboardShortcuts}</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <kbd className="px-2 py-1 bg-gray-700 rounded text-sm">Escape</kbd>
                      <span className="ml-2 text-gray-300">{t.map.clearSelection}</span>
                    </div>
                    <div>
                      <kbd className="px-2 py-1 bg-gray-700 rounded text-sm">Arrow Keys</kbd>
                      <span className="ml-2 text-gray-300">Pan the map</span>
                    </div>
                    <div>
                      <kbd className="px-2 py-1 bg-gray-700 rounded text-sm">+/-</kbd>
                      <span className="ml-2 text-gray-300">Zoom in/out</span>
                    </div>
                    <div>
                      <kbd className="px-2 py-1 bg-gray-700 rounded text-sm">Home</kbd>
                      <span className="ml-2 text-gray-300">{t.map.resetView}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'features' && (
            <div>
              <h1 className="text-3xl font-bold text-cyan-400 mb-6">{t.pages.documentation.content.features}</h1>
              
              <div className="grid gap-6">
                <div className="bg-slate-800/50 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-white mb-4">🗺️ {t.features.interactiveMapping}</h2>
                  <p className="text-gray-300 mb-4">{t.features.interactiveMappingDesc}</p>
                  <ul className="list-disc list-inside space-y-2 text-gray-300">
                    <li>Pan and zoom functionality</li>
                    <li>Multiple map layers (boundaries, hotspots, jurisdictions)</li>
                    <li>Real-time data updates</li>
                    <li>{t.features.mobileReady}</li>
                  </ul>
                </div>

                <div className="bg-slate-800/50 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-white mb-4">🔥 {t.pages.documentation.content.legalAnalysis}</h2>
                  <p className="text-gray-300 mb-4">{t.features.hotspotAnalysisDesc}</p>
                  <ul className="list-disc list-inside space-y-2 text-gray-300">
                    <li>Service level classification ({t.risk.low}, {t.risk.medium}, {t.risk.high}, {t.risk.critical})</li>
                    <li>Legal service capacity and processing data</li>
                    <li>Legal service type categorization</li>
                    <li>Temporal trend analysis</li>
                  </ul>
                </div>

                <div className="bg-slate-800/50 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-white mb-4">⚖️ {t.features.legalJurisdictions}</h2>
                  <p className="text-gray-300 mb-4">{t.features.legalJurisdictionsDesc}</p>
                  <ul className="list-disc list-inside space-y-2 text-gray-300">
                    <li>{t.jurisdiction.state} and {t.jurisdiction.district} boundaries</li>
                    <li>High court jurisdiction mapping</li>
                    <li>Automatic jurisdiction assignment</li>
                    <li>Contact information for legal authorities</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Add more sections as needed */}
        </div>
      </div>
    </div>
  );
}