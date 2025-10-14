'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { LegalHotspot, LegalServiceType, ServiceLevel, CourtType } from '../types/legal';
import { useLanguage } from '../contexts/LanguageContext';

export interface SearchOptions {
  query: string;
  location: {
    city?: string;
    state?: string;
    district?: string;
    coordinates?: [number, number];
    radius?: number; // in kilometers
  };
  serviceType?: LegalServiceType;
  courtType?: CourtType;
  serviceLevel?: ServiceLevel;
  jurisdictionLevel?: string;
  accessibility: {
    wheelchairAccessible?: boolean;
    languageSupport?: string[];
    specialServices?: string[];
  };
  operationalHours?: {
    weekends?: boolean;
    holidays?: boolean;
    twentyFourSeven?: boolean;
  };
  capacity?: {
    min?: number;
    max?: number;
  };
  processingTime?: {
    max?: number; // maximum days
  };
}

export interface SearchResult {
  hotspot: LegalHotspot;
  relevanceScore: number;
  matchedCriteria: string[];
  distance?: number; // in kilometers if location-based search
}

export interface LegalServiceSearchProps {
  hotspots: LegalHotspot[];
  onSearchResults: (results: SearchResult[]) => void;
  onSearchOptionsChange?: (options: SearchOptions) => void;
  className?: string;
  placeholder?: string;
  showAdvancedOptions?: boolean;
}

