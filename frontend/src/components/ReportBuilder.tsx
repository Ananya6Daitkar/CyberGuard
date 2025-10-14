'use client';

import React, { useState } from 'react';
import { FraudType, SeverityLevel } from '@/types/fraud';
import ReportPreview from './ReportPreview';
import ReportGenerator from './ReportGenerator';
import EnhancedReportGenerator from './EnhancedReportGenerator';
import { 
  Calendar, 
  MapPin, 
  Filter, 
  FileText, 
  BarChart3, 
  PieChart, 
  TrendingUp,
  Download,
  Eye,
  Settings,
  Clock,
  AlertTriangle
} from 'lucide-react';

interface ReportFilters {
  dateRange: {
    startDate: string;
    endDate: string;
  };
  locations: string[];
  fraudTypes: FraudType[];
  severityLevels: SeverityLevel[];
  amountRange: {
    min: number;
    max: number;
  };
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  sections: string[];
  estimatedTime: string;
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'executive-summary',
    name: 'Executive Summary',
    description: 'High-level overview with key metrics and trends for leadership',
    icon: <TrendingUp className="w-5 h-5" />,
    sections: ['Key Metrics', 'Trend Analysis', 'Risk Assessment', 'Recommendations'],
    estimatedTime: '2-3 minutes'
  },
  {
    id: 'detailed-analysis',
    name: 'Detailed Analysis',
    description: 'Comprehensive fraud analysis with charts and incident breakdowns',
    icon: <BarChart3 className="w-5 h-5" />,
    sections: ['Incident Details', 'Geographic Analysis', 'Trend Charts', 'Pattern Analysis', 'Hotspot Analysis'],
    estimatedTime: '5-7 minutes'
  },
  {
    id: 'geographic-report',
    name: 'Geographic Report',
    description: 'Location-based fraud analysis with regional insights',
    icon: <MapPin className="w-5 h-5" />,
    sections: ['Regional Overview', 'Hotspot Analysis', 'State-wise Breakdown', 'City Analysis'],
    estimatedTime: '3-4 minutes'
  },
  {
    id: 'trend-analysis',
    name: 'Trend Analysis',
    description: 'Time-series analysis of fraud patterns and predictions',
    icon: <PieChart className="w-5 h-5" />,
    sections: ['Historical Trends', 'Seasonal Patterns', 'Fraud Type Evolution', 'Predictive Insights'],
    estimatedTime: '4-5 minutes'
  },
  {
    id: 'csv-analytics',
    name: 'CSV Data Analytics',
    description: 'Comprehensive analysis of cybercrime complaint data with interactive charts',
    icon: <FileText className="w-5 h-5" />,
    sections: ['Executive Summary', 'Crime Type Distribution', 'Geographic Analysis', 'Temporal Trends', 'Recent Incidents', 'Recommendations'],
    estimatedTime: '3-4 minutes'
  }
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh'
];

export default function ReportBuilder() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [filters, setFilters] = useState<ReportFilters>({
    dateRange: {
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
      endDate: new Date().toISOString().split('T')[0] // today
    },
    locations: [],
    fraudTypes: [],
    severityLevels: [],
    amountRange: {
      min: 0,
      max: 1000000
    }
  });
  const [showPreview, setShowPreview] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);

  const handleFilterChange = (key: keyof ReportFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleArrayFilterToggle = (key: keyof ReportFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: (prev[key] as string[]).includes(value)
        ? (prev[key] as string[]).filter(item => item !== value)
        : [...(prev[key] as string[]), value]
    }));
  };

  const validateFilters = (): string[] => {
    const errors: string[] = [];
    
    if (!filters.dateRange.startDate || !filters.dateRange.endDate) {
      errors.push('Date range is required');
    }
    
    if (new Date(filters.dateRange.startDate) > new Date(filters.dateRange.endDate)) {
      errors.push('Start date must be before end date');
    }
    
    if (!selectedTemplate) {
      errors.push('Please select a report template');
    }
    
    return errors;
  };

  const handleGenerateReport = async () => {
    const errors = validateFilters();
    if (errors.length > 0) {
      alert('Please fix the following errors:\n' + errors.join('\n'));
      return;
    }

    setShowGenerator(true);
  };

  const selectedTemplateData = REPORT_TEMPLATES.find(t => t.id === selectedTemplate);

  return (
    <div className="space-y-6">
      {/* Report Template Selection */}
      <div className="card-cyber">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
          <FileText className="w-5 h-5 text-cyan-400" />
          <span>Select Report Template</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {REPORT_TEMPLATES.map((template) => (
            <div
              key={template.id}
              onClick={() => setSelectedTemplate(template.id)}
              className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                selectedTemplate === template.id
                  ? 'border-cyan-500 bg-cyan-500/10'
                  : 'border-gray-700 bg-gray-800/30 hover:border-gray-600 hover:bg-gray-800/50'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg ${
                  selectedTemplate === template.id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-gray-700 text-gray-400'
                }`}>
                  {template.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-white mb-1">{template.name}</h3>
                  <p className="text-sm text-gray-400 mb-2">{template.description}</p>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-1 text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>{template.estimatedTime}</span>
                    </div>
                    <span className="text-gray-500">{template.sections.length} sections</span>
                  </div>
                </div>
              </div>
              
              {selectedTemplate === template.id && (
                <div className="mt-3 pt-3 border-t border-gray-700">
                  <p className="text-xs text-gray-400 mb-2">Includes:</p>
                  <div className="flex flex-wrap gap-1">
                    {template.sections.map((section, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-cyan-500/10 text-cyan-400 text-xs rounded-full"
                      >
                        {section}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Report Filters */}
      <div className="card-cyber">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
          <Filter className="w-5 h-5 text-cyan-400" />
          <span>Report Filters</span>
        </h2>

        <div className="space-y-6">
          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Date Range</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Start Date</label>
                <input
                  type="date"
                  value={filters.dateRange.startDate}
                  onChange={(e) => handleFilterChange('dateRange', {
                    ...filters.dateRange,
                    startDate: e.target.value
                  })}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">End Date</label>
                <input
                  type="date"
                  value={filters.dateRange.endDate}
                  onChange={(e) => handleFilterChange('dateRange', {
                    ...filters.dateRange,
                    endDate: e.target.value
                  })}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>
          </div>

          {/* Locations */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Locations</label>
            <div className="max-h-32 overflow-y-auto border border-gray-700 rounded-lg p-3 bg-gray-800/30">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {INDIAN_STATES.map((state) => (
                  <label key={state} className="flex items-center space-x-2 text-sm">
                    <input
                      type="checkbox"
                      checked={filters.locations.includes(state)}
                      onChange={() => handleArrayFilterToggle('locations', state)}
                      className="rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-500"
                    />
                    <span className="text-gray-300">{state}</span>
                  </label>
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {filters.locations.length === 0 ? 'All locations' : `${filters.locations.length} selected`}
            </p>
          </div>

          {/* Fraud Types */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Fraud Types</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.values(FraudType).map((type) => (
                <label key={type} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={filters.fraudTypes.includes(type)}
                    onChange={() => handleArrayFilterToggle('fraudTypes', type)}
                    className="rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-500"
                  />
                  <span className="text-gray-300 text-sm">{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Severity Levels */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Severity Levels</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.values(SeverityLevel).map((level) => (
                <label key={level} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={filters.severityLevels.includes(level)}
                    onChange={() => handleArrayFilterToggle('severityLevels', level)}
                    className="rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-500"
                  />
                  <span className={`text-sm ${
                    level === SeverityLevel.CRITICAL ? 'text-red-400' :
                    level === SeverityLevel.HIGH ? 'text-orange-400' :
                    level === SeverityLevel.MEDIUM ? 'text-yellow-400' :
                    'text-blue-400'
                  }`}>
                    {level}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Amount Range */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Amount Range (₹)</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Minimum Amount</label>
                <input
                  type="number"
                  min="0"
                  value={filters.amountRange.min}
                  onChange={(e) => handleFilterChange('amountRange', {
                    ...filters.amountRange,
                    min: parseInt(e.target.value) || 0
                  })}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Maximum Amount</label>
                <input
                  type="number"
                  min="0"
                  value={filters.amountRange.max}
                  onChange={(e) => handleFilterChange('amountRange', {
                    ...filters.amountRange,
                    max: parseInt(e.target.value) || 1000000
                  })}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="1000000"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Preview and Actions */}
      {selectedTemplate && (
        <div className="card-cyber">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            <span>Report Preview & Actions</span>
          </h2>

          <div className="space-y-4">
            {/* Selected Template Summary */}
            <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-white">{selectedTemplateData?.name}</h3>
                <div className="flex items-center space-x-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  <span>{selectedTemplateData?.estimatedTime}</span>
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-3">{selectedTemplateData?.description}</p>
              
              {/* Filter Summary */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-3 h-3 text-gray-500" />
                  <span className="text-gray-400">
                    {filters.dateRange.startDate} to {filters.dateRange.endDate}
                  </span>
                </div>
                {filters.locations.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-3 h-3 text-gray-500" />
                    <span className="text-gray-400">
                      {filters.locations.length} location{filters.locations.length !== 1 ? 's' : ''} selected
                    </span>
                  </div>
                )}
                {(filters.fraudTypes.length > 0 || filters.severityLevels.length > 0) && (
                  <div className="flex items-center space-x-2">
                    <Filter className="w-3 h-3 text-gray-500" />
                    <span className="text-gray-400">
                      {filters.fraudTypes.length > 0 && `${filters.fraudTypes.length} fraud types`}
                      {filters.fraudTypes.length > 0 && filters.severityLevels.length > 0 && ', '}
                      {filters.severityLevels.length > 0 && `${filters.severityLevels.length} severity levels`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
              </button>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleGenerateReport}
                  disabled={isGenerating || validateFilters().length > 0}
                  className="flex items-center space-x-2 px-6 py-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Generate Report</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Validation Errors */}
            {validateFilters().length > 0 && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span className="text-red-400 font-medium text-sm">Please fix the following issues:</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-sm text-red-300">
                  {validateFilters().map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Report Preview */}
      {showPreview && selectedTemplate && !showGenerator && (
        <ReportPreview
          templateId={selectedTemplate}
          filters={filters}
        />
      )}

      {/* Report Generator */}
      {showGenerator && selectedTemplate && (
        selectedTemplate === 'csv-analytics' ? (
          <EnhancedReportGenerator
            filters={{
              dateRange: filters.dateRange.startDate === filters.dateRange.endDate ? 'all' : '30d',
              city: filters.locations.length > 0 ? filters.locations[0] : 'all'
            }}
            onClose={() => setShowGenerator(false)}
          />
        ) : (
          <ReportGenerator
            templateId={selectedTemplate}
            filters={filters}
            onClose={() => setShowGenerator(false)}
          />
        )
      )}
    </div>
  );
}