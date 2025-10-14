'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import '@/styles/dashboard-fix.css';
import DashboardLayout from '@/components/DashboardLayout';
import CommunicationCenter from '@/components/CommunicationCenter';
import { loadCsvData, processAnalytics, generateMockData } from '@/lib/csvDataProcessor';
import { useTranslation } from '@/lib/i18n';
import { 
  Radio, 
  Languages, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  MapPin,
  Shield,
  Zap
} from 'lucide-react';

// Dynamically import the map to avoid SSR issues
const FraudMap = dynamic(() => import('@/components/FraudMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-96 flex items-center justify-center bg-slate-800 rounded-lg">
      <div className="text-center">
        <Activity className="w-8 h-8 text-cyan-400 animate-pulse mx-auto mb-2" />
        <p className="text-gray-400">Loading Map...</p>
      </div>
    </div>
  )
});

export default function DashboardPage() {
  const [showCommunication, setShowCommunication] = useState(false);
  const [language, setLanguage] = useState('en');
  const [realTimeStats, setRealTimeStats] = useState({
    totalIncidents: 1247,
    activeHotspots: 23,
    highRiskAreas: 8,
    lastUpdate: new Date()
  });
  const { t } = useTranslation(language);

  // Load real-time data
  useEffect(() => {
    const loadRealTimeData = async () => {
      try {
        let csvData = await loadCsvData();
        if (csvData.length === 0) {
          csvData = generateMockData();
        }
        
        const analytics = processAnalytics(csvData);
        setRealTimeStats({
          totalIncidents: analytics.totalIncidents,
          activeHotspots: analytics.cityData.length,
          highRiskAreas: Math.floor(analytics.cityData.length * 0.3),
          lastUpdate: new Date()
        });
      } catch (error) {
        console.error('Failed to load real-time data:', error);
      }
    };

    loadRealTimeData();
    const interval = setInterval(loadRealTimeData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const languages = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'hi', name: 'Hindi', native: 'हिंदी' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
    { code: 'mr', name: 'Marathi', native: 'मराठी' },
    { code: 'ta', name: 'Tamil', native: 'தமিழ்' }
  ];

  return (
    <DashboardLayout currentPage="dashboard">
      <motion.div 
        className="space-y-4 sm:space-y-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Page Header */}
        <motion.div 
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="min-w-0">
            <motion.h1 
              className="text-2xl sm:text-3xl font-bold text-cyan-400"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Dashboard
            </motion.h1>
            <motion.p 
              className="text-gray-400 mt-1 text-sm sm:text-base"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              Legal jurisdiction services overview
            </motion.p>
          </div>
          
          {/* Enhanced Controls */}
          <div className="flex items-center space-x-3">
            {/* Communication Center */}
            <button
              onClick={() => setShowCommunication(true)}
              className="flex items-center space-x-2 px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
            >
              <Radio className="w-4 h-4 text-cyan-400" />
              <span className="text-sm text-gray-300">Comms</span>
            </button>

            {/* Language Selector */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.native}
                </option>
              ))}
            </select>
            
            <motion.div 
              className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-green-500/10 rounded-lg border border-green-500/30 flex-shrink-0"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              whileHover={{ scale: 1.05 }}
            >
              <motion.div 
                className="w-2 h-2 bg-green-400 rounded-full"
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <span className="text-green-400 text-sm font-medium">System Active</span>
            </motion.div>
          </div>
        </motion.div>

        {/* Enhanced Real-time Stats with Better Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <motion.div 
            className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-6 rounded-xl border border-cyan-500/20 backdrop-blur-sm"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-cyan-500/20 rounded-lg border border-cyan-500/30">
                <TrendingUp className="w-6 h-6 text-cyan-400" />
              </div>
              <div className="text-right">
                <div className="text-xs text-cyan-400 font-medium">+12% this month</div>
                <div className="text-xs text-gray-400">vs last month</div>
              </div>
            </div>
            <h3 className="text-lg font-bold text-cyan-400 mb-2">Legal Cases</h3>
            <p className="text-3xl font-bold text-white mb-1">{realTimeStats.totalIncidents.toLocaleString()}</p>
            <p className="text-sm text-gray-400">Cases handled this month</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 p-6 rounded-xl border border-yellow-500/20 backdrop-blur-sm"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
                <MapPin className="w-6 h-6 text-yellow-400" />
              </div>
              <div className="text-right">
                <div className="text-xs text-yellow-400 font-medium">+3 new</div>
                <div className="text-xs text-gray-400">this week</div>
              </div>
            </div>
            <h3 className="text-lg font-bold text-yellow-400 mb-2">Service Centers</h3>
            <p className="text-3xl font-bold text-white mb-1">{realTimeStats.activeHotspots}</p>
            <p className="text-sm text-gray-400">Active legal service centers</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 p-6 rounded-xl border border-green-500/20 backdrop-blur-sm"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-lg border border-green-500/30">
                <AlertTriangle className="w-6 h-6 text-green-400" />
              </div>
              <div className="text-right">
                <div className="text-xs text-green-400 font-medium">Live</div>
                <div className="text-xs text-gray-400">real-time</div>
              </div>
            </div>
            <h3 className="text-lg font-bold text-green-400 mb-2">High Demand Areas</h3>
            <p className="text-3xl font-bold text-white mb-1">{realTimeStats.highRiskAreas}</p>
            <p className="text-sm text-gray-400">Updated {realTimeStats.lastUpdate.toLocaleTimeString()}</p>
          </motion.div>
        </div>

        {/* Enhanced Map Section with Improved UI */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Map with Enhanced Design */}
          <motion.div 
            className="lg:col-span-2 bg-gradient-to-br from-slate-800/60 to-slate-900/60 p-6 rounded-xl border border-cyan-500/20 relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            {/* Enhanced Map Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/30">
                  <MapPin className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-cyan-400">🇮🇳 India Legal Map</h3>
                  <p className="text-sm text-gray-400">Complete territorial coverage with legal jurisdictions</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-green-500/10 rounded-lg border border-green-500/30">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-sm text-green-400 font-medium">Live Data</span>
                </div>
                <Link 
                  href="/legal-jurisdiction-map"
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white text-sm rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/25"
                >
                  Full Map →
                </Link>
              </div>
            </div>
            
            {/* Enhanced Map Container */}
            <div className="map-container relative overflow-hidden rounded-xl border border-cyan-500/20 shadow-2xl shadow-cyan-500/10" style={{ height: '450px' }}>
              <FraudMap 
                showHeatmap={true}
                showMarkers={true}
                showHotspots={true}
                showPythonHotspots={true}
                showScatteredHotspots={true}
                showBanks={false}
                showPoliceStations={false}
                showATMs={false}
                showLayerControls={true}
                layerControlDefaultCollapsed={true}
                enableLocationControl={false}
                showTileProviderControl={false}
                enableTileFallback={true}
              />
            </div>
            
            {/* Map Status Overlay */}
            <div className="absolute bottom-4 left-4 right-4 bg-slate-900/95 backdrop-blur-md rounded-lg p-3 border border-cyan-500/30">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="space-y-1">
                  <div className="text-lg font-bold text-cyan-400">{realTimeStats.totalIncidents.toLocaleString()}</div>
                  <div className="text-xs text-gray-400">Legal Cases</div>
                </div>
                <div className="space-y-1">
                  <div className="text-lg font-bold text-yellow-400">{realTimeStats.activeHotspots}</div>
                  <div className="text-xs text-gray-400">Service Centers</div>
                </div>
                <div className="space-y-1">
                  <div className="text-lg font-bold text-green-400">{realTimeStats.highRiskAreas}</div>
                  <div className="text-xs text-gray-400">High Demand</div>
                </div>
                <div className="space-y-1">
                  <div className="text-lg font-bold text-purple-400">100%</div>
                  <div className="text-xs text-gray-400">Coverage</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Quick Stats & Actions */}
          <motion.div 
            className="space-y-6 relative z-10"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {/* Legal Map Preview with Enhanced Design */}
            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 p-6 rounded-xl border border-cyan-500/20 relative z-20 backdrop-blur-sm">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/30">
                  <Shield className="w-5 h-5 text-cyan-400" />
                </div>
                <h4 className="text-lg font-bold text-cyan-400">Legal Coverage</h4>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg border border-green-500/20">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-sm text-gray-300">Complete India Coverage</span>
                  </div>
                  <span className="text-xs text-green-400 font-medium">✓ Active</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg border border-blue-500/20">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-sm text-gray-300">All Territories Included</span>
                  </div>
                  <span className="text-xs text-blue-400 font-medium">✓ Included</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg border border-purple-500/20">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    <span className="text-sm text-gray-300">Official Boundaries</span>
                  </div>
                  <span className="text-xs text-purple-400 font-medium">✓ Official</span>
                </div>
                <Link 
                  href="/legal-jurisdiction-map"
                  className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white text-sm rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/25 text-center block font-medium"
                >
                  View Full Legal Map
                </Link>
              </div>
            </div>

            {/* Enhanced Quick Actions */}
            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 p-6 rounded-xl border border-cyan-500/20 relative z-20 backdrop-blur-sm">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                  <Zap className="w-5 h-5 text-yellow-400" />
                </div>
                <h4 className="text-lg font-bold text-cyan-400">Quick Actions</h4>
              </div>
              <div className="space-y-3">
                <Link 
                  href="/hotspots"
                  className="w-full px-4 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-white text-sm rounded-lg transition-all duration-300 transform hover:scale-105 border border-slate-600/50 hover:border-cyan-500/50 text-center block font-medium"
                >
                  🔥 View All Hotspots
                </Link>
                <Link 
                  href="/alerts"
                  className="w-full px-4 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-white text-sm rounded-lg transition-all duration-300 transform hover:scale-105 border border-slate-600/50 hover:border-cyan-500/50 text-center block font-medium"
                >
                  🚨 Active Alerts
                </Link>
                <Link 
                  href="/reports"
                  className="w-full px-4 py-3 bg-slate-700/50 hover:bg-slate-600/50 text-white text-sm rounded-lg transition-all duration-300 transform hover:scale-105 border border-slate-600/50 hover:border-cyan-500/50 text-center block font-medium"
                >
                  📊 Generate Report
                </Link>
              </div>
            </div>

            {/* System Status Card */}
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 p-6 rounded-xl border border-green-500/20 relative z-20 backdrop-blur-sm">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-green-500/10 rounded-lg border border-green-500/30">
                  <Activity className="w-5 h-5 text-green-400" />
                </div>
                <h4 className="text-lg font-bold text-green-400">System Status</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Map Services</span>
                  <span className="text-xs text-green-400 font-medium">✓ Online</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Data Sync</span>
                  <span className="text-xs text-green-400 font-medium">✓ Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Last Update</span>
                  <span className="text-xs text-cyan-400 font-medium">{realTimeStats.lastUpdate.toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Enhanced Recent Activity */}
        <motion.div 
          className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 p-6 rounded-xl border border-cyan-500/20 backdrop-blur-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/30">
              <Activity className="w-5 h-5 text-cyan-400" />
            </div>
            <h3 className="text-xl font-bold text-cyan-400">Recent Activity</h3>
          </div>
          <div className="space-y-4">
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20 hover:border-green-500/40 transition-all duration-300"
              whileHover={{ scale: 1.02, x: 5 }}
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <p className="text-white font-medium">New legal aid center opened</p>
                  <p className="text-sm text-gray-400">Mumbai, Maharashtra - 2 minutes ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full font-medium border border-green-500/30">NEW</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-500/10 to-amber-500/10 rounded-lg border border-yellow-500/20 hover:border-yellow-500/40 transition-all duration-300"
              whileHover={{ scale: 1.02, x: 5 }}
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-yellow-500/20 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                </div>
                <div>
                  <p className="text-white font-medium">High demand for legal services</p>
                  <p className="text-sm text-gray-400">Delhi, NCR - 5 minutes ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full font-medium border border-yellow-500/30">DEMAND</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-lg border border-blue-500/20 hover:border-blue-500/40 transition-all duration-300"
              whileHover={{ scale: 1.02, x: 5 }}
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <MapPin className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-medium">New court jurisdiction mapped</p>
                  <p className="text-sm text-gray-400">Bangalore, Karnataka - 8 minutes ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full font-medium border border-blue-500/30">UPDATE</span>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>

      {/* Communication Center Modal */}
      <CommunicationCenter 
        isOpen={showCommunication}
        onClose={() => setShowCommunication(false)}
      />
    </DashboardLayout>
  );
}