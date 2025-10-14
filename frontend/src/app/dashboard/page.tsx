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

// Dynamically import the Indian Legal Map to avoid SSR issues
const IndiaLegalMap = dynamic(() => import('@/components/IndiaLegalMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-96 flex items-center justify-center bg-slate-800 rounded-lg">
      <div className="text-center">
        <Activity className="w-8 h-8 text-cyan-400 animate-pulse mx-auto mb-2" />
        <p className="text-gray-400">Loading Indian Legal Map...</p>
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
        {/* Enhanced Page Header */}
        <motion.div 
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="min-w-0">
            <motion.div 
              className="flex items-center space-x-3 mb-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-cyan-400">
                  Legal Jurisdiction Dashboard
                </h1>
                <p className="text-gray-400 text-sm sm:text-base">
                  Complete India legal services monitoring & analytics
                </p>
              </div>
            </motion.div>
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

        {/* Enhanced Real-time Stats with Better Visual Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div 
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-xl border border-cyan-500/20 shadow-lg shadow-cyan-500/10"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-cyan-400">{realTimeStats.totalIncidents.toLocaleString()}</p>
                <p className="text-sm text-gray-400">Total Cases</p>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Legal Cases</h3>
            <p className="text-sm text-gray-400">Cases handled this month</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-xl border border-yellow-500/20 shadow-lg shadow-yellow-500/10"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-yellow-400">{realTimeStats.activeHotspots}</p>
                <p className="text-sm text-gray-400">Active Centers</p>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Service Centers</h3>
            <p className="text-sm text-gray-400">Legal service centers</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-xl border border-green-500/20 shadow-lg shadow-green-500/10"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-green-400">{realTimeStats.highRiskAreas}</p>
                <p className="text-sm text-gray-400">High Demand</p>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">High Demand Areas</h3>
            <p className="text-sm text-gray-400">Updated {realTimeStats.lastUpdate.toLocaleTimeString()}</p>
          </motion.div>

          <motion.div 
            className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-xl border border-purple-500/20 shadow-lg shadow-purple-500/10"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-purple-400">28</p>
                <p className="text-sm text-gray-400">States & UTs</p>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Coverage</h3>
            <p className="text-sm text-gray-400">Complete India coverage</p>
          </motion.div>
        </div>

        {/* Enhanced Map Section with Better Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Main Map */}
          <motion.div 
            className="lg:col-span-2 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-xl border border-cyan-500/20 shadow-lg shadow-cyan-500/10 relative"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-cyan-400">Indian Legal Jurisdiction Map</h3>
                  <p className="text-sm text-gray-400">Complete India with legal boundaries & hotspots</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 rounded-full">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-sm text-green-400 font-medium">Live Data</span>
                </div>
                <Link 
                  href="/legal-jurisdiction-map"
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white text-sm rounded-lg transition-all duration-200 shadow-lg shadow-cyan-500/25"
                >
                  View Full Map →
                </Link>
              </div>
            </div>
            <div className="map-container relative overflow-hidden rounded-xl border border-cyan-500/30" style={{ height: '450px' }}>
              <IndiaLegalMap 
                className="w-full h-full"
                initialCenter={[23.5, 78.9629]}
                initialZoom={5}
                onJurisdictionSelect={(jurisdiction) => {
                  console.log('Selected jurisdiction:', jurisdiction);
                }}
                onHotspotSelect={(hotspot) => {
                  console.log('Selected hotspot:', hotspot);
                }}
              />
            </div>
          </motion.div>

          {/* Enhanced Quick Stats & Actions */}
          <motion.div 
            className="space-y-6 relative z-10"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {/* Legal Map Status */}
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-xl border border-cyan-500/20 shadow-lg shadow-cyan-500/10 relative z-20">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <h4 className="text-lg font-bold text-cyan-400">Legal Coverage Status</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <span className="text-sm text-gray-300">Complete India Coverage</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-400 font-medium">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <span className="text-sm text-gray-300">POK & Disputed Areas</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-400 font-medium">Included</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <span className="text-sm text-gray-300">Legal Boundaries</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-400 font-medium">Official</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <span className="text-sm text-gray-300">Court Jurisdictions</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-400 font-medium">Mapped</span>
                  </div>
                </div>
                <Link 
                  href="/legal-jurisdiction-map"
                  className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white text-sm rounded-lg transition-all duration-200 text-center block shadow-lg shadow-cyan-500/25"
                >
                  View Full Legal Map →
                </Link>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-xl border border-purple-500/20 shadow-lg shadow-purple-500/10 relative z-20">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <h4 className="text-lg font-bold text-purple-400">Quick Actions</h4>
              </div>
              <div className="space-y-3">
                <Link 
                  href="/hotspots"
                  className="w-full px-4 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white text-sm rounded-lg transition-all duration-200 text-center block border border-slate-600/50"
                >
                  🔥 View All Hotspots
                </Link>
                <Link 
                  href="/alerts"
                  className="w-full px-4 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white text-sm rounded-lg transition-all duration-200 text-center block border border-slate-600/50"
                >
                  🚨 Active Alerts
                </Link>
                <Link 
                  href="/reports"
                  className="w-full px-4 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white text-sm rounded-lg transition-all duration-200 text-center block border border-slate-600/50"
                >
                  📊 Generate Report
                </Link>
                <Link 
                  href="/analytics"
                  className="w-full px-4 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white text-sm rounded-lg transition-all duration-200 text-center block border border-slate-600/50"
                >
                  📈 View Analytics
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Enhanced Recent Activity */}
        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 rounded-xl border border-cyan-500/20 shadow-lg shadow-cyan-500/10">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-xl font-bold text-cyan-400">Recent Activity</h3>
          </div>
          <div className="space-y-4">
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-700/50 to-slate-800/50 rounded-lg border border-green-500/20"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">🏛️</span>
                </div>
                <div>
                  <p className="text-white font-medium">New legal aid center opened</p>
                  <p className="text-sm text-gray-400">Mumbai, Maharashtra - 2 minutes ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full font-medium border border-green-500/30">NEW</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-700/50 to-slate-800/50 rounded-lg border border-yellow-500/20"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">📈</span>
                </div>
                <div>
                  <p className="text-white font-medium">High demand for legal services</p>
                  <p className="text-sm text-gray-400">Delhi, NCR - 5 minutes ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full font-medium border border-yellow-500/30">DEMAND</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-700/50 to-slate-800/50 rounded-lg border border-blue-500/20"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">⚖️</span>
                </div>
                <div>
                  <p className="text-white font-medium">New court jurisdiction mapped</p>
                  <p className="text-sm text-gray-400">Bangalore, Karnataka - 8 minutes ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full font-medium border border-blue-500/30">UPDATE</span>
            </motion.div>

            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-700/50 to-slate-800/50 rounded-lg border border-purple-500/20"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">🔍</span>
                </div>
                <div>
                  <p className="text-white font-medium">Legal case analysis completed</p>
                  <p className="text-sm text-gray-400">Chennai, Tamil Nadu - 12 minutes ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 text-xs rounded-full font-medium border border-purple-500/30">ANALYSIS</span>
            </motion.div>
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