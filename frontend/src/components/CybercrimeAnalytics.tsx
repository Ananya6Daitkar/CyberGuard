'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp, 
  MapPin, 
  AlertTriangle, 
  DollarSign,
  Calendar,
  Users,
  Shield,
  Activity,
  RefreshCw,
  Database
} from 'lucide-react';
import { loadCsvData, processAnalytics, generateMockData, CybercrimeRecord } from '@/lib/csvDataProcessor';



const COLORS = {
  'UPI Fraud': '#ef4444',
  'Phishing': '#f97316', 
  'Card Skimming': '#eab308',
  'Loan App Fraud': '#8b5cf6'
};

const CybercrimeAnalytics: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [csvData, setCsvData] = useState<CybercrimeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load CSV data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await loadCsvData();
        if (data.length === 0) {
          // Fallback to mock data if CSV loading fails
          console.log('CSV data not available, using mock data');
          setCsvData(generateMockData());
        } else {
          console.log(`Loaded ${data.length} records from CSV`);
          setCsvData(data);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to load data, using mock data');
        setCsvData(generateMockData());
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Process data for analytics
  const analytics = useMemo(() => {
    if (csvData.length === 0) {
      return {
        totalIncidents: 0,
        totalAmount: 0,
        avgAmount: 0,
        maxAmount: 0,
        crimeTypeData: [],
        cityData: [],
        trendData: [],
        filteredData: []
      };
    }

    return processAnalytics(csvData, selectedTimeRange, selectedCity);
  }, [csvData, selectedTimeRange, selectedCity]);

  const handleRefreshData = async () => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await loadCsvData();
        if (data.length === 0) {
          setCsvData(generateMockData());
        } else {
          setCsvData(data);
        }
      } catch (err) {
        console.error('Failed to refresh data:', err);
        setError('Failed to refresh data');
      } finally {
        setLoading(false);
      }
    };

    await loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading cybercrime data...</p>
        </div>
      </div>
    );
  }



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-cyan-400">Cybercrime Analytics</h2>
          <div className="flex items-center gap-2">
            <p className="text-gray-400">Data insights from complaint records</p>
            {error && (
              <span className="px-2 py-1 bg-amber-500/20 text-amber-400 text-xs rounded-full">
                Demo Data
              </span>
            )}
            {!error && csvData.length > 0 && (
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                Live Data ({csvData.length} records)
              </span>
            )}
          </div>
        </div>
        
        {/* Filters and Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleRefreshData}
            disabled={loading}
            className="px-3 py-2 bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-lg hover:bg-cyan-500/30 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Time</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Cities</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Delhi">Delhi</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Kolkata">Kolkata</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div 
          className="bg-slate-800 p-6 rounded-lg border border-cyan-500/30"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Incidents</p>
              <p className="text-2xl font-bold text-white">{analytics.totalIncidents.toLocaleString()}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-cyan-400" />
          </div>
        </motion.div>

        <motion.div 
          className="bg-slate-800 p-6 rounded-lg border border-red-500/30"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Loss</p>
              <p className="text-2xl font-bold text-white">₹{analytics.totalAmount.toLocaleString()}</p>
            </div>
            <DollarSign className="w-8 h-8 text-red-400" />
          </div>
        </motion.div>

        <motion.div 
          className="bg-slate-800 p-6 rounded-lg border border-yellow-500/30"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Average Loss</p>
              <p className="text-2xl font-bold text-white">₹{Math.round(analytics.avgAmount).toLocaleString()}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-yellow-400" />
          </div>
        </motion.div>

        <motion.div 
          className="bg-slate-800 p-6 rounded-lg border border-purple-500/30"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Highest Loss</p>
              <p className="text-2xl font-bold text-white">₹{analytics.maxAmount.toLocaleString()}</p>
            </div>
            <Shield className="w-8 h-8 text-purple-400" />
          </div>
        </motion.div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crime Type Distribution */}
        <motion.div 
          className="bg-slate-800 p-6 rounded-lg border border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-lg font-semibold text-cyan-400 mb-4">Crime Type Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.crimeTypeData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
              >
                {analytics.crimeTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* City Distribution */}
        <motion.div 
          className="bg-slate-800 p-6 rounded-lg border border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-semibold text-cyan-400 mb-4">Incidents by City</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.cityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="value" fill="#06B6D4" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Monthly Trend */}
      <motion.div 
        className="bg-slate-800 p-6 rounded-lg border border-gray-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="text-lg font-semibold text-cyan-400 mb-4">Monthly Trend</h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={analytics.trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="month" stroke="#9CA3AF" />
            <YAxis yAxisId="left" stroke="#9CA3AF" />
            <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: '1px solid #374151',
                borderRadius: '8px'
              }}
            />
            <Area 
              yAxisId="left"
              type="monotone" 
              dataKey="incidents" 
              stackId="1"
              stroke="#06B6D4" 
              fill="#06B6D4" 
              fillOpacity={0.3}
              name="Incidents"
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="amount" 
              stroke="#EF4444" 
              strokeWidth={2}
              name="Amount (₹)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Recent Incidents Table */}
      <motion.div 
        className="bg-slate-800 rounded-lg border border-gray-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-cyan-400">Recent Incidents</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">City</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Crime Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {analytics.filteredData.slice(0, 10).map((incident, index) => (
                <tr key={index} className="hover:bg-slate-700/50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {new Date(incident.timestamp).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                    {incident.city}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span 
                      className="px-2 py-1 text-xs rounded-full"
                      style={{ 
                        backgroundColor: `${COLORS[incident.crime_type as keyof typeof COLORS]}20`,
                        color: COLORS[incident.crime_type as keyof typeof COLORS]
                      }}
                    >
                      {incident.crime_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">
                    ₹{incident.amount_stolen.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                    {incident.complainant_lat.toFixed(3)}, {incident.complainant_lon.toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default CybercrimeAnalytics;