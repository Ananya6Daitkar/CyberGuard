'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { 
  Activity, 
  AlertTriangle, 
  MapPin, 
  TrendingUp, 
  Shield,
  Globe,
  Zap,
  Eye,
  Settings,
  Languages,
  Radio,
  MessageCircle
} from 'lucide-react';
import CommunicationCenter from '@/components/CommunicationCenter';
import { loadCsvData, processAnalytics, generateMockData } from '@/lib/csvDataProcessor';
import { pythonApiClient } from '@/lib/pythonApiClient';

// Dynamically import the map to avoid SSR issues
const FraudMap = dynamic(() => import('@/components/FraudMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-800 rounded-lg">
      <div className="text-center">
        <Activity className="w-8 h-8 text-cyan-400 animate-pulse mx-auto mb-2" />
        <p className="text-gray-400">Loading Live Map...</p>
      </div>
    </div>
  )
});

interface LiveStats {
  totalIncidents: number;
  activeAlerts: number;
  hotspots: number;
  lastUpdate: Date;
}

interface RealtimeIncident {
  id: string;
  type: string;
  location: string;
  amount: number;
  timestamp: Date;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

const LiveMapPage: React.FC = () => {
  const [stats, setStats] = useState<LiveStats>({
    totalIncidents: 0,
    activeAlerts: 0,
    hotspots: 0,
    lastUpdate: new Date()
  });
  
  const [recentIncidents, setRecentIncidents] = useState<RealtimeIncident[]>([]);
  const [isStreaming, setIsStreaming] = useState(true);
  const [language, setLanguage] = useState('en');
  const [showSettings, setShowSettings] = useState(false);
  const [showCommunication, setShowCommunication] = useState(false);

  // Simulate real-time data updates
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Load CSV data for initial stats
        let csvData = await loadCsvData();
        if (csvData.length === 0) {
          csvData = generateMockData();
        }
        
        const analytics = processAnalytics(csvData);
        
        setStats({
          totalIncidents: analytics.totalIncidents,
          activeAlerts: Math.floor(analytics.totalIncidents * 0.1),
          hotspots: analytics.cityData.length,
          lastUpdate: new Date()
        });

        // Generate recent incidents
        const incidents = csvData.slice(0, 10).map((item, index) => ({
          id: `INC-${String(index + 1).padStart(4, '0')}`,
          type: item.crime_type,
          location: item.city,
          amount: item.amount_stolen,
          timestamp: new Date(item.timestamp),
          severity: (item.amount_stolen > 40000 ? 'CRITICAL' :
                   item.amount_stolen > 20000 ? 'HIGH' :
                   item.amount_stolen > 10000 ? 'MEDIUM' : 'LOW') as 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
        }));
        
        setRecentIncidents(incidents);
      } catch (error) {
        console.error('Failed to load initial data:', error);
      }
    };

    loadInitialData();
  }, []);

  // Simulate real-time updates
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      // Simulate new incident
      const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Kolkata'];
      const crimeTypes = ['UPI Fraud', 'Phishing', 'Card Skimming', 'Loan App Fraud'];
      
      const newIncident: RealtimeIncident = {
        id: `INC-${Date.now()}`,
        type: crimeTypes[Math.floor(Math.random() * crimeTypes.length)],
        location: cities[Math.floor(Math.random() * cities.length)],
        amount: Math.floor(Math.random() * 50000) + 1000,
        timestamp: new Date(),
        severity: Math.random() > 0.7 ? 'HIGH' : Math.random() > 0.4 ? 'MEDIUM' : 'LOW'
      };

      setRecentIncidents(prev => [newIncident, ...prev.slice(0, 9)]);
      setStats(prev => ({
        ...prev,
        totalIncidents: prev.totalIncidents + 1,
        lastUpdate: new Date()
      }));
    }, 5000); // New incident every 5 seconds

    return () => clearInterval(interval);
  }, [isStreaming]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'HIGH': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'MEDIUM': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'LOW': return 'text-green-400 bg-green-500/20 border-green-500/30';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  const languages = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'hi', name: 'Hindi', native: 'हिंदी' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
    { code: 'mr', name: 'Marathi', native: 'मराठी' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' }
  ];

  return (
    <div className="min-h-screen bg-gray-900 bg-cyber-grid">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-gray-700 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">CyberGuard Live</h1>
                <p className="text-xs text-gray-400">Real-time Fraud Monitoring</p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-4">
              {/* Communication Center */}
              <button
                onClick={() => setShowCommunication(true)}
                className="flex items-center space-x-2 px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
              >
                <Radio className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-gray-300">Comms</span>
              </button>

              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="flex items-center space-x-2 px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                >
                  <Languages className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-300">
                    {languages.find(l => l.code === language)?.native}
                  </span>
                </button>
                
                <AnimatePresence>
                  {showSettings && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-48 bg-slate-800 border border-gray-700 rounded-lg shadow-xl z-50"
                    >
                      <div className="p-2">
                        {languages.map((lang) => (
                          <button
                            key={lang.code}
                            onClick={() => {
                              setLanguage(lang.code);
                              setShowSettings(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                              language === lang.code 
                                ? 'bg-cyan-500/20 text-cyan-400' 
                                : 'text-gray-300 hover:bg-slate-700'
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-sm">{lang.native}</span>
                              <span className="text-xs text-gray-500">{lang.name}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Streaming Toggle */}
              <button
                onClick={() => setIsStreaming(!isStreaming)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  isStreaming 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                    : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`} />
                <span className="text-sm">{isStreaming ? 'Live' : 'Paused'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-140px)]">
          {/* Main Map Area */}
          <div className="lg:col-span-3">
            <motion.div 
              className="h-full bg-slate-800 rounded-lg border border-gray-700 overflow-hidden"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="h-full">
                <FraudMap 
                  key="india-map"
                  showHeatmap={true}
                  showMarkers={true}
                  showHotspots={true}
                  showPythonHotspots={true}
                  showScatteredHotspots={true}
                  showBanks={true}
                  showPoliceStations={true}
                  showATMs={true}
                  showLayerControls={true}
                  layerControlDefaultCollapsed={false}
                  enableLocationControl={true}
                  showTileProviderControl={true}
                  enableTileFallback={true}
                />
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Live Stats */}
            <motion.div 
              className="bg-slate-800 rounded-lg border border-gray-700 p-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-cyan-400">Live Statistics</h3>
                <Activity className="w-5 h-5 text-cyan-400" />
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Total Incidents</span>
                  <span className="text-white font-semibold">{stats.totalIncidents.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Active Alerts</span>
                  <span className="text-red-400 font-semibold">{stats.activeAlerts}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Hotspots</span>
                  <span className="text-yellow-400 font-semibold">{stats.hotspots}</span>
                </div>
                <div className="pt-2 border-t border-gray-700">
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span>Updated {stats.lastUpdate.toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Recent Incidents */}
            <motion.div 
              className="bg-slate-800 rounded-lg border border-gray-700 p-4 flex-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-cyan-400">Live Feed</h3>
                <Zap className="w-5 h-5 text-cyan-400" />
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                <AnimatePresence>
                  {recentIncidents.map((incident, index) => (
                    <motion.div
                      key={incident.id}
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ duration: 0.3 }}
                      className="p-3 bg-slate-700/50 rounded-lg border border-gray-600/50"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className={`px-2 py-1 text-xs rounded-full border ${getSeverityColor(incident.severity)}`}>
                              {incident.severity}
                            </span>
                            <span className="text-xs text-gray-500">
                              {incident.timestamp.toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-sm text-white font-medium">{incident.type}</p>
                          <p className="text-xs text-gray-400">{incident.location}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-cyan-400 font-semibold">
                            ₹{incident.amount.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Communication Center Modal */}
      <CommunicationCenter 
        isOpen={showCommunication}
        onClose={() => setShowCommunication(false)}
      />
    </div>
  );
};

export default LiveMapPage;