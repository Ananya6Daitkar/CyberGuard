'use client';

import { BankLocation, PoliceStation, ATMLocation, POIData } from '@/types/poi';
import { mockBanks } from '../../data/mockBanks';
import { mockPoliceStations } from '../../data/mockPoliceStations';
import { mockATMs } from '../../data/mockATMs';

// Service class for POI data management
export class POIService {
  private static instance: POIService;
  private offlineData: POIData;
  private isOnline: boolean = true;

  private constructor() {
    // Initialize with mock data as fallback
    this.offlineData = {
      banks: mockBanks,
      policeStations: mockPoliceStations,
      atms: mockATMs,
      lastUpdated: new Date(),
      dataSource: 'offline-fallback',
    };

    // Monitor online status
    if (typeof window !== 'undefined') {
      this.isOnline = navigator.onLine;
      window.addEventListener('online', () => {
        this.isOnline = true;
        console.log('POI Service: Back online');
      });
      window.addEventListener('offline', () => {
        this.isOnline = false;
        console.log('POI Service: Gone offline, using cached data');
      });
    }
  }

  public static getInstance(): POIService {
    if (!POIService.instance) {
      POIService.instance = new POIService();
    }
    return POIService.instance;
  }

  // Check if the service is online
  public getOnlineStatus(): boolean {
    return this.isOnline;
  }

  // Get offline fallback data
  public getOfflineData(): POIData {
    return this.offlineData;
  }

  // Update offline data cache
  public updateOfflineData(data: Partial<POIData>): void {
    this.offlineData = {
      ...this.offlineData,
      ...data,
      lastUpdated: new Date(),
    };
  }

  // Get banks data with fallback
  public async getBanks(params: any = {}): Promise<BankLocation[]> {
    if (!this.isOnline) {
      console.warn('POI Service: Offline, returning cached banks data');
      return this.filterBanks(this.offlineData.banks, params);
    }

    try {
      const response = await this.fetchWithFallback('/api/poi/banks', params);
      if (response.success) {
        // Update offline cache
        this.offlineData.banks = response.data;
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch banks data');
    } catch (error) {
      console.error('POI Service: Error fetching banks, using offline data:', error);
      return this.filterBanks(this.offlineData.banks, params);
    }
  }

  // Get police stations data with fallback
  public async getPoliceStations(params: any = {}): Promise<PoliceStation[]> {
    if (!this.isOnline) {
      console.warn('POI Service: Offline, returning cached police stations data');
      return this.filterPoliceStations(this.offlineData.policeStations, params);
    }

    try {
      const response = await this.fetchWithFallback('/api/poi/police', params);
      if (response.success) {
        // Update offline cache
        this.offlineData.policeStations = response.data;
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch police stations data');
    } catch (error) {
      console.error('POI Service: Error fetching police stations, using offline data:', error);
      return this.filterPoliceStations(this.offlineData.policeStations, params);
    }
  }

  // Get ATMs data with fallback
  public async getATMs(params: any = {}): Promise<ATMLocation[]> {
    if (!this.isOnline) {
      console.warn('POI Service: Offline, returning cached ATMs data');
      return this.filterATMs(this.offlineData.atms, params);
    }

    try {
      const response = await this.fetchWithFallback('/api/poi/atms', params);
      if (response.success) {
        // Update offline cache
        this.offlineData.atms = response.data;
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch ATMs data');
    } catch (error) {
      console.error('POI Service: Error fetching ATMs, using offline data:', error);
      return this.filterATMs(this.offlineData.atms, params);
    }
  }

  // Fetch with automatic fallback to offline data
  private async fetchWithFallback(url: string, params: any): Promise<any> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (typeof value === 'object') {
          queryParams.append(key, JSON.stringify(value));
        } else {
          queryParams.append(key, String(value));
        }
      }
    });

    const fullUrl = `${url}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Add timeout for faster fallback
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  // Filter banks data based on parameters
  private filterBanks(banks: BankLocation[], params: any): BankLocation[] {
    let filtered = [...banks];

    if (params.city) {
      filtered = filtered.filter(bank => 
        bank.location.city.toLowerCase().includes(params.city.toLowerCase())
      );
    }

    if (params.state) {
      filtered = filtered.filter(bank => 
        bank.location.state.toLowerCase().includes(params.state.toLowerCase())
      );
    }

    if (params.bankType) {
      filtered = filtered.filter(bank => bank.bankType === params.bankType);
    }

    if (params.search) {
      const searchTerm = params.search.toLowerCase();
      filtered = filtered.filter(bank => 
        bank.name.toLowerCase().includes(searchTerm) ||
        bank.contactInfo.address.toLowerCase().includes(searchTerm)
      );
    }

    if (params.bounds) {
      filtered = filtered.filter(bank => {
        const { latitude, longitude } = bank.location;
        return latitude <= params.bounds.north &&
               latitude >= params.bounds.south &&
               longitude <= params.bounds.east &&
               longitude >= params.bounds.west;
      });
    }

    // Apply pagination
    const page = params.page || 1;
    const limit = params.limit || 50;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return filtered.slice(startIndex, endIndex);
  }

  // Filter police stations data based on parameters
  private filterPoliceStations(stations: PoliceStation[], params: any): PoliceStation[] {
    let filtered = [...stations];

    if (params.city) {
      filtered = filtered.filter(station => 
        station.location.city.toLowerCase().includes(params.city.toLowerCase())
      );
    }

    if (params.state) {
      filtered = filtered.filter(station => 
        station.location.state.toLowerCase().includes(params.state.toLowerCase())
      );
    }

    if (params.stationType) {
      filtered = filtered.filter(station => station.stationType === params.stationType);
    }

    if (params.jurisdiction) {
      filtered = filtered.filter(station => 
        station.contactInfo.jurisdiction.toLowerCase().includes(params.jurisdiction.toLowerCase())
      );
    }

    if (params.search) {
      const searchTerm = params.search.toLowerCase();
      filtered = filtered.filter(station => 
        station.name.toLowerCase().includes(searchTerm) ||
        station.contactInfo.address.toLowerCase().includes(searchTerm) ||
        station.contactInfo.jurisdiction.toLowerCase().includes(searchTerm)
      );
    }

    if (params.bounds) {
      filtered = filtered.filter(station => {
        const { latitude, longitude } = station.location;
        return latitude <= params.bounds.north &&
               latitude >= params.bounds.south &&
               longitude <= params.bounds.east &&
               longitude >= params.bounds.west;
      });
    }

    // Location-based filtering
    if (params.lat !== undefined && params.lng !== undefined) {
      const radius = params.radius || 10; // Default 10km radius
      filtered = filtered.filter(station => {
        const distance = this.calculateDistance(
          params.lat, params.lng,
          station.location.latitude, station.location.longitude
        );
        return distance <= radius;
      }).sort((a, b) => {
        const distanceA = this.calculateDistance(params.lat, params.lng, a.location.latitude, a.location.longitude);
        const distanceB = this.calculateDistance(params.lat, params.lng, b.location.latitude, b.location.longitude);
        return distanceA - distanceB;
      });
    }

    // Apply pagination
    const page = params.page || 1;
    const limit = params.limit || 50;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return filtered.slice(startIndex, endIndex);
  }

  // Filter ATMs data based on parameters
  private filterATMs(atms: ATMLocation[], params: any): ATMLocation[] {
    let filtered = [...atms];

    if (params.city) {
      filtered = filtered.filter(atm => 
        atm.location.city.toLowerCase().includes(params.city.toLowerCase())
      );
    }

    if (params.state) {
      filtered = filtered.filter(atm => 
        atm.location.state.toLowerCase().includes(params.state.toLowerCase())
      );
    }

    if (params.bankName) {
      filtered = filtered.filter(atm => 
        atm.bankName.toLowerCase().includes(params.bankName.toLowerCase())
      );
    }

    if (params.atmType) {
      filtered = filtered.filter(atm => atm.atmType === params.atmType);
    }

    if (params.operationalStatus) {
      filtered = filtered.filter(atm => atm.contactInfo.operationalStatus === params.operationalStatus);
    }

    if (params.accessibleOnly) {
      filtered = filtered.filter(atm => atm.contactInfo.accessibility);
    }

    if (params.service) {
      filtered = filtered.filter(atm => 
        atm.contactInfo.services.some(service => 
          service.toLowerCase().includes(params.service.toLowerCase())
        )
      );
    }

    if (params.bounds) {
      filtered = filtered.filter(atm => {
        const { latitude, longitude } = atm.location;
        return latitude <= params.bounds.north &&
               latitude >= params.bounds.south &&
               longitude <= params.bounds.east &&
               longitude >= params.bounds.west;
      });
    }

    // Location-based filtering
    if (params.lat !== undefined && params.lng !== undefined) {
      const radius = params.radius || 5; // Default 5km radius for ATMs
      filtered = filtered.filter(atm => {
        const distance = this.calculateDistance(
          params.lat, params.lng,
          atm.location.latitude, atm.location.longitude
        );
        return distance <= radius;
      }).sort((a, b) => {
        const distanceA = this.calculateDistance(params.lat, params.lng, a.location.latitude, a.location.longitude);
        const distanceB = this.calculateDistance(params.lat, params.lng, b.location.latitude, b.location.longitude);
        return distanceA - distanceB;
      });
    }

    // Apply pagination
    const page = params.page || 1;
    const limit = params.limit || 50;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return filtered.slice(startIndex, endIndex);
  }

  // Calculate distance between two coordinates (Haversine formula)
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Validate POI data integrity
  public validateData(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate banks
    if (!Array.isArray(this.offlineData.banks)) {
      errors.push('Banks data is not an array');
    } else {
      this.offlineData.banks.forEach((bank, index) => {
        if (!bank.id) errors.push(`Bank at index ${index} missing ID`);
        if (!bank.name) errors.push(`Bank at index ${index} missing name`);
        if (!bank.location) errors.push(`Bank at index ${index} missing location`);
        if (!bank.contactInfo) errors.push(`Bank at index ${index} missing contact info`);
      });
    }

    // Validate police stations
    if (!Array.isArray(this.offlineData.policeStations)) {
      errors.push('Police stations data is not an array');
    } else {
      this.offlineData.policeStations.forEach((station, index) => {
        if (!station.id) errors.push(`Police station at index ${index} missing ID`);
        if (!station.name) errors.push(`Police station at index ${index} missing name`);
        if (!station.location) errors.push(`Police station at index ${index} missing location`);
        if (!station.contactInfo) errors.push(`Police station at index ${index} missing contact info`);
      });
    }

    // Validate ATMs
    if (!Array.isArray(this.offlineData.atms)) {
      errors.push('ATMs data is not an array');
    } else {
      this.offlineData.atms.forEach((atm, index) => {
        if (!atm.id) errors.push(`ATM at index ${index} missing ID`);
        if (!atm.bankName) errors.push(`ATM at index ${index} missing bank name`);
        if (!atm.location) errors.push(`ATM at index ${index} missing location`);
        if (!atm.contactInfo) errors.push(`ATM at index ${index} missing contact info`);
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Get service statistics
  public getStats() {
    return {
      isOnline: this.isOnline,
      dataSource: this.offlineData.dataSource,
      lastUpdated: this.offlineData.lastUpdated,
      counts: {
        banks: this.offlineData.banks.length,
        policeStations: this.offlineData.policeStations.length,
        atms: this.offlineData.atms.length,
      },
      validation: this.validateData(),
    };
  }

  // Clear all cached data
  public clearCache(): void {
    this.offlineData = {
      banks: [],
      policeStations: [],
      atms: [],
      lastUpdated: new Date(),
      dataSource: 'cleared',
    };
  }

  // Refresh all data from APIs
  public async refreshAllData(): Promise<void> {
    if (!this.isOnline) {
      throw new Error('Cannot refresh data while offline');
    }

    try {
      const [banksResponse, policeResponse, atmsResponse] = await Promise.all([
        this.fetchWithFallback('/api/poi/banks', {}),
        this.fetchWithFallback('/api/poi/police', {}),
        this.fetchWithFallback('/api/poi/atms', {}),
      ]);

      this.offlineData = {
        banks: banksResponse.success ? banksResponse.data : this.offlineData.banks,
        policeStations: policeResponse.success ? policeResponse.data : this.offlineData.policeStations,
        atms: atmsResponse.success ? atmsResponse.data : this.offlineData.atms,
        lastUpdated: new Date(),
        dataSource: 'api-refresh',
      };

      console.log('POI Service: All data refreshed successfully');
    } catch (error) {
      console.error('POI Service: Error refreshing data:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const poiService = POIService.getInstance();

// Export utility functions
export const getPOIService = () => POIService.getInstance();

export default poiService;