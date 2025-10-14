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

        {/* Enhanced Real-time Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <motion.div 
            className="bg-gray-800/50 p-6 rounded-lg border border-gray-700/50"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-cyan-400">Legal Cases</h3>
              <TrendingUp className="w-5 h-5 text-cyan-400" />
            </div>
            <p className="text-3xl font-bold text-white">{realTimeStats.totalIncidents.toLocaleString()}</p>
            <p className="text-sm text-gray-400 mt-1">Cases handled this month</p>
          </motion.div>
          
          <motion.div 
            className="bg-gray-800/50 p-6 rounded-lg border border-gray-700/50"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-yellow-400">Service Centers</h3>
              <MapPin className="w-5 h-5 text-yellow-400" />
            </div>
            <p className="text-3xl font-bold text-white">{realTimeStats.activeHotspots}</p>
            <p className="text-sm text-gray-400 mt-1">Active legal service centers</p>
          </motion.div>
          
          <motion.div 
            className="bg-gray-800/50 p-6 rounded-lg border border-gray-700/50"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-green-400">High Demand Areas</h3>
              <AlertTriangle className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">{realTimeStats.highRiskAreas}</p>
            <p className="text-sm text-gray-400 mt-1">Updated {realTimeStats.lastUpdate.toLocaleTimeString()}</p>
          </motion.div>
        </div>

        {/* Map Section with Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Map */}
          <motion.div 
            className="lg:col-span-2 bg-gray-800/50 p-6 rounded-lg border border-gray-700/50 relative"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-cyan-400">Legal Jurisdiction Map</h3>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-sm text-gray-400">Live Data</span>
                </div>
                <Link 
                  href="/legal-jurisdiction-map"
                  className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white text-xs rounded-full transition-colors"
                >
                  Full Map →
                </Link>
              </div>
            </div>
            <div className="map-container relative overflow-hidden rounded-lg" style={{ height: '400px' }}>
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
          </motion.div>

          {/* Quick Stats & Actions */}
          <motion.div 
            className="space-y-4 relative z-10"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {/* Legal Map Preview */}
            <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 relative z-20">
              <h4 className="text-md font-semibold text-cyan-400 mb-3">Legal Jurisdiction</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Complete India Coverage</span>
                  <span className="text-xs text-green-400">✓ Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">POK & Disputed Areas</span>
                  <span className="text-xs text-green-400">✓ Included</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Legal Boundaries</span>
                  <span className="text-xs text-green-400">✓ Official</span>
                </div>
                <Link 
                  href="/legal-jurisdiction-map"
                  className="w-full mt-3 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm rounded-lg transition-colors text-center block"
                >
                  View Full Legal Map
                </Link>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 relative z-20">
              <h4 className="text-md font-semibold text-cyan-400 mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <Link 
                  href="/hotspots"
                  className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors text-center block"
                >
                  View All Hotspots
                </Link>
                <Link 
                  href="/alerts"
                  className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors text-center block"
                >
                  Active Alerts
                </Link>
                <Link 
                  href="/reports"
                  className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors text-center block"
                >
                  Generate Report
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700/50">
          <h3 className="text-lg font-semibold text-cyan-400 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
              <div>
                <p className="text-white font-medium">New legal aid center opened</p>
                <p className="text-sm text-gray-400">Mumbai, Maharashtra - 2 minutes ago</p>
              </div>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">NEW</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
              <div>
                <p className="text-white font-medium">High demand for legal services</p>
                <p className="text-sm text-gray-400">Delhi, NCR - 5 minutes ago</p>
              </div>
              <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">DEMAND</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
              <div>
                <p className="text-white font-medium">New court jurisdiction mapped</p>
                <p className="text-sm text-gray-400">Bangalore, Karnataka - 8 minutes ago</p>
              </div>
              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">UPDATE</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Communication Center Modal */}
      <CommunicationCenter 
        isOpen={showCommunication}
        onClose={() => setShowCommunication(false)}
      />
    </DashboardLayout>
  );
}