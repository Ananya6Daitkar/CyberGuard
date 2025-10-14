'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../../contexts/LanguageContext';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';

export default function TestMultilingualPage() {
  const { t, language } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-cyan-400 mb-4">
            🌐 Multilingual Test Page
          </h1>
          <p className="text-gray-300 mb-4">
            Testing the multilingual support for Legal India Map
          </p>
          <div className="flex justify-center mb-6">
            <LanguageSwitcher compact={true} />
          </div>
          <div className="text-sm text-gray-400">
            Current Language: <span className="text-cyan-400 font-bold">{language.toUpperCase()}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Navigation Translations */}
          <div className="bg-slate-800/50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-cyan-400 mb-4">Navigation</h2>
            <div className="space-y-2 text-sm">
              <div><strong>Title:</strong> {t.nav.title}</div>
              <div><strong>Subtitle:</strong> {t.nav.subtitle}</div>
              <div><strong>About:</strong> {t.nav.about}</div>
              <div><strong>Documentation:</strong> {t.nav.documentation}</div>
              <div><strong>Analytics:</strong> {t.nav.analytics}</div>
            </div>
          </div>

          {/* Map Translations */}
          <div className="bg-slate-800/50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-cyan-400 mb-4">Map Interface</h2>
            <div className="space-y-2 text-sm">
              <div><strong>Total Hotspots:</strong> {t.map.totalHotspots}</div>
              <div><strong>Critical Areas:</strong> {t.map.criticalAreas}</div>
              <div><strong>Overview:</strong> {t.map.overview}</div>
              <div><strong>Risk Distribution:</strong> {t.map.riskDistribution}</div>
            </div>
          </div>

          {/* Risk Levels */}
          <div className="bg-slate-800/50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-cyan-400 mb-4">Risk Levels</h2>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span>{t.risk.critical}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-orange-500 rounded"></div>
                <span>{t.risk.high}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                <span>{t.risk.medium}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span>{t.risk.low}</span>
              </div>
            </div>
          </div>

          {/* Jurisdictions */}
          <div className="bg-slate-800/50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-cyan-400 mb-4">Jurisdictions</h2>
            <div className="space-y-2 text-sm">
              <div><strong>State:</strong> {t.jurisdiction.state}</div>
              <div><strong>District:</strong> {t.jurisdiction.district}</div>
              <div><strong>Court:</strong> {t.jurisdiction.courtJurisdiction}</div>
              <div><strong>Population:</strong> {t.jurisdiction.population}</div>
              <div><strong>Area:</strong> {t.jurisdiction.area}</div>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              href="/legal-map"
              className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
            >
              🗺️ Main Map
            </Link>
            <Link 
              href="/legal-map/home"
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              🏠 Home Page
            </Link>
            <Link 
              href="/legal-map/demo"
              className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
            >
              🌐 Full Demo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}