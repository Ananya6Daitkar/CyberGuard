'use client';

import React, { useState } from 'react';
import { 
  Download, 
  FileText, 
  Table, 
  Loader2,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react';

interface ExportData {
  templateId: string;
  filters: {
    dateRange: { startDate: string; endDate: string };
    locations: string[];
    fraudTypes: string[];
    severityLevels: string[];
    amountRange: { min: number; max: number };
  };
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

interface ExportManagerProps {
  reportData: ExportData;
  reportElement: React.RefObject<HTMLDivElement>;
  onClose: () => void;
}

type ExportStatus = 'idle' | 'exporting' | 'success' | 'error';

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

export default function ExportManager({ reportData, reportElement, onClose }: ExportManagerProps) {
  const [pdfStatus, setPdfStatus] = useState<ExportStatus>('idle');
  const [csvStatus, setCsvStatus] = useState<ExportStatus>('idle');
  const [exportProgress, setExportProgress] = useState(0);

  const generatePDF = async () => {
    setPdfStatus('exporting');
    setExportProgress(0);

    try {
      // Dynamic import to avoid SSR issues
      const jsPDF = (await import('jspdf')).default;
      const html2canvas = (await import('html2canvas')).default;

      if (!reportElement.current) {
        throw new Error('Report element not found');
      }

      setExportProgress(20);

      // Configure html2canvas options for better quality
      const canvas = await html2canvas(reportElement.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: reportElement.current.scrollWidth,
        height: reportElement.current.scrollHeight
      });

      setExportProgress(60);

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      
      // Calculate scaling to fit page
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const scaledWidth = imgWidth * ratio;
      const scaledHeight = imgHeight * ratio;
      
      // Center the image
      const x = (pdfWidth - scaledWidth) / 2;
      const y = (pdfHeight - scaledHeight) / 2;

      setExportProgress(80);

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight);
      
      // Generate filename
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `fraud-report-${reportData.templateId}-${timestamp}.pdf`;
      
      setExportProgress(100);
      
      // Download PDF
      pdf.save(filename);
      
      setPdfStatus('success');
      setTimeout(() => setPdfStatus('idle'), 3000);
    } catch (error) {
      console.error('PDF export failed:', error);
      setPdfStatus('error');
      setTimeout(() => setPdfStatus('idle'), 3000);
    }
  };

  const generateCSV = async () => {
    setCsvStatus('exporting');
    setExportProgress(0);

    try {
      const csvData: string[] = [];
      
      // Add header
      csvData.push('Fraud Analysis Report - Raw Data Export');
      csvData.push(`Generated: ${new Date().toLocaleString()}`);
      csvData.push(`Template: ${reportData.templateId}`);
      csvData.push(`Date Range: ${formatDate(reportData.filters.dateRange.startDate)} - ${formatDate(reportData.filters.dateRange.endDate)}`);
      csvData.push('');

      setExportProgress(20);

      // Summary data
      csvData.push('SUMMARY STATISTICS');
      csvData.push('Metric,Value');
      csvData.push(`Total Incidents,${reportData.data.summary.totalIncidents}`);
      csvData.push(`Total Amount,${reportData.data.summary.totalAmount}`);
      csvData.push(`Average Amount,${reportData.data.summary.averageAmount.toFixed(2)}`);
      csvData.push(`Affected Users,${reportData.data.summary.affectedUsers}`);
      csvData.push(`Active Hotspots,${reportData.data.summary.activeHotspots}`);
      csvData.push(`Critical Alerts,${reportData.data.summary.criticalAlerts}`);
      csvData.push('');

      setExportProgress(40);

      // Trend data
      if (reportData.data.trends.length > 0) {
        csvData.push('TREND ANALYSIS');
        csvData.push('Period,Incidents,Amount,Resolved');
        reportData.data.trends.forEach(trend => {
          csvData.push(`${trend.period},${trend.incidents},${trend.amount},${trend.resolved}`);
        });
        csvData.push('');
      }

      setExportProgress(60);

      // Fraud type breakdown
      csvData.push('FRAUD TYPE BREAKDOWN');
      csvData.push('Type,Count,Amount,Percentage');
      reportData.data.fraudTypeBreakdown.forEach(item => {
        csvData.push(`${item.type},${item.count},${item.amount},${item.percentage}%`);
      });
      csvData.push('');

      // Severity breakdown
      csvData.push('SEVERITY BREAKDOWN');
      csvData.push('Severity,Count,Percentage');
      reportData.data.severityBreakdown.forEach(item => {
        csvData.push(`${item.severity},${item.count},${item.percentage}%`);
      });
      csvData.push('');

      setExportProgress(80);

      // Geographic data
      csvData.push('GEOGRAPHIC ANALYSIS');
      csvData.push('Location,Incidents,Amount,Risk Level');
      reportData.data.geographicData.forEach(item => {
        csvData.push(`${item.location},${item.incidents},${item.amount},${item.riskLevel}`);
      });
      csvData.push('');

      // Top incidents
      csvData.push('HIGH-VALUE INCIDENTS');
      csvData.push('ID,Type,Amount,Location,Date,Severity');
      reportData.data.topIncidents.forEach(incident => {
        csvData.push(`${incident.id},${incident.type},${incident.amount},"${incident.location}",${incident.date},${incident.severity}`);
      });

      setExportProgress(90);

      // Create and download CSV
      const csvContent = csvData.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `fraud-report-data-${reportData.templateId}-${timestamp}.csv`;
        link.setAttribute('download', filename);
        
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      setExportProgress(100);
      setCsvStatus('success');
      setTimeout(() => setCsvStatus('idle'), 3000);
    } catch (error) {
      console.error('CSV export failed:', error);
      setCsvStatus('error');
      setTimeout(() => setCsvStatus('idle'), 3000);
    }
  };

  const getStatusIcon = (status: ExportStatus) => {
    switch (status) {
      case 'exporting':
        return <Loader2 className="w-4 h-4 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: ExportStatus, type: string) => {
    switch (status) {
      case 'exporting':
        return `Exporting ${type}...`;
      case 'success':
        return `${type} exported successfully!`;
      case 'error':
        return `${type} export failed`;
      default:
        return `Export as ${type}`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-white">Export Report</h2>
            <p className="text-gray-400 text-sm mt-1">Choose your preferred export format</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Export Options */}
        <div className="p-6 space-y-4">
          {/* PDF Export */}
          <div className="card-cyber">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <FileText className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="font-medium text-white">PDF Export</h3>
                  <p className="text-sm text-gray-400">Complete report with charts and formatting</p>
                </div>
              </div>
              {getStatusIcon(pdfStatus)}
            </div>
            
            <button
              onClick={generatePDF}
              disabled={pdfStatus === 'exporting'}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{getStatusText(pdfStatus, 'PDF')}</span>
            </button>

            {pdfStatus === 'exporting' && (
              <div className="mt-3">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${exportProgress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-400 mt-1">{exportProgress}% complete</p>
              </div>
            )}

            {pdfStatus === 'success' && (
              <div className="mt-3 p-2 bg-green-500/10 border border-green-500/30 rounded-lg">
                <p className="text-green-400 text-sm">PDF downloaded successfully!</p>
              </div>
            )}

            {pdfStatus === 'error' && (
              <div className="mt-3 p-2 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-sm">Export failed. Please try again.</p>
              </div>
            )}
          </div>

          {/* CSV Export */}
          <div className="card-cyber">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <Table className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h3 className="font-medium text-white">CSV Export</h3>
                  <p className="text-sm text-gray-400">Raw data for analysis and processing</p>
                </div>
              </div>
              {getStatusIcon(csvStatus)}
            </div>
            
            <button
              onClick={generateCSV}
              disabled={csvStatus === 'exporting'}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{getStatusText(csvStatus, 'CSV')}</span>
            </button>

            {csvStatus === 'exporting' && (
              <div className="mt-3">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${exportProgress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-400 mt-1">{exportProgress}% complete</p>
              </div>
            )}

            {csvStatus === 'success' && (
              <div className="mt-3 p-2 bg-green-500/10 border border-green-500/30 rounded-lg">
                <p className="text-green-400 text-sm">CSV downloaded successfully!</p>
              </div>
            )}

            {csvStatus === 'error' && (
              <div className="mt-3 p-2 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-sm">Export failed. Please try again.</p>
              </div>
            )}
          </div>

          {/* Export Info */}
          <div className="p-3 bg-gray-800/30 rounded-lg border border-gray-700">
            <h4 className="text-sm font-medium text-gray-300 mb-2">Export Information</h4>
            <div className="space-y-1 text-xs text-gray-400">
              <p>• PDF: Complete visual report with charts and formatting</p>
              <p>• CSV: Raw data suitable for spreadsheet analysis</p>
              <p>• Files will be saved to your Downloads folder</p>
              <p>• Export includes all filtered data from your report</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}