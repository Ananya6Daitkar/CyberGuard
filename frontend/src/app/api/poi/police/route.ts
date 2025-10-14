import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { 
  mockPoliceStations, 
  getPoliceStationsByCity, 
  getPoliceStationsByType, 
  getPoliceStationsByState, 
  searchPoliceStationsByName,
  getEmergencyContacts,
  PoliceStation 
} from '../../../../../../data/mockPoliceStations';
import { PoliceStationType } from '@/types/poi';

// Cache for police stations data
let policeCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

interface PoliceQueryParams {
  page?: number;
  limit?: number;
  city?: string;
  state?: string;
  stationType?: PoliceStationType;
  jurisdiction?: string;
  search?: string;
  emergencyOnly?: boolean;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

function validatePoliceStationData(station: PoliceStation): boolean {
  return !!(
    station.id &&
    station.name &&
    station.location &&
    station.location.latitude &&
    station.location.longitude &&
    station.contactInfo &&
    station.contactInfo.phone &&
    station.contactInfo.emergencyNumber &&
    station.contactInfo.address &&
    station.contactInfo.jurisdiction &&
    station.stationType
  );
}

function validateEmergencyContact(emergencyNumber: string): boolean {
  // Validate emergency numbers (should be 3-4 digits)
  const emergencyPattern = /^(100|1[0-9]{2,3})$/;
  return emergencyPattern.test(emergencyNumber);
}

function filterPoliceStationsByBounds(stations: PoliceStation[], bounds?: {
  north: number;
  south: number;
  east: number;
  west: number;
}) {
  if (!bounds) return stations;
  
  return stations.filter(station => {
    const { latitude, longitude } = station.location;
    return latitude <= bounds.north &&
           latitude >= bounds.south &&
           longitude <= bounds.east &&
           longitude >= bounds.west;
  });
}

function filterByJurisdiction(stations: PoliceStation[], jurisdiction: string) {
  return stations.filter(station => 
    station.contactInfo.jurisdiction.toLowerCase().includes(jurisdiction.toLowerCase())
  );
}

function searchByLocationProximity(stations: PoliceStation[], lat: number, lng: number, radiusKm: number = 10) {
  return stations.filter(station => {
    const distance = calculateDistance(
      lat, lng,
      station.location.latitude, 
      station.location.longitude
    );
    return distance <= radiusKm;
  }).sort((a, b) => {
    const distanceA = calculateDistance(lat, lng, a.location.latitude, a.location.longitude);
    const distanceB = calculateDistance(lat, lng, b.location.latitude, b.location.longitude);
    return distanceA - distanceB;
  });
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function paginateResults(stations: PoliceStation[], page: number = 1, limit: number = 50) {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  
  return {
    data: stations.slice(startIndex, endIndex),
    pagination: {
      page,
      limit,
      total: stations.length,
      totalPages: Math.ceil(stations.length / limit),
      hasNext: endIndex < stations.length,
      hasPrev: page > 1
    }
  };
}

async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const queryParams: PoliceQueryParams = {
      page: parseInt(searchParams.get('page') || '1'),
      limit: Math.min(parseInt(searchParams.get('limit') || '50'), 100), // Max 100 per page
      city: searchParams.get('city') || undefined,
      state: searchParams.get('state') || undefined,
      stationType: (searchParams.get('stationType') as PoliceStationType) || undefined,
      jurisdiction: searchParams.get('jurisdiction') || undefined,
      search: searchParams.get('search') || undefined,
      emergencyOnly: searchParams.get('emergencyOnly') === 'true',
      bounds: searchParams.get('bounds') ? JSON.parse(searchParams.get('bounds')!) : undefined
    };
    
    // Location-based search parameters
    const lat = searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : undefined;
    const lng = searchParams.get('lng') ? parseFloat(searchParams.get('lng')!) : undefined;
    const radius = searchParams.get('radius') ? parseFloat(searchParams.get('radius')!) : 10;
    
    const cacheKey = `police_${JSON.stringify(queryParams)}_${lat}_${lng}_${radius}`;
    const now = Date.now();
    
    // Check cache
    if (policeCache && policeCache.cacheKey === cacheKey && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        ...policeCache.data,
        cached: true
      });
    }

    let filteredStations = [...mockPoliceStations];

    // Validate all police station data
    filteredStations = filteredStations.filter(validatePoliceStationData);

    // Validate emergency contacts
    filteredStations = filteredStations.filter(station => 
      validateEmergencyContact(station.contactInfo.emergencyNumber)
    );

    // Apply filters
    if (queryParams.city) {
      filteredStations = getPoliceStationsByCity(filteredStations, queryParams.city);
    }

    if (queryParams.state) {
      filteredStations = getPoliceStationsByState(filteredStations, queryParams.state);
    }

    if (queryParams.stationType) {
      filteredStations = getPoliceStationsByType(filteredStations, queryParams.stationType);
    }

    if (queryParams.jurisdiction) {
      filteredStations = filterByJurisdiction(filteredStations, queryParams.jurisdiction);
    }

    if (queryParams.search) {
      filteredStations = searchPoliceStationsByName(filteredStations, queryParams.search);
    }

    // Location-based search
    if (lat !== undefined && lng !== undefined) {
      filteredStations = searchByLocationProximity(filteredStations, lat, lng, radius);
    }

    // Filter by map bounds if provided
    if (queryParams.bounds) {
      filteredStations = filterPoliceStationsByBounds(filteredStations, queryParams.bounds);
    }

    // Handle emergency-only requests
    let responseData: any;
    
    if (queryParams.emergencyOnly) {
      const emergencyContacts = getEmergencyContacts(filteredStations);
      const paginatedResult = paginateResults(
        emergencyContacts as any, 
        queryParams.page, 
        queryParams.limit
      );
      
      responseData = {
        data: paginatedResult.data,
        pagination: paginatedResult.pagination,
        summary: {
          totalStations: filteredStations.length,
          emergencyNumbers: Array.from(new Set(emergencyContacts.map(c => c.emergencyNumber))),
          jurisdictionCoverage: Array.from(new Set(emergencyContacts.map(c => c.jurisdiction))).length
        },
        filters: queryParams,
        lastUpdated: new Date().toISOString(),
        emergencyOnly: true
      };
    } else {
      // Paginate results
      const paginatedResult = paginateResults(
        filteredStations, 
        queryParams.page, 
        queryParams.limit
      );

      responseData = {
        data: paginatedResult.data,
        pagination: paginatedResult.pagination,
        summary: {
          totalStations: filteredStations.length,
          stationTypeDistribution: filteredStations.reduce((acc, station) => {
            acc[station.stationType] = (acc[station.stationType] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          cityDistribution: filteredStations.reduce((acc, station) => {
            acc[station.location.city] = (acc[station.location.city] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          stateDistribution: filteredStations.reduce((acc, station) => {
            acc[station.location.state] = (acc[station.location.state] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          emergencyNumbers: Array.from(new Set(filteredStations.map(s => s.contactInfo.emergencyNumber))),
          jurisdictionCoverage: Array.from(new Set(filteredStations.map(s => s.contactInfo.jurisdiction))).length
        },
        filters: queryParams,
        lastUpdated: new Date().toISOString(),
        emergencyOnly: false
      };
    }

    // Update cache
    policeCache = {
      cacheKey,
      data: responseData
    };
    cacheTimestamp = now;

    return NextResponse.json({
      success: true,
      ...responseData,
      cached: false
    });

  } catch (error) {
    console.error('Police stations API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to fetch police stations data',
        error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };