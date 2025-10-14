'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../../../contexts/LanguageContext';
import { LanguageSwitcher } from '../../../components/LanguageSwitcher';

export default function AboutPage() {
  const { t } = useLanguage();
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
              <Link href="/legal-map" className="text-gray-300 hover:text-cyan-400 transition-colors">
                {t.nav.backToMap}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-cyan-400 mb-4">{t.about.title}</h1>
          <p className="text-xl text-gray-300">
            {t.about.subtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-slate-800/50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-cyan-400 mb-4">{t.about.mission}</h2>
            <p className="text-gray-300 leading-relaxed">
              {t.about.missionText}
            </p>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-cyan-400 mb-4">{t.about.coverage}</h2>
            <p className="text-gray-300 leading-relaxed">
              {t.about.coverageText}
            </p>
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-8 mb-12">
          <h2 className="text-3xl font-semibold text-cyan-400 mb-6">{t.pages.about.content.keyFeaturesTitle}</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🏛️</span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{t.features.legalJurisdictions}</h3>
                  <p className="text-gray-400">{t.features.legalJurisdictionsDesc}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <span className="text-2xl">🔥</span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{t.features.hotspotAnalysis}</h3>
                  <p className="text-gray-400">{t.features.hotspotAnalysisDesc}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <span className="text-2xl">⚖️</span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{t.features.interactiveMapping}</h3>
                  <p className="text-gray-400">{t.features.interactiveMappingDesc}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">📊</span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{t.features.analyticsDashboard}</h3>
                  <p className="text-gray-400">{t.features.analyticsDashboardDesc}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <span className="text-2xl">🔍</span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{t.features.advancedSearch}</h3>
                  <p className="text-gray-400">{t.features.advancedSearchDesc}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <span className="text-2xl">📱</span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{t.features.mobileReady}</h3>
                  <p className="text-gray-400">{t.features.mobileReadyDesc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-8 mb-12">
          <h2 className="text-3xl font-semibold text-cyan-400 mb-6">{t.pages.about.content.technicalSpecsTitle}</h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">{t.pages.about.content.coverageTitle}</h3>
              <ul className="text-gray-400 space-y-2">
                <li>• Government of India Official Boundaries</li>
                <li>• Survey of India Geodetic Data</li>
                <li>• High Court Jurisdiction Maps</li>
                <li>• District Administrative Boundaries</li>
                <li>• Cybercrime Database Integration</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-3">{t.pages.about.content.technicalSpecsTitle}</h3>
              <ul className="text-gray-400 space-y-2">
                <li>• React.js & Next.js Frontend</li>
                <li>• Leaflet.js Interactive Maps</li>
                <li>• TypeScript for Type Safety</li>
                <li>• Tailwind CSS Styling</li>
                <li>• Real-time Data Updates</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-3">{t.pages.about.content.keyFeaturesTitle}</h3>
              <ul className="text-gray-400 space-y-2">
                <li>• Encrypted Data Transmission</li>
                <li>• Role-based Access Control</li>
                <li>• Audit Trail Logging</li>
                <li>• Secure API Endpoints</li>
                <li>• Data Privacy Compliance</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-lg p-8 border border-cyan-500/20">
          <h2 className="text-3xl font-semibold text-cyan-400 mb-4">{t.pages.about.content.territorialIntegrityTitle}</h2>
          <p className="text-gray-300 leading-relaxed mb-4">
            {t.pages.about.content.territorialIntegrityDescription}
          </p>
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-white mb-2">{t.territories.jammukashmir}</h4>
              <p className="text-gray-400 text-sm">{t.territories.jammukashmirDesc}</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-white mb-2">{t.territories.ladakh}</h4>
              <p className="text-gray-400 text-sm">{t.territories.ladakhDesc}</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-white mb-2">{t.territories.arunachalPradesh}</h4>
              <p className="text-gray-400 text-sm">{t.territories.arunachalPradeshDesc}</p>
            </div>
          </div>
        </div>

        <div className="text-center mt-12">
          <Link 
            href="/legal-map"
            className="inline-flex items-center px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors font-semibold"
          >
            {t.about.exploreMap}
          </Link>
        </div>
      </div>
    </div>
  );
}