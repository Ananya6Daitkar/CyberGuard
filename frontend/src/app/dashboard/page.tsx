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

// Dynamically import the enhanced India Legal Map to avoid SSR issues
const IndiaLegalMap = dynamic(() => import('@/components/IndiaLegalMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-96 flex items-center justify-center bg-slate-800 rounded-lg border border-cyan-500/30">
      <div className="text-center">
        <div className="relative">
          <Activity className="w-8 h-8 text-cyan-400 animate-pulse mx-auto mb-2" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
        </div>
        <p className="text-gray-300 font-medium">Loading India Legal Map...</p>
        <p className="text-gray-500 text-sm mt-1">Complete territorial coverage</p>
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
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-slate-800/50 to-slate-700/30 p-6 rounded-xl border border-cyan-500/20"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="min-w-0 flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🇮🇳</span>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse border-2 border-slate-800"></div>
            </div>
            <div>
              <motion.h1 
                className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Legal India Dashboard
              </motion.h1>
              <motion.p 
                className="text-gray-400 mt-1 text-sm sm:text-base flex items-center space-x-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <Shield className="w-4 h-4 text-green-400" />
                <span>Complete territorial jurisdiction • Real-time legal services</span>
              </motion.p>
            </div>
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

        {/* Enhanced Real-time Stats with better visual hierarchy */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div 
            className="bg-gradient-to-br from-cyan-500/10 to-cyan-600/5 p-6 rounded-xl border border-cyan-500/30 backdrop-blur-sm"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-cyan-500/20 rounded-lg">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded-full">+12%</div>
            </div>
            <h3 className="text-sm font-medium text-cyan-400 mb-1">Legal Cases</h3>
            <p className="text-2xl font-bold text-white mb-1">{realTimeStats.totalIncidents.toLocaleString()}</p>
            <p className="text-xs text-gray-400">Cases handled this month</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 p-6 rounded-xl border border-amber-500/30 backdrop-blur-sm"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <MapPin className="w-5 h-5 text-amber-400" />
              </div>
              <div className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">Online</div>
            </div>
            <h3 className="text-sm font-medium text-amber-400 mb-1">Service Centers</h3>
            <p className="text-2xl font-bold text-white mb-1">{realTimeStats.activeHotspots}</p>
            <p className="text-xs text-gray-400">Active legal service centers</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-to-br from-green-500/10 to-green-600/5 p-6 rounded-xl border border-green-500/30 backdrop-blur-sm"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full">High</div>
            </div>
            <h3 className="text-sm font-medium text-green-400 mb-1">High Demand Areas</h3>
            <p className="text-2xl font-bold text-white mb-1">{realTimeStats.highRiskAreas}</p>
            <p className="text-xs text-gray-400">Priority regions</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 p-6 rounded-xl border border-purple-500/30 backdrop-blur-sm"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Zap className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full animate-pulse">Live</div>
            </div>
            <h3 className="text-sm font-medium text-purple-400 mb-1">System Status</h3>
            <p className="text-2xl font-bold text-white mb-1">100%</p>
            <p className="text-xs text-gray-400">Updated {realTimeStats.lastUpdate.toLocaleTimeString()}</p>
          </motion.div>
        </div>

        {/* Enhanced Map Section with improved design */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main India Legal Map */}
          <motion.div 
            className="lg:col-span-2 bg-gradient-to-br from-slate-800/60 to-slate-900/40 p-6 rounded-xl border border-cyan-500/30 backdrop-blur-sm relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-cyan-500/10 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-500/10 to-transparent rounded-full translate-y-12 -translate-x-12"></div>
            
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-lg">
                  <MapPin className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-cyan-400">India Legal Jurisdiction Map</h3>
                  <p className="text-xs text-gray-400">Complete territorial coverage including POK & disputed areas</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-green-500/10 px-3 py-1.5 rounded-full border border-green-500/30">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-xs text-green-400 font-medium">Live Data</span>
                </div>
                <Link 
                  href="/legal-jurisdiction-map"
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white text-xs rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg shadow-cyan-500/25"
                >
                  Full Map →
                </Link>
              </div>
            </div>
            <div className="map-container relative overflow-hidden rounded-xl border border-cyan-500/20 shadow-2xl shadow-cyan-500/10" style={{ height: '450px' }}>
              <IndiaLegalMap 
                className="w-full h-full"
                initialCenter={[20.5937, 78.9629]}
                initialZoom={5}
              />
            </div>
            
            {/* Map overlay info */}
            <div className="absolute bottom-8 left-8 bg-slate-900/90 backdrop-blur-md border border-cyan-500/30 rounded-lg p-3 shadow-xl">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-2xl">🇮🇳</span>
                <span className="text-sm font-semibold text-cyan-400">Bharat Legal Map</span>
              </div>
              <div className="text-xs text-gray-400 space-y-1">
                <div>• Complete India including J&K, Ladakh</div>
                <div>• Arunachal Pradesh fully mapped</div>
                <div>• Legal boundaries as per GoI</div>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats & Actions */}
          <motion.div 
            className="space-y-4 relative z-10"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {/* Enhanced Legal Map Preview */}
            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/40 p-5 rounded-xl border border-cyan-500/30 backdrop-blur-sm relative z-20">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-cyan-500/20 rounded-lg">
                  <Shield className="w-4 h-4 text-cyan-400" />
                </div>
                <h4 className="text-md font-semibold text-cyan-400">Legal Jurisdiction Status</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-300">Complete India Coverage</span>
                  </div>
                  <span className="text-xs text-green-400 bg-green-500/20 px-2 py-1 rounded-full">✓ Active</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-300">POK & Disputed Areas</span>
                  </div>
                  <span className="text-xs text-green-400 bg-green-500/20 px-2 py-1 rounded-full">✓ Included</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-300">Legal Boundaries</span>
                  </div>
                  <span className="text-xs text-green-400 bg-green-500/20 px-2 py-1 rounded-full">✓ Official GoI</span>
                </div>
                <Link 
                  href="/legal-jurisdiction-map"
                  className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white text-sm rounded-lg transition-all duration-200 text-center block transform hover:scale-105 shadow-lg shadow-cyan-500/25"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <MapPin className="w-4 h-4" />
                    <span>View Full Legal Map</span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Enhanced Quick Actions */}
            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/40 p-5 rounded-xl border border-cyan-500/30 backdrop-blur-sm relative z-20">
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 bg-purple-500/20 rounded-lg">
                  <Zap className="w-4 h-4 text-purple-400" />
                </div>
                <h4 className="text-md font-semibold text-purple-400">Quick Actions</h4>
              </div>
              <div className="space-y-3">
                <Link 
                  href="/hotspots"
                  className="w-full px-4 py-3 bg-gradient-to-r from-orange-600/20 to-red-600/20 hover:from-orange-600/30 hover:to-red-600/30 border border-orange-500/30 text-white text-sm rounded-lg transition-all duration-200 text-center block transform hover:scale-105"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-orange-400" />
                    <span>View All Hotspots</span>
                  </div>
                </Link>
                <Link 
                  href="/alerts"
                  className="w-full px-4 py-3 bg-gradient-to-r from-yellow-600/20 to-amber-600/20 hover:from-yellow-600/30 hover:to-amber-600/30 border border-yellow-500/30 text-white text-sm rounded-lg transition-all duration-200 text-center block transform hover:scale-105"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <Activity className="w-4 h-4 text-yellow-400" />
                    <span>Active Alerts</span>
                  </div>
                </Link>
                <Link 
                  href="/reports"
                  className="w-full px-4 py-3 bg-gradient-to-r from-green-600/20 to-emerald-600/20 hover:from-green-600/30 hover:to-emerald-600/30 border border-green-500/30 text-white text-sm rounded-lg transition-all duration-200 text-center block transform hover:scale-105"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-400" />
                    <span>Generate Report</span>
                  </div>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Enhanced Recent Activity */}
        <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/40 p-6 rounded-xl border border-cyan-500/30 backdrop-blur-sm relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-cyan-500/5 to-transparent rounded-full -translate-y-10 translate-x-10"></div>
          
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-lg">
              <Activity className="w-5 h-5 text-cyan-400" />
            </div>
            <h3 className="text-lg font-semibold text-cyan-400">Recent Activity</h3>
            <div className="flex-1"></div>
            <div className="text-xs text-gray-400 bg-slate-700/50 px-2 py-1 rounded-full">Live Updates</div>
          </div>
          
          <div className="space-y-4">
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/5 rounded-xl border border-green-500/20"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-white font-medium">New legal aid center opened</p>
                  <p className="text-sm text-gray-400 flex items-center space-x-1">
                    <span>📍 Mumbai, Maharashtra</span>
                    <span>•</span>
                    <span>2 minutes ago</span>
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-green-500/20 text-green-400 text-xs rounded-full font-medium animate-pulse">NEW</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-500/10 to-amber-500/5 rounded-xl border border-yellow-500/20"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-yellow-500/20 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <p className="text-white font-medium">High demand for legal services</p>
                  <p className="text-sm text-gray-400 flex items-center space-x-1">
                    <span>📍 Delhi, NCR</span>
                    <span>•</span>
                    <span>5 minutes ago</span>
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full font-medium">HIGH DEMAND</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/5 rounded-xl border border-blue-500/20"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <Shield className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-medium">New court jurisdiction mapped</p>
                  <p className="text-sm text-gray-400 flex items-center space-x-1">
                    <span>📍 Bangalore, Karnataka</span>
                    <span>•</span>
                    <span>8 minutes ago</span>
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-blue-500/20 text-blue-400 text-xs rounded-full font-medium">JURISDICTION UPDATE</span>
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