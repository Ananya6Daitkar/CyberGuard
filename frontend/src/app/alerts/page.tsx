'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/DashboardLayout';
import PythonAlertsList from '@/components/PythonAlertsList';
import { AlertTriangle, Search, Filter, Eye, CheckCircle, XCircle, Brain, Database } from 'lucide-react';

interface Alert {
  id: string;
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';
  timestamp: string;
  location: string;
  amount?: number;
}

const mockAlerts: Alert[] = [
  {
    id: '1',
    title: 'High-value transaction detected',
    description: 'Suspicious transaction of ₹5,00,000 detected from Mumbai',
    severity: 'HIGH',
    status: 'ACTIVE',
    timestamp: '2024-01-15T10:30:00Z',
    location: 'Mumbai, Maharashtra',
    amount: 500000
  },
  {
    id: '2',
    title: 'Multiple failed login attempts',
    description: 'Over 50 failed login attempts detected from same IP',
    severity: 'MEDIUM',
    status: 'ACKNOWLEDGED',
    timestamp: '2024-01-15T09:15:00Z',
    location: 'Delhi, NCR'
  },
  {
    id: '3',
    title: 'Unusual spending pattern',
    description: 'Account showing 300% increase in spending activity',
    severity: 'CRITICAL',
    status: 'ACTIVE',
    timestamp: '2024-01-15T08:45:00Z',
    location: 'Bangalore, Karnataka',
    amount: 750000
  },
  {
    id: '4',
    title: 'Suspicious merchant activity',
    description: 'Merchant processing unusually high number of transactions',
    severity: 'MEDIUM',
    status: 'RESOLVED',
    timestamp: '2024-01-14T16:20:00Z',
    location: 'Chennai, Tamil Nadu'
  },
  {
    id: '5',
    title: 'Geographic anomaly detected',
    description: 'Card used in two different cities within 30 minutes',
    severity: 'HIGH',
    status: 'ACTIVE',
    timestamp: '2024-01-14T14:10:00Z',
    location: 'Pune, Maharashtra'
  }
];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'traditional' | 'intelligent'>('intelligent');

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'HIGH': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'MEDIUM': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'LOW': return 'text-green-400 bg-green-500/20 border-green-500/30';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'ACKNOWLEDGED': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'RESOLVED': return 'text-green-400 bg-green-500/20 border-green-500/30';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = severityFilter === 'ALL' || alert.severity === severityFilter;
    const matchesStatus = statusFilter === 'ALL' || alert.status === statusFilter;
    
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const handleStatusChange = (alertId: string, newStatus: Alert['status']) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, status: newStatus } : alert
    ));
  };

  return (
    <DashboardLayout currentPage="alerts">
      <motion.div 
        className="space-y-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <motion.div 
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-cyan-400">Fraud Alerts</h1>
            <p className="text-gray-400 mt-1">Monitor and manage fraud detection alerts</p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">
              {activeTab === 'traditional' ? `Total: ${filteredAlerts.length}` : 'ML-Powered Alerts'}
            </span>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div 
          className="flex space-x-1 bg-gray-800/50 p-1 rounded-lg border border-gray-700/50"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <button
            onClick={() => setActiveTab('intelligent')}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'intelligent'
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>Intelligent Alerts</span>
          </button>
          <button
            onClick={() => setActiveTab('traditional')}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === 'traditional'
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Traditional Alerts</span>
          </button>
        </motion.div>

        {/* Content based on active tab */}
        {activeTab === 'intelligent' ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <PythonAlertsList 
              refreshInterval={30000}
              maxAlerts={50}
              language="en"
              className="w-full"
            />
          </motion.div>
        ) : (
          <>
            {/* Traditional Alerts Filters */}
            <motion.div 
              className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search alerts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>

                {/* Severity Filter */}
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="px-4 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="ALL">All Severities</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="ACKNOWLEDGED">Acknowledged</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
            </motion.div>

            {/* Traditional Alerts List */}
            <motion.div 
              className="space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              {filteredAlerts.map((alert, index) => (
                <motion.div
                  key={alert.id}
                  className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 hover:border-cyan-500/30 transition-colors"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-cyan-400 mt-1 flex-shrink-0" />
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-white mb-1">{alert.title}</h3>
                          <p className="text-gray-300 mb-2">{alert.description}</p>
                          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-400">
                            <span>{alert.location}</span>
                            <span>•</span>
                            <span>{new Date(alert.timestamp).toLocaleString()}</span>
                            {alert.amount && (
                              <>
                                <span>•</span>
                                <span className="text-cyan-400">₹{alert.amount.toLocaleString()}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2">
                      <div className="flex gap-2">
                        <span className={`px-2 py-1 text-xs rounded-full border ${getSeverityColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full border ${getStatusColor(alert.status)}`}>
                          {alert.status}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        {alert.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleStatusChange(alert.id, 'ACKNOWLEDGED')}
                            className="px-3 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30 transition-colors"
                          >
                            Acknowledge
                          </button>
                        )}
                        {alert.status !== 'RESOLVED' && (
                          <button
                            onClick={() => handleStatusChange(alert.id, 'RESOLVED')}
                            className="px-3 py-1 text-xs bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {filteredAlerts.length === 0 && (
              <motion.div 
                className="text-center py-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.4 }}
              >
                <AlertTriangle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No alerts found matching your criteria</p>
              </motion.div>
            )}
          </>
        )}


      </motion.div>
    </DashboardLayout>
  );
}