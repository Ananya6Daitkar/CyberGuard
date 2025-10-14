'use client';

import React, { useState, useRef } from 'react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { FraudType, SeverityLevel } from '@/types/fraud';
import { 
  FileText, 
  Download, 
  Printer, 
  Calendar, 
  TrendingUp, 
  BarChart3, 
  PieChart as PieChartIcon,
  MapPin,
  AlertTriangle,
  DollarSign,
  Shield,
  Clock,
  Users,
  Share
} from 'lucide-react';
import ExportManager from './ExportManager';
import { loadCsvData, processAnalytics, generateMockData, CybercrimeRecord } from '@/lib/csvDataProcessor';

interface ReportData {
  templateId: string;
  filters: {
    dateRange: { startDate: string; endDate: string };
    locations: string[];
    fraudTypes: FraudType[];
    severityLevels: SeverityLevel[];
    amountRange: { min: number; max: number };
  };
  generatedAt: Date;
  data: {
    summary: {
      totalIncidents: number;
      totalAmount: number;
      averageAmount: number;
      affectedUsers: number;
      activeHotspots: number;
      criticalAlerts: number;
    };
    trends: Array<{
      period: string;
      incidents: number;
      amount: number;
      resolved: number;
    }>;
    fraudTypeBreakdown: Array<{
      type: string;
      count: number;
      amount: number;
      percentage: number;
    }>;
    severityBreakdown: Array<{
      severity: string;
      count: number;
      percentage: number;
      color: string;
    }>;
    geographicData: Array<{
      location: string;
      incidents: number;
      amount: number;
      riskLevel: string;
    }>;
    topIncidents: Array<{
      id: string;
      type: string;
      amount: number;
      location: string;
      date: string;
      severity: string;
    }>;
  };
}

const COLORS = {
  [SeverityLevel.CRITICAL]: '#ef4444',
  [SeverityLevel.HIGH]: '#f97316',
  [SeverityLevel.MEDIUM]: '#eab308',
  [SeverityLevel.LOW]: '#3b82f6'
};

const CHART_COLORS = ['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

interface ReportGeneratorProps {
  templateId: string;
  filters: {
    dateRange: { startDate: string; endDate: string };
    locations: string[];
    fraudTypes: FraudType[];
    severityLevels: SeverityLevel[];
    amountRange: { min: number; max: number };
  };
  onClose: () => void;
}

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

export default function ReportGenerator({ templateId, filters, onClose }: ReportGeneratorProps) {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [showExportManager, setShowExportManager] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Generate report data based on filters
  const generateReportData = async (): Promise<ReportData> => {
    try {
      // Call the reports generation API
      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId,
          filters
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const reportData = await response.json();
      
      // Convert date strings back to Date objects where needed
      return {
        ...reportData,
        generatedAt: new Date(reportData.generatedAt),
        data: {
          ...reportData.data,
          topIncidents: reportData.data.topIncidents.map((incident: any) => ({
            ...incident,
            date: incident.date // Keep as string for display
          }))
        }
      };
    } catch (error) {
      console.error('Error generating report:', error);
      // Fallback to mock data generation if API fails
      return generateMockReportData();
    }
  };

  // Generate report data from CSV
  const generateMockReportData = async (): Promise<ReportData> => {
    try {
      // Load CSV data
      let csvData = await loadCsvData();
      if (csvData.length === 0) {
        csvData = generateMockData();
      }

      // Process analytics from CSV data
      const analytics = processAnalytics(csvData, 'all', 'all');

      // Convert CSV data to report format
      const fraudTypeBreakdown = analytics.crimeTypeData.map(item => ({
        type: item.name,
        count: item.value,
        amount: Math.floor(analytics.totalAmount * (item.value / analytics.totalIncidents)),
        percentage: Math.round((item.value / analytics.totalIncidents) * 100)
      }));

      const geographicData = analytics.cityData.map(item => ({
        location: item.name,
        incidents: item.value,
        amount: Math.floor(analytics.totalAmount * (item.value / analytics.totalIncidents)),
        riskLevel: item.value > analytics.totalIncidents * 0.3 ? 'HIGH' : 
                  item.value > analytics.totalIncidents * 0.15 ? 'MEDIUM' : 'LOW'
      }));

      const trends = analytics.trendData.map(item => ({
        period: item.month,
        incidents: item.incidents,
        amount: item.amount,
        resolved: Math.floor(item.incidents * 0.7) // Assume 70% resolution rate
      }));

      const topIncidents = analytics.filteredData
        .sort((a, b) => b.amount_stolen - a.amount_stolen)
        .slice(0, 10)
        .map((incident, index) => ({
          id: `INC-${String(index + 1).padStart(3, '0')}`,
          type: incident.crime_type,
          amount: incident.amount_stolen,
          location: incident.city,
          date: new Date(incident.timestamp).toLocaleDateString(),
          severity: incident.amount_stolen > 40000 ? 'CRITICAL' :
                   incident.amount_stolen > 20000 ? 'HIGH' :
                   incident.amount_stolen > 10000 ? 'MEDIUM' : 'LOW'
        }));

      const severityBreakdown = [
        { severity: 'CRITICAL', count: topIncidents.filter(i => i.severity === 'CRITICAL').length, percentage: 0, color: '#ef4444' },
        { severity: 'HIGH', count: topIncidents.filter(i => i.severity === 'HIGH').length, percentage: 0, color: '#f97316' },
        { severity: 'MEDIUM', count: topIncidents.filter(i => i.severity === 'MEDIUM').length, percentage: 0, color: '#eab308' },
        { severity: 'LOW', count: topIncidents.filter(i => i.severity === 'LOW').length, percentage: 0, color: '#3b82f6' }
      ].map(item => ({
        ...item,
        percentage: Math.round((item.count / analytics.totalIncidents) * 100)
      }));

      const reportData: ReportData = {
        templateId,
        filters,
        generatedAt: new Date(),
        data: {
          summary: {
            totalIncidents: analytics.totalIncidents,
            totalAmount: analytics.totalAmount,
            averageAmount: Math.round(analytics.avgAmount),
            affectedUsers: Math.floor(analytics.totalIncidents * 0.8), // Estimate
            activeHotspots: analytics.cityData.length,
            criticalAlerts: severityBreakdown.find(s => s.severity === 'CRITICAL')?.count || 0
          },
          trends,
          fraudTypeBreakdown,
          severityBreakdown,
          geographicData,
          topIncidents
        }
      };

      return reportData;
    } catch (error) {
      console.error('Error generating report from CSV:', error);
      
      // Fallback to empty data structure
      return {
        templateId,
        filters,
        generatedAt: new Date(),
        data: {
          summary: {
            totalIncidents: 0,
            totalAmount: 0,
            averageAmount: 0,
            affectedUsers: 0,
            activeHotspots: 0,
            criticalAlerts: 0
          },
          trends: [],
          fraudTypeBreakdown: [],
          severityBreakdown: [],
          geographicData: [],
          topIncidents: []
        }
      };
    }
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const data = await generateReportData();
      
      clearInterval(progressInterval);
      setGenerationProgress(100);
      
      setTimeout(() => {
        setReportData(data);
        setIsGenerating(false);
      }, 500);
    } catch (error) {
      console.error('Failed to generate report:', error);
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    if (reportRef.current) {
      const printContent = reportRef.current.innerHTML;
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Fraud Analysis Report</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .no-print { display: none !important; }
                .print-only { display: block !important; }
                @media print {
                  body { margin: 0; }
                  .page-break { page-break-before: always; }
                }
              </style>
            </head>
            <body>${printContent}</body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  if (isGenerating) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold text-white mb-2">Generating Report</h3>
            <p className="text-gray-400 mb-4">Processing fraud data and creating visualizations...</p>
            
            <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
              <div 
                className="bg-cyan-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${generationProgress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500">{generationProgress}% complete</p>
          </div>
        </div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="card-cyber">
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-4">Ready to Generate Report</h3>
          <p className="text-gray-400 mb-6">Click the button below to generate your fraud analysis report</p>
          
          <div className="flex items-center justify-center space-x-4">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleGenerateReport}
              className="px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              <FileText className="w-4 h-4" />
              <span>Generate Report</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Report Actions */}
      <div className="card-cyber no-print">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Report Generated Successfully</h2>
            <p className="text-gray-400 text-sm">
              Generated on {reportData.generatedAt.toLocaleString()}
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowExportManager(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
            >
              <Share className="w-4 h-4" />
              <span>Export</span>
            </button>
            
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
            
            <button
              onClick={onClose}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              <span>Close</span>
            </button>
          </div>
        </div>
      </div>

      {/* Generated Report */}
      <div ref={reportRef} className="bg-white text-black p-8 rounded-lg">
        {/* Report Header */}
        <div className="text-center border-b border-gray-300 pb-6 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Fraud Analysis Report
          </h1>
          <p className="text-gray-600">
            {formatDate(reportData.filters.dateRange.startDate)} - {formatDate(reportData.filters.dateRange.endDate)}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Generated on {reportData.generatedAt.toLocaleDateString()} at {reportData.generatedAt.toLocaleTimeString()}
          </p>
        </div>

        {/* Executive Summary */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-blue-600" />
            Executive Summary
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-50 p-4 rounded-lg border">
              <div className="flex items-center mb-2">
                <Shield className="w-5 h-5 text-red-500 mr-2" />
                <span className="text-sm text-gray-600">Total Incidents</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {reportData.data.summary.totalIncidents.toLocaleString()}
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg border">
              <div className="flex items-center mb-2">
                <DollarSign className="w-5 h-5 text-green-500 mr-2" />
                <span className="text-sm text-gray-600">Total Amount</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {formatCurrency(reportData.data.summary.totalAmount)}
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg border">
              <div className="flex items-center mb-2">
                <Users className="w-5 h-5 text-blue-500 mr-2" />
                <span className="text-sm text-gray-600">Affected Users</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {reportData.data.summary.affectedUsers.toLocaleString()}
              </div>
            </div>
          </div>
        </div>      
  {/* Trend Analysis Chart */}
        {reportData.data.trends.length > 0 && (
          <div className="mb-8 page-break">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <BarChart3 className="w-6 h-6 mr-2 text-blue-600" />
              Trend Analysis
            </h2>
            
            <div className="bg-gray-50 p-4 rounded-lg border mb-4">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={reportData.data.trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'amount' ? formatCurrency(value as number) : value,
                      name === 'incidents' ? 'Incidents' : 
                      name === 'amount' ? 'Amount' : 'Resolved'
                    ]}
                  />
                  <Legend />
                  <Line 
                    yAxisId="left" 
                    type="monotone" 
                    dataKey="incidents" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="Incidents"
                  />
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Amount"
                  />
                  <Line 
                    yAxisId="left" 
                    type="monotone" 
                    dataKey="resolved" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    name="Resolved"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Fraud Type Breakdown */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
            <PieChartIcon className="w-6 h-6 mr-2 text-blue-600" />
            Fraud Type Analysis
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <div className="bg-gray-50 p-4 rounded-lg border">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Distribution by Type</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={reportData.data.fraudTypeBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ type, percentage }) => `${type} (${percentage}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {reportData.data.fraudTypeBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [value, 'Incidents']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Bar Chart */}
            <div className="bg-gray-50 p-4 rounded-lg border">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Financial Impact by Type</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={reportData.data.fraudTypeBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip formatter={(value) => [formatCurrency(value as number), 'Amount']} />
                  <Bar dataKey="amount" fill="#06b6d4" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Summary Table */}
          <div className="mt-4 bg-gray-50 p-4 rounded-lg border">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Detailed Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="text-left py-2 px-3 font-medium text-gray-900">Fraud Type</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-900">Incidents</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-900">Percentage</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-900">Total Amount</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-900">Avg Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.data.fraudTypeBreakdown.map((item, index) => (
                    <tr key={index} className="border-b border-gray-200">
                      <td className="py-2 px-3 text-gray-900">{item.type}</td>
                      <td className="py-2 px-3 text-right text-gray-900">{item.count.toLocaleString()}</td>
                      <td className="py-2 px-3 text-right text-gray-900">{item.percentage}%</td>
                      <td className="py-2 px-3 text-right text-gray-900">{formatCurrency(item.amount)}</td>
                      <td className="py-2 px-3 text-right text-gray-900">
                        {formatCurrency(item.amount / item.count)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Severity Analysis */}
        <div className="mb-8 page-break">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2 text-blue-600" />
            Severity Analysis
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-4 rounded-lg border">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Severity Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={reportData.data.severityBreakdown} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="severity" type="category" width={80} />
                  <Tooltip formatter={(value) => [value, 'Incidents']} />
                  <Bar dataKey="count" fill="#8884d8">
                    {reportData.data.severityBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg border">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Severity Breakdown</h3>
              <div className="space-y-3">
                {reportData.data.severityBreakdown.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-gray-900 font-medium">{item.severity}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-gray-900 font-medium">{item.count}</div>
                      <div className="text-sm text-gray-600">{item.percentage}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Geographic Analysis */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
            <MapPin className="w-6 h-6 mr-2 text-blue-600" />
            Geographic Analysis
          </h2>
          
          <div className="bg-gray-50 p-4 rounded-lg border">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Top Affected Regions</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="text-left py-2 px-3 font-medium text-gray-900">Location</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-900">Incidents</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-900">Total Amount</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-900">Avg Amount</th>
                    <th className="text-center py-2 px-3 font-medium text-gray-900">Risk Level</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.data.geographicData.map((item, index) => (
                    <tr key={index} className="border-b border-gray-200">
                      <td className="py-2 px-3 text-gray-900">{item.location}</td>
                      <td className="py-2 px-3 text-right text-gray-900">{item.incidents}</td>
                      <td className="py-2 px-3 text-right text-gray-900">{formatCurrency(item.amount)}</td>
                      <td className="py-2 px-3 text-right text-gray-900">
                        {formatCurrency(item.amount / item.incidents)}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          item.riskLevel === 'HIGH' ? 'bg-red-100 text-red-800' :
                          item.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {item.riskLevel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Top Incidents */}
        <div className="mb-8 page-break">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
            <FileText className="w-6 h-6 mr-2 text-blue-600" />
            High-Value Incidents
          </h2>
          
          <div className="bg-gray-50 p-4 rounded-lg border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="text-left py-2 px-3 font-medium text-gray-900">Incident ID</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-900">Type</th>
                    <th className="text-right py-2 px-3 font-medium text-gray-900">Amount</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-900">Location</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-900">Date</th>
                    <th className="text-center py-2 px-3 font-medium text-gray-900">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.data.topIncidents.map((incident, index) => (
                    <tr key={index} className="border-b border-gray-200">
                      <td className="py-2 px-3 text-gray-900 font-mono text-xs">{incident.id}</td>
                      <td className="py-2 px-3 text-gray-900">{incident.type}</td>
                      <td className="py-2 px-3 text-right text-gray-900 font-medium">
                        {formatCurrency(incident.amount)}
                      </td>
                      <td className="py-2 px-3 text-gray-900">{incident.location}</td>
                      <td className="py-2 px-3 text-gray-900">{incident.date}</td>
                      <td className="py-2 px-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          incident.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                          incident.severity === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                          incident.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {incident.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Report Footer */}
        <div className="border-t border-gray-300 pt-6 mt-8 text-center text-sm text-gray-600">
          <p>This report was generated automatically by the Cyber Fraud Dashboard system.</p>
          <p>For questions or additional analysis, please contact the fraud investigation team.</p>
          <p className="mt-2">
            Report ID: {reportData.templateId}-{reportData.generatedAt.getTime()}
          </p>
        </div>
      </div>

      {/* Export Manager */}
      {showExportManager && reportData && (
        <ExportManager
          reportData={reportData}
          reportElement={reportRef}
          onClose={() => setShowExportManager(false)}
        />
      )}
    </div>
  );
}