'use client';

import React, { useState, useRef, useEffect } from 'react';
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
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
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
  Share,
  Database,
  Activity
} from 'lucide-react';
import { loadCsvData, processAnalytics, CybercrimeRecord } from '@/lib/csvDataProcessor';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface EnhancedReportData {
  generatedAt: Date;
  filters: {
    dateRange: string;
    city: string;
  };
  csvAnalytics: {
    totalIncidents: number;
    totalAmount: number;
    avgAmount: number;
    maxAmount: number;
    crimeTypeData: Array<{ name: string; value: number; color: string }>;
    cityData: Array<{ name: string; value: number }>;
    trendData: Array<{ month: string; incidents: number; amount: number }>;
    recentIncidents: CybercrimeRecord[];
  };
}

const COLORS = {
  'UPI Fraud': '#ef4444',
  'Phishing': '#f97316', 
  'Card Skimming': '#eab308',
  'Loan App Fraud': '#8b5cf6'
};

interface EnhancedReportGeneratorProps {
  filters: {
    dateRange: string;
    city: string;
  };
  onClose: () => void;
}

export default function EnhancedReportGenerator({ filters, onClose }: EnhancedReportGeneratorProps) {
  const [reportData, setReportData] = useState<EnhancedReportData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [csvData, setCsvData] = useState<CybercrimeRecord[]>([]);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    generateReport();
  }, []);

  const generateReport = async () => {
    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Step 1: Load CSV data
      setGenerationProgress(20);
      const data = await loadCsvData();
      setCsvData(data);

      // Step 2: Process analytics
      setGenerationProgress(50);
      const analytics = processAnalytics(data, filters.dateRange, filters.city);

      // Step 3: Generate report
      setGenerationProgress(80);
      const report: EnhancedReportData = {
        generatedAt: new Date(),
        filters,
        csvAnalytics: {
          ...analytics,
          recentIncidents: analytics.filteredData.slice(0, 10)
        }
      };

      setReportData(report);
      setGenerationProgress(100);
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const exportToPDF = async () => {
    if (!reportRef.current) return;

    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#1f2937'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`cybercrime-analysis-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Failed to export PDF:', error);
    }
  };

  const printReport = () => {
    window.print();
  };

  if (isGenerating) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-slate-800 p-8 rounded-lg border border-cyan-500/30 max-w-md w-full mx-4">
          <div className="text-center">
            <Activity className="w-12 h-12 text-cyan-400 mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-semibold text-white mb-2">Generating Report</h3>
            <p className="text-gray-400 mb-4">Processing cybercrime data and analytics...</p>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-cyan-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${generationProgress}%` }}
              />
            </div>
            <p className="text-sm text-gray-400 mt-2">{generationProgress}% Complete</p>
          </div>
        </div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-slate-800 p-8 rounded-lg border border-red-500/30 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Report Generation Failed</h3>
            <p className="text-gray-400 mb-4">Unable to generate the cybercrime analysis report.</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-lg border border-cyan-500/30 max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-cyan-400">Cybercrime Analysis Report</h2>
            <p className="text-gray-400">Generated on {reportData.generatedAt.toLocaleDateString()}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportToPDF}
              className="px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </button>
            <button
              onClick={printReport}
              className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-500/20 text-gray-400 rounded-lg hover:bg-gray-500/30 transition-colors"
            >
              Close
            </button>
          </div>
        </div>

        {/* Report Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <div ref={reportRef} className="p-6 space-y-8 bg-slate-900 text-white">
            {/* Executive Summary */}
            <section>
              <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Executive Summary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-800 p-4 rounded-lg border border-cyan-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Incidents</p>
                      <p className="text-2xl font-bold text-white">{reportData.csvAnalytics.totalIncidents.toLocaleString()}</p>
                    </div>
                    <AlertTriangle className="w-8 h-8 text-cyan-400" />
                  </div>
                </div>

                <div className="bg-slate-800 p-4 rounded-lg border border-red-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Financial Loss</p>
                      <p className="text-2xl font-bold text-white">₹{reportData.csvAnalytics.totalAmount.toLocaleString()}</p>
                    </div>
                    <DollarSign className="w-8 h-8 text-red-400" />
                  </div>
                </div>

                <div className="bg-slate-800 p-4 rounded-lg border border-yellow-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Average Loss</p>
                      <p className="text-2xl font-bold text-white">₹{Math.round(reportData.csvAnalytics.avgAmount).toLocaleString()}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-yellow-400" />
                  </div>
                </div>

                <div className="bg-slate-800 p-4 rounded-lg border border-purple-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Highest Single Loss</p>
                      <p className="text-2xl font-bold text-white">₹{reportData.csvAnalytics.maxAmount.toLocaleString()}</p>
                    </div>
                    <Shield className="w-8 h-8 text-purple-400" />
                  </div>
                </div>
              </div>
            </section>

            {/* Crime Type Analysis */}
            <section>
              <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                <PieChartIcon className="w-5 h-5" />
                Crime Type Distribution
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-800 p-6 rounded-lg border border-gray-700">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={reportData.csvAnalytics.crimeTypeData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                      >
                        {reportData.csvAnalytics.crimeTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-slate-800 p-6 rounded-lg border border-gray-700">
                  <h4 className="text-lg font-medium text-white mb-4">Crime Type Breakdown</h4>
                  <div className="space-y-3">
                    {reportData.csvAnalytics.crimeTypeData.map((crime, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: crime.color }}
                          />
                          <span className="text-gray-300">{crime.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-white font-medium">{crime.value} incidents</div>
                          <div className="text-gray-400 text-sm">
                            {((crime.value / reportData.csvAnalytics.totalIncidents) * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Geographic Analysis */}
            <section>
              <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Geographic Distribution
              </h3>
              <div className="bg-slate-800 p-6 rounded-lg border border-gray-700">
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={reportData.csvAnalytics.cityData}>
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
              </div>
            </section>

            {/* Trend Analysis */}
            <section>
              <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Temporal Trends
              </h3>
              <div className="bg-slate-800 p-6 rounded-lg border border-gray-700">
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={reportData.csvAnalytics.trendData}>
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
              </div>
            </section>

            {/* Recent Incidents */}
            <section>
              <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Recent High-Impact Incidents
              </h3>
              <div className="bg-slate-800 rounded-lg border border-gray-700 overflow-hidden">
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
                      {reportData.csvAnalytics.recentIncidents.map((incident, index) => (
                        <tr key={index}>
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
              </div>
            </section>

            {/* Recommendations */}
            <section>
              <h3 className="text-xl font-semibold text-cyan-400 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Recommendations & Action Items
              </h3>
              <div className="bg-slate-800 p-6 rounded-lg border border-gray-700">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2 flex-shrink-0" />
                    <div>
                      <h4 className="text-white font-medium">Enhanced Monitoring</h4>
                      <p className="text-gray-400 text-sm">Increase surveillance in high-incident areas identified in the geographic analysis.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2 flex-shrink-0" />
                    <div>
                      <h4 className="text-white font-medium">Public Awareness Campaigns</h4>
                      <p className="text-gray-400 text-sm">Focus education efforts on the most prevalent crime types: {reportData.csvAnalytics.crimeTypeData[0]?.name}.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2 flex-shrink-0" />
                    <div>
                      <h4 className="text-white font-medium">Resource Allocation</h4>
                      <p className="text-gray-400 text-sm">Deploy additional resources during peak incident periods identified in trend analysis.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2 flex-shrink-0" />
                    <div>
                      <h4 className="text-white font-medium">Technology Enhancement</h4>
                      <p className="text-gray-400 text-sm">Implement advanced fraud detection systems to reduce average response time and financial losses.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Footer */}
            <section className="text-center py-6 border-t border-gray-700">
              <p className="text-gray-400 text-sm">
                This report was generated automatically from cybercrime complaint data.
                <br />
                Generated on {reportData.generatedAt.toLocaleString()} | CyberGuard Fraud Detection System
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}