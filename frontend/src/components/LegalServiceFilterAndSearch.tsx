'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { LegalHotspot } from '../types/legal';
import LegalServiceFilter, { FilterOptions } from './LegalServiceFilter';
import LegalServiceSearch, { SearchOptions, SearchResult } from './LegalServiceSearch';
import { useLanguage } from '../contexts/LanguageContext';

export interface CombinedFilterAndSearchProps {
  hotspots: LegalHotspot[];
  onResultsChange: (results: LegalHotspot[]) => void;
  onSearchResultsChange?: (results: SearchResult[]) => void;
  className?: string;
  showSearchFirst?: boolean;
}

const LegalServiceFilterAndSearch: React.FC<CombinedFilterAndSearchProps> = ({
  hotspots,
  onResultsChange,
  onSearchResultsChange,
  className = '',
  showSearchFirst = true
}) => {
  const { t } = useLanguage();
  
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    serviceTypes: [],
    jurisdictionLevels: [],
    serviceLevels: [],
    courtTypes: [],
    location: '',
    accessibilityFeatures: [],
    languageSupport: []
  });

  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchOptions, setSearchOptions] = useState<SearchOptions>({
    query: '',
    location: {},
    accessibility: {},
    operationalHours: {},
    capacity: {},
    processingTime: {}
  });

  // Apply filters to hotspots
  const filteredHotspots = useMemo(() => {
    let filtered = [...hotspots];

    // Apply service type filters
    if (filterOptions.serviceTypes.length > 0) {
      filtered = filtered.filter(hotspot => 
        filterOptions.serviceTypes.includes(hotspot.dominantServiceType) ||
        filterOptions.serviceTypes.some(type => hotspot.legalServices[type] > 0)
      );
    }

    // Apply jurisdiction level filters
    if (filterOptions.jurisdictionLevels.length > 0) {
      filtered = filtered.filter(hotspot => 
        filterOptions.jurisdictionLevels.includes(hotspot.jurisdictionInfo.level)
      );
    }

    // Apply service level filters
    if (filterOptions.serviceLevels.length > 0) {
      filtered = filtered.filter(hotspot => 
        filterOptions.serviceLevels.includes(hotspot.serviceLevel)
      );
    }

    // Apply court type filters
    if (filterOptions.courtTypes.length > 0) {
      filtered = filtered.filter(hotspot => 
        hotspot.courtType && filterOptions.courtTypes.includes(hotspot.courtType)
      );
    }

    // Apply location filter
    if (filterOptions.location.trim()) {
      const locationQuery = filterOptions.location.toLowerCase();
      filtered = filtered.filter(hotspot => 
        hotspot.location.city.toLowerCase().includes(locationQuery) ||
        hotspot.location.state.toLowerCase().includes(locationQuery) ||
        hotspot.name.toLowerCase().includes(locationQuery)
      );
    }

    // Apply accessibility filters
    if (filterOptions.accessibilityFeatures.length > 0) {
      filtered = filtered.filter(hotspot => {
        return filterOptions.accessibilityFeatures.every(feature => {
          switch (feature) {
            case 'wheelchairAccessible':
              return hotspot.accessibility.wheelchairAccessible;
            case 'signLanguage':
            case 'brailleSupport':
            case 'audioAssistance':
              return hotspot.accessibility.specialServices.some(service => 
                service.toLowerCase().includes(feature.toLowerCase())
              );
            default:
              return true;
          }
        });
      });
    }

    // Apply language support filters
    if (filterOptions.languageSupport.length > 0) {
      filtered = filtered.filter(hotspot => 
        filterOptions.languageSupport.some(lang => 
          hotspot.accessibility.languageSupport.includes(lang)
        )
      );
    }

    return filtered;
  }, [hotspots, filterOptions]);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters: FilterOptions) => {
    setFilterOptions(newFilters);
  }, []);

  // Handle search results
  const handleSearchResults = useCallback((results: SearchResult[]) => {
    setSearchResults(results);
    onSearchResultsChange?.(results);
    
    // Extract hotspots from search results for the main results
    const searchedHotspots = results.map(result => result.hotspot);
    onResultsChange(searchedHotspots);
  }, [onResultsChange, onSearchResultsChange]);

  // Handle search options change
  const handleSearchOptionsChange = useCallback((options: SearchOptions) => {
    setSearchOptions(options);
  }, []);

  // Determine if we should show search results or filtered results
  const hasActiveSearch = useMemo(() => {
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
  }, [searchOptions]);

  // Update results based on whether search is active
  React.useEffect(() => {
    if (!hasActiveSearch) {
      // If no active search, use filtered results
      onResultsChange(filteredHotspots);
    }
    // If search is active, results are handled by handleSearchResults
  }, [hasActiveSearch, filteredHotspots, onResultsChange]);

  const hasActiveFilters = useMemo(() => {
    return filterOptions.serviceTypes.length > 0 ||
           filterOptions.jurisdictionLevels.length > 0 ||
           filterOptions.serviceLevels.length > 0 ||
           filterOptions.courtTypes.length > 0 ||
           filterOptions.location.trim() !== '' ||
           filterOptions.accessibilityFeatures.length > 0 ||
           filterOptions.languageSupport.length > 0;
  }, [filterOptions]);

  const clearAll = () => {
    setFilterOptions({
      serviceTypes: [],
      jurisdictionLevels: [],
      serviceLevels: [],
      courtTypes: [],
      location: '',
      accessibilityFeatures: [],
      languageSupport: []
    });
    setSearchResults([]);
    setSearchOptions({
      query: '',
      location: {},
      accessibility: {},
      operationalHours: {},
      capacity: {},
      processingTime: {}
    });
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Results Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-blue-800">
              <span className="font-semibold">
                {hasActiveSearch ? searchResults.length : filteredHotspots.length}
              </span>
              <span className="ml-1">
                {hasActiveSearch ? 'search results' : 'legal services found'}
              </span>
            </div>
            {(hasActiveSearch || hasActiveFilters) && (
              <div className="text-xs text-blue-600">
                {hasActiveSearch && 'Search active'}
                {hasActiveSearch && hasActiveFilters && ' • '}
                {hasActiveFilters && 'Filters applied'}
              </div>
            )}
          </div>
          {(hasActiveSearch || hasActiveFilters) && (
            <button
              onClick={clearAll}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Search Component */}
      {showSearchFirst && (
        <LegalServiceSearch
          hotspots={filteredHotspots} // Search within filtered results
          onSearchResults={handleSearchResults}
          onSearchOptionsChange={handleSearchOptionsChange}
          placeholder={`${t.common.search} legal services...`}
          showAdvancedOptions={true}
        />
      )}

      {/* Filter Component */}
      <LegalServiceFilter
        onFilterChange={handleFilterChange}
        initialFilters={filterOptions}
      />

      {/* Search Component (if not shown first) */}
      {!showSearchFirst && (
        <LegalServiceSearch
          hotspots={filteredHotspots}
          onSearchResults={handleSearchResults}
          onSearchOptionsChange={handleSearchOptionsChange}
          placeholder={`${t.common.search} legal services...`}
          showAdvancedOptions={true}
        />
      )}

      {/* Search Results Details (when search is active) */}
      {hasActiveSearch && searchResults.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Search Results Details</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {searchResults.slice(0, 10).map((result, index) => (
              <div key={result.hotspot.id} className="flex items-center justify-between text-sm">
                <div className="flex-1">
                  <span className="font-medium text-gray-900">{result.hotspot.name}</span>
                  <span className="text-gray-500 ml-2">
                    {result.hotspot.location.city}, {result.hotspot.location.state}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  {result.distance && (
                    <span className="text-xs text-gray-500">
                      {result.distance.toFixed(1)} km
                    </span>
                  )}
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    Score: {result.relevanceScore}
                  </span>
                </div>
              </div>
            ))}
            {searchResults.length > 10 && (
              <div className="text-xs text-gray-500 text-center pt-2">
                ... and {searchResults.length - 10} more results
              </div>
            )}
          </div>
        </div>
      )}

      {/* No Results Message */}
      {(hasActiveSearch || hasActiveFilters) && 
       (hasActiveSearch ? searchResults.length === 0 : filteredHotspots.length === 0) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
          <svg className="mx-auto h-12 w-12 text-yellow-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.562M15 6.306a7.962 7.962 0 00-6 0m6 0V3a1 1 0 00-1-1H8a1 1 0 00-1 1v3.306" />
          </svg>
          <h3 className="text-sm font-medium text-yellow-800 mb-1">No Results Found</h3>
          <p className="text-sm text-yellow-700">
            {t.filters.noResults}. Try adjusting your search criteria or filters.
          </p>
          <button
            onClick={clearAll}
            className="mt-2 text-sm text-yellow-600 hover:text-yellow-800 underline"
          >
            Clear all filters and search
          </button>
        </div>
      )}
    </div>
  );
};

export default LegalServiceFilterAndSearch;