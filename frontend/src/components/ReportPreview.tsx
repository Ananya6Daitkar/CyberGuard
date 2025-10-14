'use client';

import React from 'react';
import { FraudType, SeverityLevel } from '@/types/fraud';
import { 
  FileText, 
  Calendar, 
  MapPin, 
  TrendingUp, 
  AlertTriangle,
  BarChart3,
  PieChart,
  Users,
  DollarSign,
  Shield
} from 'lucide-react';

interface ReportPreviewProps {
  templateId: string;
  filters: {
    dateRange: { startDate: string; endDate: string };
    locations: string[];
    fraudTypes: FraudType[];
    severityLevels: SeverityLevel[];
    amountRange: { min: number; max: number };
  };
}

// Mock data for preview
const MOCK_METRICS = {
  totalIncidents: 1247,
  totalAmount: 45678900,
  activeHotspots: 23,
  averageAmount: 36650,
  criticalAlerts: 12,
  resolvedCases: 1089
};

const MOCK_TRENDS = [
  { month: 'Jan', incidents: 98, amount: 3200000 },
  { month: 'Feb', incidents: 112, amount: 3800000 },
  { month: 'Mar', incidents: 89, amount: 2900000 },
  { month: 'Apr', incidents: 134, amount: 4200000 },
  { month: 'May', incidents: 156, amount: 5100000 },
  { month: 'Jun', incidents: 143, amount: 4600000 }
];

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export default function ReportPreview({ templateId, filters }: ReportPreviewProps) {
  const getTemplateContent = () => {
    switch (templateId) {
      case 'executive-summary':
        return (
          <div className="space-y-6">
            {/* Executive Summary Header */}
            <div className="text-center border-b border-gray-700 pb-4">
              <h1 className="text-2xl font-bold text-white mb-2">Executive Summary</h1>
              <p className="text-gray-400">
                Fraud Analysis Report: {formatDate(filters.dateRange.startDate)} - {formatDate(filters.dateRange.endDate)}
              </p>
            </div>

            {/* Key Metrics */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                <span>Key Metrics</span>
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                  <div className="flex items-center space-x-2 mb-2">
                    <Shield className="w-4 h-4 text-red-400" />
                    <span className="text-sm text-gray-400">Total Incidents</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{MOCK_METRICS.totalIncidents.toLocaleString()}</div>
                </div>
                <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                  <div className="flex items-center space-x-2 mb-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-gray-400">Total Amount</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{formatCurrency(MOCK_METRICS.totalAmount)}</div>
                </div>
                <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-orange-400" />
                    <span className="text-sm text-gray-400">Active Hotspots</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{MOCK_METRICS.activeHotspots}</div>
                </div>
              </div>
            </div>

            {/* Risk Assessment */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Risk Assessment</h2>
              <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-300">Overall Risk Level</span>
                  <span className="px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-sm font-medium">HIGH</span>
                </div>
                <div className="space-y-2 text-sm text-gray-400">
                  <p>• {MOCK_METRICS.criticalAlerts} critical alerts require immediate attention</p>
                  <p>• Fraud incidents increased by 12% compared to previous period</p>
                  <p>• UPI fraud shows highest growth rate at 23%</p>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Recommendations</h2>
              <div className="space-y-3">
                <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                  <p className="text-cyan-300 text-sm">
                    <strong>Immediate:</strong> Deploy additional monitoring resources to high-risk regions
                  </p>
                </div>
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <p className="text-yellow-300 text-sm">
                    <strong>Short-term:</strong> Enhance UPI transaction monitoring algorithms
                  </p>
                </div>
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-green-300 text-sm">
                    <strong>Long-term:</strong> Implement predictive analytics for fraud prevention
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'detailed-analysis':
        return (
          <div className="space-y-6">
            <div className="text-center border-b border-gray-700 pb-4">
              <h1 className="text-2xl font-bold text-white mb-2">Detailed Fraud Analysis</h1>
              <p className="text-gray-400">Comprehensive analysis and insights</p>
            </div>

            {/* Incident Breakdown */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                <span>Incident Breakdown</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                  <h3 className="font-medium text-white mb-3">By Fraud Type</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">UPI</span>
                      <span className="text-white">456 (37%)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">ATM</span>
                      <span className="text-white">312 (25%)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">CARD</span>
                      <span className="text-white">289 (23%)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">NET_BANKING</span>
                      <span className="text-white">190 (15%)</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                  <h3 className="font-medium text-white mb-3">By Severity</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-red-400">Critical</span>
                      <span className="text-white">89 (7%)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-orange-400">High</span>
                      <span className="text-white">234 (19%)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-yellow-400">Medium</span>
                      <span className="text-white">567 (45%)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-400">Low</span>
                      <span className="text-white">357 (29%)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Trend Analysis */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Monthly Trends</h2>
              <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                <div className="space-y-3">
                  {MOCK_TRENDS.map((trend, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-gray-300">{trend.month}</span>
                      <div className="flex space-x-4">
                        <span className="text-white">{trend.incidents} incidents</span>
                        <span className="text-cyan-400">{formatCurrency(trend.amount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'geographic-report':
        return (
          <div className="space-y-6">
            <div className="text-center border-b border-gray-700 pb-4">
              <h1 className="text-2xl font-bold text-white mb-2">Geographic Analysis Report</h1>
              <p className="text-gray-400">Regional fraud distribution and hotspot analysis</p>
            </div>

            {/* Regional Overview */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-cyan-400" />
                <span>Regional Overview</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                  <h3 className="font-medium text-white mb-3">Top Affected States</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-300">Maharashtra</span>
                      <span className="text-red-400">234 incidents</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Karnataka</span>
                      <span className="text-orange-400">189 incidents</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Tamil Nadu</span>
                      <span className="text-yellow-400">156 incidents</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                  <h3 className="font-medium text-white mb-3">Hotspot Analysis</h3>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-300">• 23 active hotspots identified</p>
                    <p className="text-gray-300">• 67% concentrated in urban areas</p>
                    <p className="text-gray-300">• Average hotspot radius: 2.3 km</p>
                    <p className="text-gray-300">• Peak activity: 2-4 PM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'trend-analysis':
        return (
          <div className="space-y-6">
            <div className="text-center border-b border-gray-700 pb-4">
              <h1 className="text-2xl font-bold text-white mb-2">Trend Analysis Report</h1>
              <p className="text-gray-400">Historical patterns and predictive insights</p>
            </div>

            {/* Historical Trends */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <PieChart className="w-5 h-5 text-cyan-400" />
                <span>Historical Trends</span>
              </h2>
              <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">6-month growth rate</span>
                    <span className="text-red-400">+12.3%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Peak fraud hours</span>
                    <span className="text-white">2:00 PM - 4:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Most vulnerable day</span>
                    <span className="text-white">Friday</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Predictive Insights */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Predictive Insights</h2>
              <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
                <div className="space-y-3 text-sm">
                  <p className="text-gray-300">
                    <strong className="text-white">Next 30 days forecast:</strong> Expected 15% increase in UPI fraud incidents
                  </p>
                  <p className="text-gray-300">
                    <strong className="text-white">Seasonal pattern:</strong> Higher activity during festival seasons
                  </p>
                  <p className="text-gray-300">
                    <strong className="text-white">Risk factors:</strong> New payment app launches correlate with fraud spikes
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">Select a template to see preview</p>
          </div>
        );
    }
  };

  return (
    <div className="card-cyber">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
          <FileText className="w-5 h-5 text-cyan-400" />
          <span>Report Preview</span>
        </h2>
        <div className="text-xs text-gray-500">
          Preview • Generated content may vary
        </div>
      </div>

      <div className="bg-white/5 rounded-lg p-6 min-h-96">
        {getTemplateContent()}
      </div>

      {/* Applied Filters Summary */}
      <div className="mt-4 p-3 bg-gray-800/30 rounded-lg border border-gray-700">
        <h3 className="text-sm font-medium text-gray-300 mb-2">Applied Filters:</h3>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded">
            {formatDate(filters.dateRange.startDate)} - {formatDate(filters.dateRange.endDate)}
          </span>
          {filters.locations.length > 0 && (
            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded">
              {filters.locations.length} location{filters.locations.length !== 1 ? 's' : ''}
            </span>
          )}
          {filters.fraudTypes.length > 0 && (
            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded">
              {filters.fraudTypes.join(', ')}
            </span>
          )}
          {filters.severityLevels.length > 0 && (
            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded">
              {filters.severityLevels.join(', ')}
            </span>
          )}
          {(filters.amountRange.min > 0 || filters.amountRange.max < 1000000) && (
            <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded">
              ₹{filters.amountRange.min.toLocaleString()} - ₹{filters.amountRange.max.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}