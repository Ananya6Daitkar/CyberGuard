'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../../../contexts/LanguageContext';
import { LanguageSwitcher } from '../../../components/LanguageSwitcher';

export default function DemoPage() {
    const { t, language } = useLanguage();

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
                            <LanguageSwitcher compact={true} />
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
                    <h1 className="text-4xl font-bold text-cyan-400 mb-4">
                        🌐 Multilingual Support Demo
                    </h1>
                    <p className="text-xl text-gray-300">
                        Experience the Legal India Map in multiple Indian languages
                    </p>
                    <div className="mt-4 text-sm text-gray-400">
                        Current Language: <span className="text-cyan-400 font-semibold">{language.toUpperCase()}</span>
                    </div>
                </div>

                {/* Language Showcase */}
                <div className="grid md:grid-cols-2 gap-8 mb-12">
                    <div className="bg-slate-800/50 rounded-lg p-6">
                        <h2 className="text-2xl font-semibold text-cyan-400 mb-4">🗺️ {t.features.interactiveMapping}</h2>
                        <p className="text-gray-300 mb-4">{t.features.interactiveMappingDesc}</p>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                                <span className="text-gray-400">{t.map.totalHotspots}:</span>
                                <span className="text-cyan-400 font-semibold">42</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                                <span className="text-gray-400">{t.map.criticalAreas}:</span>
                                <span className="text-red-400 font-semibold">8</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                                <span className="text-gray-400">{t.map.statesCovered}:</span>
                                <span className="text-green-400 font-semibold">36</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-800/50 rounded-lg p-6">
                        <h2 className="text-2xl font-semibold text-cyan-400 mb-4">📊 {t.analytics.title}</h2>
                        <p className="text-gray-300 mb-4">{t.analytics.description}</p>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                                <span className="text-gray-400">{t.analytics.totalIncidents}:</span>
                                <span className="text-orange-400 font-semibold">1,247</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                                <span className="text-gray-400">{t.analytics.financialImpact}:</span>
                                <span className="text-red-400 font-semibold">₹12.5Cr</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Risk Levels */}
                <div className="bg-slate-800/50 rounded-lg p-6 mb-12">
                    <h2 className="text-2xl font-semibold text-cyan-400 mb-6">{t.map.riskDistribution}</h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-center">
                            <div className="text-3xl font-bold text-red-400 mb-2">8</div>
                            <div className="text-red-400 font-medium">{t.risk.critical}</div>
                        </div>

                        <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4 text-center">
                            <div className="text-3xl font-bold text-orange-400 mb-2">15</div>
                            <div className="text-orange-400 font-medium">{t.risk.high}</div>
                        </div>

                        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 text-center">
                            <div className="text-3xl font-bold text-yellow-400 mb-2">12</div>
                            <div className="text-yellow-400 font-medium">{t.risk.medium}</div>
                        </div>

                        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 text-center">
                            <div className="text-3xl font-bold text-green-400 mb-2">7</div>
                            <div className="text-green-400 font-medium">{t.risk.low}</div>
                        </div>
                    </div>
                </div>

                {/* Jurisdiction Types */}
                <div className="bg-slate-800/50 rounded-lg p-6 mb-12">
                    <h2 className="text-2xl font-semibold text-cyan-400 mb-6">⚖️ {t.features.legalJurisdictions}</h2>

                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <div className="text-4xl mb-3">🏛️</div>
                            <h3 className="text-lg font-semibold text-white mb-2">{t.jurisdiction.state}</h3>
                            <p className="text-gray-400 text-sm">28 {t.jurisdiction.state}s + 8 UTs</p>
                        </div>

                        <div className="text-center">
                            <div className="text-4xl mb-3">🏢</div>
                            <h3 className="text-lg font-semibold text-white mb-2">{t.jurisdiction.district}</h3>
                            <p className="text-gray-400 text-sm">766 {t.jurisdiction.district}s</p>
                        </div>

                        <div className="text-center">
                            <div className="text-4xl mb-3">⚖️</div>
                            <h3 className="text-lg font-semibold text-white mb-2">{t.jurisdiction.courtJurisdiction}</h3>
                            <p className="text-gray-400 text-sm">25 {t.map.legalCoverage}</p>
                        </div>
                    </div>
                </div>

                {/* Territorial Integrity */}
                <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-lg p-8 border border-cyan-500/20 mb-12">
                    <h2 className="text-3xl font-semibold text-cyan-400 mb-6">{t.about.territorialIntegrity}</h2>
                    <p className="text-gray-300 leading-relaxed mb-6">
                        {t.about.territorialText}
                    </p>

                    <div className="grid md:grid-cols-3 gap-6">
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

                {/* Action Buttons */}
                <div className="text-center">
                    <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <Link
                            href="/legal-map"
                            className="px-8 py-4 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors font-semibold text-lg"
                        >
                            🗺️ {t.map.viewAnalytics.replace('📊 ', '')}
                        </Link>
                        <Link
                            href="/legal-map/analytics"
                            className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-semibold text-lg"
                        >
                            📊 {t.analytics.title}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}