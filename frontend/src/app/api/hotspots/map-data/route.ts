import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { mockHotspots, getActiveHotspots } from '../../../../../../data/mockHotspots';
import { RiskLevel } from '@/types/fraud';

// Cache for map data
let mapDataCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

function filterHotspotsByBounds(hotspots: any[], bounds?: {
  north: number;
  south: number;
  east: number;
  west: number;
}) {
  if (!bounds) return hotspots;
  
  return hotspots.filter(hotspot => {
    const { latitude, longitude } = hotspot.location;
    return latitude <= bounds.north &&
           latitude >= bounds.south &&
           longitude <= bounds.east &&
           longitude >= bounds.west;
  });
}

function generateHeatmapData(hotspots: any[]) {
  return hotspots.map(hotspot => ({
    lat: hotspot.location.latitude,
    lng: hotspot.location.longitude,
    intensity: hotspot.riskLevel === RiskLevel.CRITICAL ? 1.0 :
               hotspot.riskLevel === RiskLevel.HIGH ? 0.8 :
               hotspot.riskLevel === RiskLevel.MEDIUM ? 0.6 : 0.4,
    radius: hotspot.radius * 1000, // Convert to meters
    incidentCount: hotspot.incidentCount,
    totalAmount: hotspot.totalAmount
  }));
}

async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const riskLevel = searchParams.get('riskLevel');
    const activeOnly = searchParams.get('activeOnly') === 'true';
    const includeHeatmap = searchParams.get('includeHeatmap') === 'true';
    const minIncidents = parseInt(searchParams.get('minIncidents') || '0');
    
    // Parse bounding box for map viewport
    const bounds = searchParams.get('bounds') ? JSON.parse(searchParams.get('bounds')!) : null;
    
    const cacheKey = `mapdata_${riskLevel}_${activeOnly}_${includeHeatmap}_${minIncidents}_${JSON.stringify(bounds)}`;
    const now = Date.now();
    
    // Check cache
    if (mapDataCache && mapDataCache.cacheKey === cacheKey && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        data: mapDataCache.data,
        cached: true
      });
    }

    let filteredHotspots = [...mockHotspots];

    // Apply filters
    if (activeOnly) {
      filteredHotspots = getActiveHotspots(filteredHotspots);
    }

    if (riskLevel && Object.values(RiskLevel).includes(riskLevel as RiskLevel)) {
      filteredHotspots = filteredHotspots.filter(hotspot => hotspot.riskLevel === riskLevel);
    }

    if (minIncidents > 0) {
      filteredHotspots = filteredHotspots.filter(hotspot => hotspot.incidentCount >= minIncidents);
    }

    // Filter by map bounds if provided
    if (bounds) {
      filteredHotspots = filterHotspotsByBounds(filteredHotspots, bounds);
    }

    // Prepare map markers data
    const markers = filteredHotspots.map(hotspot => ({
      id: hotspot.id,
      name: hotspot.name,
      position: {
        lat: hotspot.location.latitude,
        lng: hotspot.location.longitude
      },
      riskLevel: hotspot.riskLevel,
      incidentCount: hotspot.incidentCount,
      totalAmount: hotspot.totalAmount,
      dominantFraudType: hotspot.dominantFraudType,
      trendDirection: hotspot.trendDirection,
      isActive: hotspot.isActive,
      radius: hotspot.radius,
      confidence: hotspot.confidence,
      lastIncidentDate: hotspot.lastIncidentDate,
      // Additional display properties
      markerSize: hotspot.riskLevel === RiskLevel.CRITICAL ? 'large' :
                  hotspot.riskLevel === RiskLevel.HIGH ? 'medium' : 'small',
      markerColor: hotspot.riskLevel === RiskLevel.CRITICAL ? '#dc2626' :
                   hotspot.riskLevel === RiskLevel.HIGH ? '#ea580c' :
                   hotspot.riskLevel === RiskLevel.MEDIUM ? '#d97706' : '#65a30d',
      zIndex: hotspot.riskLevel === RiskLevel.CRITICAL ? 1000 :
              hotspot.riskLevel === RiskLevel.HIGH ? 800 :
              hotspot.riskLevel === RiskLevel.MEDIUM ? 600 : 400
    }));

    // Prepare response data
    const responseData: any = {
      markers,
      summary: {
        totalHotspots: filteredHotspots.length,
        activeHotspots: filteredHotspots.filter(h => h.isActive).length,
        riskDistribution: filteredHotspots.reduce((acc, hotspot) => {
          acc[hotspot.riskLevel] = (acc[hotspot.riskLevel] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        totalIncidents: filteredHotspots.reduce((sum, h) => sum + h.incidentCount, 0),
        totalAmount: filteredHotspots.reduce((sum, h) => sum + h.totalAmount, 0)
      },
      filters: {
        riskLevel,
        activeOnly,
        minIncidents,
        bounds
      },
      lastUpdated: new Date().toISOString()
    };

    // Include heatmap data if requested
    if (includeHeatmap) {
      responseData.heatmapData = generateHeatmapData(filteredHotspots);
    }

    // Update cache
    mapDataCache = {
      cacheKey,
      data: responseData
    };
    cacheTimestamp = now;

    return NextResponse.json({
      success: true,
      data: responseData,
      cached: false
    });

  } catch (error) {
    console.error('Hotspots map data error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to fetch hotspots map data' 
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };