'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockHotspots } from '../../../../../data/mockHotspots';
import { useLanguage } from '../../../contexts/LanguageContext';
import { LanguageSwitcher } from '../../../components/LanguageSwitcher';

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const [timeRange, setTimeRange] = useState('30d');

  // Legal service level analytics (transformed from risk levels)
  const specializedServices = mockHotspots.filter(h => h.riskLevel === 'CRITICAL');
  const comprehensiveServices = mockHotspots.filter(h => h.riskLevel === 'HIGH');
  const intermediateServices = mockHotspots.filter(h => h.riskLevel === 'MEDIUM');
  const basicServices = mockHotspots.filter(h => h.riskLevel === 'LOW');

  // Backward-compatible aliases used in UI below
  const criticalHotspots = specializedServices;
  const highRiskHotspots = comprehensiveServices;
  const mediumRiskHotspots = intermediateServices;
  const lowRiskHotspots = basicServices;

  // Legal service type analytics (transformed from fraud types)
  const courtServices = mockHotspots.filter(h => h.dominantFraudType === 'UPI');
  const policeStations = mockHotspots.filter(h => h.dominantFraudType === 'ATM');
  const legalAidCenters = mockHotspots.filter(h => h.dominantFraudType === 'CARD');
  const lawyerOffices = mockHotspots.filter(h => h.dominantFraudType === 'NET_BANKING');

  const totalIncidents = mockHotspots.reduce((sum, h) => sum + h.incidentCount, 0);
  const totalAmount = mockHotspots.reduce((sum, h) => sum + h.totalAmount, 0);

  // Group hotspots by state
  const stateStats = mockHotspots.reduce((acc, hotspot) => {
    const state = hotspot.location.state;
    if (!acc[state]) {
      acc[state] = { count: 0, incidents: 0, amount: 0 };
    }
    acc[state].count++;
    acc[state].incidents += hotspot.incidentCount;
    acc[state].amount += hotspot.totalAmount;
    return acc;
  }, {} as Record<string, { count: number; incidents: number; amount: number }>);

  const topStates = Object.entries(stateStats)
    .sort(([,a], [,b]) => b.incidents - a.incidents)
    .slice(0, 10);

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
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="bg-slate-700 border border-gray-600 rounded-lg px-3 py-1 text-sm"
              >
                <option value="7d">{t.analytics.lastWeek}</option>
                <option value="30d">{t.analytics.lastMonth}</option>
                <option value="90d">{t.analytics.last3Months}</option>
                <option value="1y">{t.analytics.lastYear}</option>
              </select>
              <Link href="/legal-map" className="text-gray-300 hover:text-cyan-400 transition-colors">
                {t.nav.backToMap}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-cyan-400 mb-2">{t.analytics.title}</h1>
          <p className="text-gray-400">{t.analytics.description}</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800/50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Total Legal Services</h3>
              <span className="text-2xl">🏛️</span>
            </div>
            <div className="text-3xl font-bold text-cyan-400">{mockHotspots.length}</div>
            <div className="text-sm text-green-400">+12% {t.analytics.lastMonth}</div>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Cases Handled</h3>
              <span className="text-2xl">📋</span>
            </div>
            <div className="text-3xl font-bold text-orange-400">{totalIncidents.toLocaleString()}</div>
            <div className="text-sm text-green-400">+8% {t.analytics.lastMonth}</div>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Service Capacity</h3>
              <span className="text-2xl">⚖️</span>
            </div>
            <div className="text-3xl font-bold text-blue-400">₹{(totalAmount / 10000000).toFixed(1)}Cr</div>
            <div className="text-sm text-green-400">+15% {t.analytics.lastMonth}</div>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Specialized Services</h3>
              <span className="text-2xl">🌟</span>
            </div>
            <div className="text-3xl font-bold text-purple-400">{specializedServices.length}</div>
            <div className="text-sm text-green-400">High-priority legal services</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Risk Distribution */}
          <div className="bg-slate-800/50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Risk Level Distribution</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className="text-gray-300">Critical</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full" 
                      style={{ width: `${(criticalHotspots.length / mockHotspots.length) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-white font-semibold w-8">{criticalHotspots.length}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-orange-500 rounded"></div>
                  <span className="text-gray-300">High</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full" 
                      style={{ width: `${(highRiskHotspots.length / mockHotspots.length) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-white font-semibold w-8">{highRiskHotspots.length}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-gray-300">Medium</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ width: `${(mediumRiskHotspots.length / mockHotspots.length) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-white font-semibold w-8">{mediumRiskHotspots.length}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-gray-300">Low</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${(lowRiskHotspots.length / mockHotspots.length) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-white font-semibold w-8">{lowRiskHotspots.length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Top States */}
          <div className="bg-slate-800/50 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Top States by Incidents</h2>
            <div className="space-y-3">
              {topStates.map(([state, stats], index) => (
                <div key={state} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="text-white font-medium">{state}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-cyan-400 font-semibold">{stats.incidents}</div>
                    <div className="text-xs text-gray-400">{stats.count} hotspots</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap gap-4">
          <Link 
            href="/legal-map/reports"
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-semibold"
          >
            {t.map.generateReports}
          </Link>
          <Link 
            href="/legal-map/export"
            className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors font-semibold"
          >
            {t.map.exportData}
          </Link>
          <Link 
            href="/legal-map"
            className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors font-semibold"
          >
            🗺️ {t.map.view} on Map
          </Link>
        </div>
      </div>
    </div>
  );
}