const LegalServiceSearch: React.FC<LegalServiceSearchProps> = ({
  hotspots,
  onSearchResults,
  onSearchOptionsChange,
  className = '',
  placeholder,
  showAdvancedOptions = true
}) => {
  const { t } = useLanguage();
  
  const [searchOptions, setSearchOptions] = useState<SearchOptions>({
    query: '',
    location: {},
    accessibility: {},
    operationalHours: {},
    capacity: {},
    processingTime: {}
  });

  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Calculate relevance score for a hotspot based on search criteria
  const calculateRelevanceScore = (hotspot: LegalHotspot, options: SearchOptions): { score: number; matches: string[] } => {
    let score = 0;
    const matches: string[] = [];

    // Text query matching
    if (options.query.trim()) {
      const query = options.query.toLowerCase();
      const searchableText = [
        hotspot.name,
        hotspot.location.city,
        hotspot.location.state,
        hotspot.dominantServiceType,
        hotspot.serviceLevel,
        ...Object.keys(hotspot.legalServices)
      ].join(' ').toLowerCase();

      if (searchableText.includes(query)) {
        score += 10;
        matches.push('Text match');
      }
    }

    // Location matching
    if (options.location.city && hotspot.location.city.toLowerCase().includes(options.location.city.toLowerCase())) {
      score += 8;
      matches.push('City match');
    }
    if (options.location.state && hotspot.location.state.toLowerCase().includes(options.location.state.toLowerCase())) {
      score += 6;
      matches.push('State match');
    }
    if (options.location.district && hotspot.location.city.toLowerCase().includes(options.location.district.toLowerCase())) {
      score += 7;
      matches.push('District match');
    }

    // Service type matching
    if (options.serviceType && hotspot.dominantServiceType === options.serviceType) {
      score += 9;
      matches.push('Service type match');
    }

    // Court type matching
    if (options.courtType && hotspot.courtType === options.courtType) {
      score += 8;
      matches.push('Court type match');
    }

    // Service level matching
    if (options.serviceLevel && hotspot.serviceLevel === options.serviceLevel) {
      score += 7;
      matches.push('Service level match');
    }

    // Jurisdiction level matching
    if (options.jurisdictionLevel && hotspot.jurisdictionInfo.level === options.jurisdictionLevel) {
      score += 6;
      matches.push('Jurisdiction level match');
    }

    // Accessibility matching
    if (options.accessibility.wheelchairAccessible !== undefined) {
      if (hotspot.accessibility.wheelchairAccessible === options.accessibility.wheelchairAccessible) {
        score += 5;
        matches.push('Wheelchair accessibility match');
      }
    }

    if (options.accessibility.languageSupport && options.accessibility.languageSupport.length > 0) {
      const supportedLanguages = options.accessibility.languageSupport.filter(lang =>
        hotspot.accessibility.languageSupport.includes(lang)
      );
      if (supportedLanguages.length > 0) {
        score += supportedLanguages.length * 2;
        matches.push(`Language support (${supportedLanguages.join(', ')})`);
      }
    }

    // Operational hours matching
    if (options.operationalHours.twentyFourSeven && hotspot.operationalHours.weekdays === '24/7') {
      score += 4;
      matches.push('24/7 availability');
    }

    if (options.operationalHours.weekends && hotspot.operationalHours.weekends !== 'Closed') {
      score += 3;
      matches.push('Weekend availability');
    }

    if (options.operationalHours.holidays && hotspot.operationalHours.holidays !== 'Closed') {
      score += 2;
      matches.push('Holiday availability');
    }

    // Capacity matching
    if (options.capacity.min !== undefined && hotspot.totalCapacity >= options.capacity.min) {
      score += 3;
      matches.push('Minimum capacity met');
    }
    if (options.capacity.max !== undefined && hotspot.totalCapacity <= options.capacity.max) {
      score += 2;
      matches.push('Within capacity range');
    }

    // Processing time matching
    if (options.processingTime.max !== undefined && hotspot.averageProcessingTime <= options.processingTime.max) {
      score += 4;
      matches.push('Fast processing time');
    }

    return { score, matches };
  };

  // Perform search based on current options
  const performSearch = useMemo(() => {
    if (!hotspots.length) return [];

    setIsSearching(true);

    const results: SearchResult[] = hotspots.map(hotspot => {
      const { score, matches } = calculateRelevanceScore(hotspot, searchOptions);
      
      let distance: number | undefined;
      if (searchOptions.location.coordinates) {
        distance = calculateDistance(
          searchOptions.location.coordinates[1], // latitude
          searchOptions.location.coordinates[0], // longitude
          hotspot.location.latitude,
          hotspot.location.longitude
        );

        // Apply radius filter if specified
        if (searchOptions.location.radius && distance > searchOptions.location.radius) {
          return null; // Exclude results outside radius
        }

        // Boost score for closer locations
        if (distance <= 5) score += 5;
        else if (distance <= 10) score += 3;
        else if (distance <= 25) score += 1;
      }

      return {
        hotspot,
        relevanceScore: score,
        matchedCriteria: matches,
        distance
      };
    }).filter((result): result is SearchResult => result !== null);

    // Sort by relevance score (descending) and then by distance (ascending)
    results.sort((a, b) => {
      if (a.relevanceScore !== b.relevanceScore) {
        return b.relevanceScore - a.relevanceScore;
      }
      if (a.distance !== undefined && b.distance !== undefined) {
        return a.distance - b.distance;
      }
      return 0;
    });

    setIsSearching(false);
    return results;
  }, [hotspots, searchOptions]);

  // Update search results when search options change
  useEffect(() => {
    onSearchResults(performSearch);
    onSearchOptionsChange?.(searchOptions);
  }, [performSearch, onSearchResults, onSearchOptionsChange, searchOptions]);

  const updateSearchOptions = (updates: Partial<SearchOptions>) => {
    setSearchOptions(prev => ({
      ...prev,
      ...updates,
      location: { ...prev.location, ...updates.location },
      accessibility: { ...prev.accessibility, ...updates.accessibility },
      operationalHours: { ...prev.operationalHours, ...updates.operationalHours },
      capacity: { ...prev.capacity, ...updates.capacity },
      processingTime: { ...prev.processingTime, ...updates.processingTime }
    }));
  };

  const clearSearch = () => {
    setSearchOptions({
      query: '',
      location: {},
      accessibility: {},
      operationalHours: {},
      capacity: {},
      processingTime: {}
    });
  };

  const hasActiveSearch = () => {
    return searchOptions.query.trim() !== '' ||
           Object.keys(searchOptions.location).some(key => searchOptions.location[key as keyof typeof searchOptions.location] !== undefined) ||
           searchOptions.serviceType !== undefined ||
           searchOptions.courtType !== undefined ||
           searchOptions.serviceLevel !== undefined ||
           searchOptions.jurisdictionLevel !== undefined ||
           Object.keys(searchOptions.accessibility).some(key => searchOptions.accessibility[key as keyof typeof searchOptions.accessibility] !== undefined) ||
           Object.keys(searchOptions.operationalHours).some(key => searchOptions.operationalHours[key as keyof typeof searchOptions.operationalHours] !== undefined) ||
           Object.keys(searchOptions.capacity).some(key => searchOptions.capacity[key as keyof typeof searchOptions.capacity] !== undefined) ||
           Object.keys(searchOptions.processingTime).some(key => searchOptions.processingTime[key as keyof typeof searchOptions.processingTime] !== undefined);
  };

  return (
    <div className={`bg-white rounded-lg shadow-md border border-gray-200 ${className}`}>
      {/* Main Search Bar */}
      <div className="p-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchOptions.query}
            onChange={(e) => updateSearchOptions({ query: e.target.value })}
            placeholder={placeholder || t.filters.searchPlaceholder}
            className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {hasActiveSearch() && (
            <button
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Search Stats */}
        <div className="mt-2 flex items-center justify-between text-sm text-gray-500">
          <span>
            {isSearching ? t.common.loading : `${performSearch.length} results found`}
          </span>
          {showAdvancedOptions && (
            <button
              onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Advanced Search {isAdvancedOpen ? '▲' : '▼'}
            </button>
          )}
        </div>
      </div>

      {/* Advanced Search Options */}
      {showAdvancedOptions && isAdvancedOpen && (
        <div className="border-t border-gray-200 p-4 space-y-4">
          {/* Location Search */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                value={searchOptions.location.city || ''}
                onChange={(e) => updateSearchOptions({ location: { city: e.target.value } })}
                placeholder="Enter city name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input
                type="text"
                value={searchOptions.location.state || ''}
                onChange={(e) => updateSearchOptions({ location: { state: e.target.value } })}
                placeholder="Enter state name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
              <input
                type="text"
                value={searchOptions.location.district || ''}
                onChange={(e) => updateSearchOptions({ location: { district: e.target.value } })}
                placeholder="Enter district name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Service and Court Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Service Type</label>
              <select
                value={searchOptions.serviceType || ''}
                onChange={(e) => updateSearchOptions({ serviceType: e.target.value as LegalServiceType || undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Service Types</option>
                {Object.values(LegalServiceType).map(type => (
                  <option key={type} value={type}>
                    {t.legal.serviceTypes[type]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Court Type</label>
              <select
                value={searchOptions.courtType || ''}
                onChange={(e) => updateSearchOptions({ courtType: e.target.value as CourtType || undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Court Types</option>
                {Object.values(CourtType).map(type => (
                  <option key={type} value={type}>
                    {t.legal.courtTypes[type.toLowerCase() as keyof typeof t.legal.courtTypes]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Service Level and Jurisdiction */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Service Level</label>
              <select
                value={searchOptions.serviceLevel || ''}
                onChange={(e) => updateSearchOptions({ serviceLevel: e.target.value as ServiceLevel || undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Service Levels</option>
                {Object.values(ServiceLevel).map(level => (
                  <option key={level} value={level}>
                    {t.legal.serviceLevels[level.toLowerCase() as keyof typeof t.legal.serviceLevels]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jurisdiction Level</label>
              <select
                value={searchOptions.jurisdictionLevel || ''}
                onChange={(e) => updateSearchOptions({ jurisdictionLevel: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Jurisdiction Levels</option>
                <option value="DISTRICT">{t.legal.jurisdictionLevels.district}</option>
                <option value="STATE">{t.legal.jurisdictionLevels.state}</option>
                <option value="HIGH_COURT">{t.legal.jurisdictionLevels.highCourt}</option>
                <option value="SUPREME_COURT">{t.legal.jurisdictionLevels.supremeCourt}</option>
              </select>
            </div>
          </div>

          {/* Accessibility Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Accessibility Requirements</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={searchOptions.accessibility.wheelchairAccessible || false}
                  onChange={(e) => updateSearchOptions({ 
                    accessibility: { wheelchairAccessible: e.target.checked || undefined }
                  })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{t.filters.accessibilityFeatures.wheelchairAccessible}</span>
              </label>
            </div>
          </div>

          {/* Operational Hours */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Operational Requirements</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={searchOptions.operationalHours.weekends || false}
                  onChange={(e) => updateSearchOptions({ 
                    operationalHours: { weekends: e.target.checked || undefined }
                  })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Weekend Hours</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={searchOptions.operationalHours.holidays || false}
                  onChange={(e) => updateSearchOptions({ 
                    operationalHours: { holidays: e.target.checked || undefined }
                  })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Holiday Hours</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={searchOptions.operationalHours.twentyFourSeven || false}
                  onChange={(e) => updateSearchOptions({ 
                    operationalHours: { twentyFourSeven: e.target.checked || undefined }
                  })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">24/7 Service</span>
              </label>
            </div>
          </div>

          {/* Capacity and Processing Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Capacity</label>
              <input
                type="number"
                value={searchOptions.capacity.min || ''}
                onChange={(e) => updateSearchOptions({ 
                  capacity: { min: e.target.value ? parseInt(e.target.value) : undefined }
                })}
                placeholder="Minimum service capacity"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Processing Time (days)</label>
              <input
                type="number"
                value={searchOptions.processingTime.max || ''}
                onChange={(e) => updateSearchOptions({ 
                  processingTime: { max: e.target.value ? parseInt(e.target.value) : undefined }
                })}
                placeholder="Maximum processing days"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalServiceSearch;