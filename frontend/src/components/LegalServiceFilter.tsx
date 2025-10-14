'use client';

import React, { useState, useEffect } from 'react';
import { LegalServiceType, ServiceLevel, CourtType } from '../types/legal';
import { useLanguage } from '../contexts/LanguageContext';

export interface FilterOptions {
  serviceTypes: LegalServiceType[];
  jurisdictionLevels: string[];
  serviceLevels: ServiceLevel[];
  courtTypes: CourtType[];
  location: string;
  accessibilityFeatures: string[];
  languageSupport: string[];
}

export interface LegalServiceFilterProps {
  onFilterChange: (filters: FilterOptions) => void;
  initialFilters?: Partial<FilterOptions>;
  className?: string;
}

const LegalServiceFilter: React.FC<LegalServiceFilterProps> = ({
  onFilterChange,
  initialFilters = {},
  className = ''
}) => {
  const { t } = useLanguage();
  
  const [filters, setFilters] = useState<FilterOptions>({
    serviceTypes: initialFilters.serviceTypes || [],
    jurisdictionLevels: initialFilters.jurisdictionLevels || [],
    serviceLevels: initialFilters.serviceLevels || [],
    courtTypes: initialFilters.courtTypes || [],
    location: initialFilters.location || '',
    accessibilityFeatures: initialFilters.accessibilityFeatures || [],
    languageSupport: initialFilters.languageSupport || []
  });

  const [isExpanded, setIsExpanded] = useState(false);

  // Update parent component when filters change
  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const handleServiceTypeChange = (serviceType: LegalServiceType, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      serviceTypes: checked 
        ? [...prev.serviceTypes, serviceType]
        : prev.serviceTypes.filter(type => type !== serviceType)
    }));
  };

  const handleJurisdictionLevelChange = (level: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      jurisdictionLevels: checked
        ? [...prev.jurisdictionLevels, level]
        : prev.jurisdictionLevels.filter(l => l !== level)
    }));
  };

  const handleServiceLevelChange = (level: ServiceLevel, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      serviceLevels: checked
        ? [...prev.serviceLevels, level]
        : prev.serviceLevels.filter(l => l !== level)
    }));
  };

  const handleCourtTypeChange = (courtType: CourtType, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      courtTypes: checked
        ? [...prev.courtTypes, courtType]
        : prev.courtTypes.filter(type => type !== courtType)
    }));
  };

  const handleLocationChange = (location: string) => {
    setFilters(prev => ({
      ...prev,
      location
    }));
  };

  const handleAccessibilityChange = (feature: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      accessibilityFeatures: checked
        ? [...prev.accessibilityFeatures, feature]
        : prev.accessibilityFeatures.filter(f => f !== feature)
    }));
  };

  const handleLanguageSupportChange = (language: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      languageSupport: checked
        ? [...prev.languageSupport, language]
        : prev.languageSupport.filter(l => l !== language)
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      serviceTypes: [],
      jurisdictionLevels: [],
      serviceLevels: [],
      courtTypes: [],
      location: '',
      accessibilityFeatures: [],
      languageSupport: []
    });
  };

  const hasActiveFilters = () => {
    return filters.serviceTypes.length > 0 ||
           filters.jurisdictionLevels.length > 0 ||
           filters.serviceLevels.length > 0 ||
           filters.courtTypes.length > 0 ||
           filters.location.trim() !== '' ||
           filters.accessibilityFeatures.length > 0 ||
           filters.languageSupport.length > 0;
  };

  return (
    <div className={`bg-white rounded-lg shadow-md border border-gray-200 ${className}`}>
      {/* Filter Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900">{t.common.filter}</h3>
            {hasActiveFilters() && (
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {Object.values(filters).flat().filter(v => v && v !== '').length}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {hasActiveFilters() && (
              <button
                onClick={clearAllFilters}
                className="text-sm text-gray-500 hover:text-gray-700 underline"
              >
                {t.common.clear}
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <svg 
                className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Content */}
      {isExpanded && (
        <div className="p-4 space-y-6">
          {/* Location Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t.common.search} {t.jurisdiction.jurisdiction}
            </label>
            <input
              type="text"
              value={filters.location}
              onChange={(e) => handleLocationChange(e.target.value)}
              placeholder={`${t.common.search} by city, state, or district...`}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Service Types */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Legal Service Types
            </label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(LegalServiceType).map((serviceType) => (
                <label key={serviceType} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.serviceTypes.includes(serviceType)}
                    onChange={(e) => handleServiceTypeChange(serviceType, e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    {t.legal.serviceTypes[serviceType]}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Jurisdiction Levels */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {t.jurisdiction.jurisdiction} Levels
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['DISTRICT', 'STATE', 'HIGH_COURT', 'SUPREME_COURT'].map((level) => (
                <label key={level} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.jurisdictionLevels.includes(level)}
                    onChange={(e) => handleJurisdictionLevelChange(level, e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    {level === 'DISTRICT' && t.legal.jurisdictionLevels.district}
                    {level === 'STATE' && t.legal.jurisdictionLevels.state}
                    {level === 'HIGH_COURT' && t.legal.jurisdictionLevels.highCourt}
                    {level === 'SUPREME_COURT' && t.legal.jurisdictionLevels.supremeCourt}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Service Levels */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Service Levels
            </label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(ServiceLevel).map((level) => (
                <label key={level} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.serviceLevels.includes(level)}
                    onChange={(e) => handleServiceLevelChange(level, e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    {t.legal.serviceLevels[level.toLowerCase() as keyof typeof t.legal.serviceLevels]}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Court Types */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Court Types
            </label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(CourtType).map((courtType) => (
                <label key={courtType} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.courtTypes.includes(courtType)}
                    onChange={(e) => handleCourtTypeChange(courtType, e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    {t.legal.courtTypes[courtType.toLowerCase() as keyof typeof t.legal.courtTypes]}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Accessibility Features */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Accessibility Features
            </label>
            <div className="space-y-2">
              {['wheelchairAccessible', 'signLanguage', 'brailleSupport', 'audioAssistance'].map((feature) => (
                <label key={feature} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.accessibilityFeatures.includes(feature)}
                    onChange={(e) => handleAccessibilityChange(feature, e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">
                    {feature === 'wheelchairAccessible' && 'Wheelchair Accessible'}
                    {feature === 'signLanguage' && 'Sign Language Support'}
                    {feature === 'brailleSupport' && 'Braille Support'}
                    {feature === 'audioAssistance' && 'Audio Assistance'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Language Support */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Language Support
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['English', 'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Kannada'].map((language) => (
                <label key={language} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.languageSupport.includes(language)}
                    onChange={(e) => handleLanguageSupportChange(language, e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{language}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalServiceFilter;