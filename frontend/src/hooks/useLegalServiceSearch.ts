import { useState, useEffect, useCallback } from 'react';
import { LegalHotspot } from '../types/legal';
import { SearchResult, SearchOptions } from '../components/LegalServiceSearch';
import { FilterOptions } from '../components/LegalServiceFilter';

export interface UseLegalServiceSearchOptions {
  hotspots: LegalHotspot[];
  enableGeolocation?: boolean;
  defaultRadius?: number; // in kilometers
}

export interface UseLegalServiceSearchReturn {
  searchResults: SearchResult[];
  filteredHotspots: LegalHotspot[];
  isSearching: boolean;
  userLocation: [number, number] | null;
  locationError: string | null;
  searchOptions: SearchOptions;
  filterOptions: FilterOptions;
  setSearchOptions: (options: SearchOptions) => void;
  setFilterOptions: (options: FilterOptions) => void;
  clearAll: () => void;
  requestLocation: () => void;
  hasActiveSearch: boolean;
  hasActiveFilters: boolean;
}

export const useLegalServiceSearch = ({
  hotspots,
  enableGeolocation = false,
  defaultRadius = 25
}: UseLegalServiceSearchOptions): UseLegalServiceSearchReturn => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  
  const [searchOptions, setSearchOptions] = useState<SearchOptions>({
    query: '',
    location: {},
    accessibility: {},
    operationalHours: {},
    capacity: {},
    processingTime: {}
  });

  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    serviceTypes: [],
    jurisdictionLevels: [],
    serviceLevels: [],
    courtTypes: [],
    location: '',
    accessibilityFeatures: [],
    languageSupport: []
  });

  // Request user's location
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser');
      return;
    }

    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: [number, number] = [
          position.coords.longitude,
          position.coords.latitude
        ];
        setUserLocation(coords);
        
        // Update search options with user location
        setSearchOptions(prev => ({
          ...prev,
          location: {
            ...prev.location,
            coordinates: coords,
            radius: defaultRadius
          }
        }));
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }
        setLocationError(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  }, [defaultRadius]);

  // Auto-request location if enabled
  useEffect(() => {
    if (enableGeolocation) {
      requestLocation();
    }
  }, [enableGeolocation, requestLocation]);

  // Calculate filtered hotspots based on filter options
  const filteredHotspots = useState(() => {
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
  })[0];

  // Check if search is active
  const hasActiveSearch = useState(() => {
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
  })[0];

  // Check if filters are active
  const hasActiveFilters = useState(() => {
    return filterOptions.serviceTypes.length > 0 ||
           filterOptions.jurisdictionLevels.length > 0 ||
           filterOptions.serviceLevels.length > 0 ||
           filterOptions.courtTypes.length > 0 ||
           filterOptions.location.trim() !== '' ||
           filterOptions.accessibilityFeatures.length > 0 ||
           filterOptions.languageSupport.length > 0;
  })[0];

  // Clear all filters and search
  const clearAll = useCallback(() => {
    setSearchOptions({
      query: '',
      location: userLocation ? { coordinates: userLocation, radius: defaultRadius } : {},
      accessibility: {},
      operationalHours: {},
      capacity: {},
      processingTime: {}
    });
    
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
  }, [userLocation, defaultRadius]);

  return {
    searchResults,
    filteredHotspots,
    isSearching,
    userLocation,
    locationError,
    searchOptions,
    filterOptions,
    setSearchOptions,
    setFilterOptions,
    clearAll,
    requestLocation,
    hasActiveSearch,
    hasActiveFilters
  };
};