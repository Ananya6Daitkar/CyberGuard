import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { mockBanks, getBanksByCity, getBanksByType, getBanksByState, searchBanksByName, BankLocation } from '../../../../../../data/mockBanks';
import { BankType } from '@/types/poi';

// Cache for banks data
let banksCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

interface BanksQueryParams {
  page?: number;
  limit?: number;
  city?: string;
  state?: string;
  bankType?: BankType;
  search?: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

function validateBankData(bank: BankLocation): boolean {
  return !!(
    bank.id &&
    bank.name &&
    bank.location &&
    bank.location.latitude &&
    bank.location.longitude &&
    bank.contactInfo &&
    bank.contactInfo.phone &&
    bank.contactInfo.address &&
    bank.bankType
  );
}

function filterBanksByBounds(banks: BankLocation[], bounds?: {
  north: number;
  south: number;
  east: number;
  west: number;
}) {
  if (!bounds) return banks;
  
  return banks.filter(bank => {
    const { latitude, longitude } = bank.location;
    return latitude <= bounds.north &&
           latitude >= bounds.south &&
           longitude <= bounds.east &&
           longitude >= bounds.west;
  });
}

function paginateResults(banks: BankLocation[], page: number = 1, limit: number = 50) {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  
  return {
    data: banks.slice(startIndex, endIndex),
    pagination: {
      page,
      limit,
      total: banks.length,
      totalPages: Math.ceil(banks.length / limit),
      hasNext: endIndex < banks.length,
      hasPrev: page > 1
    }
  };
}

async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const queryParams: BanksQueryParams = {
      page: parseInt(searchParams.get('page') || '1'),
      limit: Math.min(parseInt(searchParams.get('limit') || '50'), 100), // Max 100 per page
      city: searchParams.get('city') || undefined,
      state: searchParams.get('state') || undefined,
      bankType: (searchParams.get('bankType') as BankType) || undefined,
      search: searchParams.get('search') || undefined,
      bounds: searchParams.get('bounds') ? JSON.parse(searchParams.get('bounds')!) : undefined
    };
    
    const cacheKey = `banks_${JSON.stringify(queryParams)}`;
    const now = Date.now();
    
    // Check cache
    if (banksCache && banksCache.cacheKey === cacheKey && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        ...banksCache.data,
        cached: true
      });
    }

    let filteredBanks = [...mockBanks];

    // Validate all bank data
    filteredBanks = filteredBanks.filter(validateBankData);

    // Apply filters
    if (queryParams.city) {
      filteredBanks = getBanksByCity(filteredBanks, queryParams.city);
    }

    if (queryParams.state) {
      filteredBanks = getBanksByState(filteredBanks, queryParams.state);
    }

    if (queryParams.bankType) {
      filteredBanks = getBanksByType(filteredBanks, queryParams.bankType);
    }

    if (queryParams.search) {
      filteredBanks = searchBanksByName(filteredBanks, queryParams.search);
    }

    // Filter by map bounds if provided
    if (queryParams.bounds) {
      filteredBanks = filterBanksByBounds(filteredBanks, queryParams.bounds);
    }

    // Paginate results
    const paginatedResult = paginateResults(
      filteredBanks, 
      queryParams.page, 
      queryParams.limit
    );

    // Prepare response data
    const responseData = {
      data: paginatedResult.data,
      pagination: paginatedResult.pagination,
      summary: {
        totalBanks: filteredBanks.length,
        bankTypeDistribution: filteredBanks.reduce((acc, bank) => {
          acc[bank.bankType] = (acc[bank.bankType] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        cityDistribution: filteredBanks.reduce((acc, bank) => {
          acc[bank.location.city] = (acc[bank.location.city] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        stateDistribution: filteredBanks.reduce((acc, bank) => {
          acc[bank.location.state] = (acc[bank.location.state] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      },
      filters: queryParams,
      lastUpdated: new Date().toISOString()
    };

    // Update cache
    banksCache = {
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
    console.error('Banks API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to fetch banks data',
        error: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };