import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { 
  mockATMs, 
  getATMsByCity, 
  getATMsByBank, 
  getATMsByType, 
  getATMsByStatus,
  getATMsByState,
  getAccessibleATMs,
  searchATMsByService,
  getATMStatistics,
  ATMLocation 
} from '../../../../../../data/mockATMs';
import { OperationalStatus, ATMType } from '@/types/poi';

// Cache for ATMs data
let atmsCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

interface ATMsQueryParams {
  page?: number;
  limit?: number;
  city?: string;
  state?: string;
  bankName?: string;
  atmType?: ATMType;
  operationalStatus?: OperationalStatus;
  accessibleOnly?: boolean;
  service?: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

function validateATMData(atm: ATMLocation): boolean {
  return !!(
    atm.id &&
    atm.bankName &&
    atm.location &&
    atm.location.latitude &&
    atm.location.longitude &&
    atm.contactInfo &&
    atm.contactInfo.address &&
    atm.contactInfo.operationalStatus &&
    atm.contactInfo.services &&
    Array.isArray(atm.contactInfo.services) &&
    atm.atmType
  );
}

function validateOperationalStatus(status: string): boolean {
  return ['active', 'inactive', 'maintenance'].includes(status);
}

function filterATMsByBounds(atms: ATMLocation[], bounds?: {
  north: number;
  south: number;
  east: number;
  west: number;
}) {
  if (!bounds) return atms;
  
  return atms.filter(atm => {
    const { latitude, longitude } = atm.location;
    return latitude <= bounds.north &&
           latitude >= bounds.south &&
           longitude <= bounds.east &&
           longitude >= bounds.west;
  });
}

function searchByProximity(atms: ATMLocation[], lat: number, lng: number, radiusKm: number = 5) {
  return atms.filter(atm => {
    const distance = calculateDistance(
      lat, lng,
      atm.location.latitude, 
      atm.location.longitude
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

function updateOperationalStatus(atms: ATMLocation[]): ATMLocation[] {
  // Simulate real-time operational status updates
  return atms.map(atm => {
    // 2% chance of status change per request (simulating real-world updates)
    if (Math.random() < 0.02) {
      const statuses = [OperationalStatus.ACTIVE, OperationalStatus.INACTIVE, OperationalStatus.MAINTENANCE];
      const currentIndex = statuses.indexOf(atm.contactInfo.operationalStatus);
      
      // Bias towards 'active' status
      const newStatus = Math.random() < 0.8 ? OperationalStatus.ACTIVE : 
                       Math.random() < 0.5 ? OperationalStatus.MAINTENANCE : OperationalStatus.INACTIVE;
      
      return {
        ...atm,
        contactInfo: {
          ...atm.contactInfo,
          operationalStatus: newStatus
        }
      };
    }
    return atm;
  });
}

function paginateResults(atms: ATMLocation[], page: number = 1, limit: number = 50) {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  
  return {
    data: atms.slice(startIndex, endIndex),
    pagination: {
      page,
      limit,
      total: atms.length,
      totalPages: Math.ceil(atms.length / limit),
      hasNext: endIndex < atms.length,
      hasPrev: page > 1
    }
  };
}

async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const queryParams: ATMsQueryParams = {
      page: parseInt(searchParams.get('page') || '1'),
      limit: Math.min(parseInt(searchParams.get('limit') || '50'), 100), // Max 100 per page
      city: searchParams.get('city') || undefined,
      state: searchParams.get('state') || undefined,
      bankName: searchParams.get('bankName') || undefined,
      atmType: (searchParams.get('atmType') as ATMType) || undefined,
      operationalStatus: (searchParams.get('operationalStatus') as OperationalStatus) || undefined,
      accessibleOnly: searchParams.get('accessibleOnly') === 'true',
      service: searchParams.get('service') || undefined,
      bounds: searchParams.get('bounds') ? JSON.parse(searchParams.get('bounds')!) : undefined
    };
    
    // Location-based search parameters
    const lat = searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : undefined;
    const lng = searchParams.get('lng') ? parseFloat(searchParams.get('lng')!) : undefined;
    const radius = searchParams.get('radius') ? parseFloat(searchParams.get('radius')!) : 5;
    
    const cacheKey = `atms_${JSON.stringify(queryParams)}_${lat}_${lng}_${radius}`;
    const now = Date.now();
    
    // Check cache (shorter cache for ATMs due to operational status updates)
    if (atmsCache && atmsCache.cacheKey === cacheKey && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        ...atmsCache.data,
        cached: true
      });
    }

    let filteredATMs = [...mockATMs];

    // Validate all ATM data
    filteredATMs = filteredATMs.filter(validateATMData);

    // Validate operational status
    filteredATMs = filteredATMs.filter(atm => 
      validateOperationalStatus(atm.contactInfo.operationalStatus)
    );

    // Update operational status (simulate real-time updates)
    filteredATMs = updateOperationalStatus(filteredATMs);

    // Apply filters
    if (queryParams.city) {
      filteredATMs = getATMsByCity(filteredATMs, queryParams.city);
    }

    if (queryParams.state) {
      filteredATMs = getATMsByState(filteredATMs, queryParams.state);
    }

    if (queryParams.bankName) {
      filteredATMs = getATMsByBank(filteredATMs, queryParams.bankName);
    }

    if (queryParams.atmType) {
      filteredATMs = getATMsByType(filteredATMs, queryParams.atmType);
    }

    if (queryParams.operationalStatus) {
      filteredATMs = getATMsByStatus(filteredATMs, queryParams.operationalStatus);
    }

    if (queryParams.accessibleOnly) {
      filteredATMs = getAccessibleATMs(filteredATMs);
    }

    if (queryParams.service) {
      filteredATMs = searchATMsByService(filteredATMs, queryParams.service);
    }

    // Location-based search (proximity-based search functionality)
    if (lat !== undefined && lng !== undefined) {
      filteredATMs = searchByProximity(filteredATMs, lat, lng, radius);
    }

    // Filter by map bounds if provided
    if (queryParams.bounds) {
      filteredATMs = filterATMsByBounds(filteredATMs, queryParams.bounds);
    }

    // Paginate results
    const paginatedResult = paginateResults(
      filteredATMs, 
      queryParams.page, 
      queryParams.limit
    );

    // Get statistics
    const statistics = getATMStatistics(filteredATMs);

    // Prepare response data
    const responseData = {
      data: paginatedResult.data,
      pagination: paginatedResult.pagination,
      summary: {
        totalATMs: filteredATMs.length,
        statistics,
        bankDistribution: filteredATMs.reduce((acc, atm) => {
          acc[atm.bankName] = (acc[atm.bankName] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        typeDistribution: filteredATMs.reduce((acc, atm) => {
          acc[atm.atmType] = (acc[atm.atmType] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        statusDistribution: filteredATMs.reduce((acc, atm) => {
          acc[atm.contactInfo.operationalStatus] = (acc[atm.contactInfo.operationalStatus] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        cityDistribution: filteredATMs.reduce((acc, atm) => {
          acc[atm.location.city] = (acc[atm.location.city] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        stateDistribution: filteredATMs.reduce((acc, atm) => {
          acc[atm.location.state] = (acc[atm.location.state] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        accessibleCount: filteredATMs.filter(atm => atm.contactInfo.accessibility).length,
        availableServices: Array.from(new Set(filteredATMs.flatMap(atm => atm.contactInfo.services))).sort()
      },
      filters: queryParams,
      lastUpdated: new Date().toISOString(),
      realTimeUpdates: true
    };

    // Update cache
    atmsCache = {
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
    console.error('ATMs API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to fetch ATMs data',
        error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };