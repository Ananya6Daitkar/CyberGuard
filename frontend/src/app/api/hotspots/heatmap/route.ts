import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { mockFraudIncidents } from '../../../../../../data/mockFraudIncidents';
import { mockHotspots } from '../../../../../../data/mockHotspots';
import { FraudType, SeverityLevel, RiskLevel } from '@/types/fraud';

// Cache for heatmap data
let heatmapCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

interface HeatmapPoint {
  lat: number;
  lng: number;
  intensity: number;
  weight?: number;
  radius?: number;
  metadata?: any;
}

function generateIncidentHeatmap(
  incidents: any[],
  options: {
    weightBy?: 'count' | 'amount' | 'severity';
    maxIntensity?: number;
    minRadius?: number;
    maxRadius?: number;
  } = {}
): HeatmapPoint[] {
  const {
    weightBy = 'count',
    maxIntensity = 1.0,
    minRadius = 500,
    maxRadius = 2000
  } = options;

  // Group incidents by location (with some clustering)
  const locationGroups = new Map<string, any[]>();
  const clusterRadius = 0.01; // ~1km clustering

  incidents.forEach(incident => {
    const clusterKey = `${Math.round(incident.location.latitude / clusterRadius) * clusterRadius}_${Math.round(incident.location.longitude / clusterRadius) * clusterRadius}`;
    
    if (!locationGroups.has(clusterKey)) {
      locationGroups.set(clusterKey, []);
    }
    locationGroups.get(clusterKey)!.push(incident);
  });

  // Convert groups to heatmap points
  const heatmapPoints: HeatmapPoint[] = [];
  const maxWeight = Math.max(...Array.from(locationGroups.values()).map(group => {
    switch (weightBy) {
      case 'amount':
        return group.reduce((sum, inc) => sum + inc.amount, 0);
      case 'severity':
        return group.reduce((sum, inc) => {
          const severityWeight: Record<string, number> = {
            [SeverityLevel.LOW]: 1,
            [SeverityLevel.MEDIUM]: 2,
            [SeverityLevel.HIGH]: 3,
            [SeverityLevel.CRITICAL]: 4
          };
          return sum + (severityWeight[inc.severity] || 0);
        }, 0);
      case 'count':
      default:
        return group.length;
    }
  }));

  locationGroups.forEach((group, clusterKey) => {
    const [lat, lng] = clusterKey.split('_').map(Number);
    
    // Calculate center of cluster
    const centerLat = group.reduce((sum, inc) => sum + inc.location.latitude, 0) / group.length;
    const centerLng = group.reduce((sum, inc) => sum + inc.location.longitude, 0) / group.length;

    let weight: number;
    switch (weightBy) {
      case 'amount':
        weight = group.reduce((sum, inc) => sum + inc.amount, 0);
        break;
      case 'severity':
        weight = group.reduce((sum, inc) => {
          const severityWeight: Record<string, number> = {
            [SeverityLevel.LOW]: 1,
            [SeverityLevel.MEDIUM]: 2,
            [SeverityLevel.HIGH]: 3,
            [SeverityLevel.CRITICAL]: 4
          };
          return sum + (severityWeight[inc.severity] || 0);
        }, 0);
        break;
      case 'count':
      default:
        weight = group.length;
        break;
    }

    const intensity = Math.min(maxIntensity, (weight / maxWeight) * maxIntensity);
    const radius = minRadius + ((weight / maxWeight) * (maxRadius - minRadius));

    heatmapPoints.push({
      lat: centerLat,
      lng: centerLng,
      intensity,
      weight,
      radius,
      metadata: {
        incidentCount: group.length,
        totalAmount: group.reduce((sum, inc) => sum + inc.amount, 0),
        dominantType: group.reduce((acc, inc) => {
          acc[inc.type] = (acc[inc.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        averageSeverity: group.reduce((sum, inc) => {
          const severityValue: Record<string, number> = {
            [SeverityLevel.LOW]: 1,
            [SeverityLevel.MEDIUM]: 2,
            [SeverityLevel.HIGH]: 3,
            [SeverityLevel.CRITICAL]: 4
          };
          return sum + (severityValue[inc.severity] || 0);
        }, 0) / group.length
      }
    });
  });

  return heatmapPoints.sort((a, b) => b.intensity - a.intensity);
}

function generateHotspotHeatmap(hotspots: any[]): HeatmapPoint[] {
  const maxIncidents = Math.max(...hotspots.map(h => h.incidentCount));
  
  return hotspots.map(hotspot => {
    const riskWeight: Record<string, number> = {
      [RiskLevel.LOW]: 0.25,
      [RiskLevel.MEDIUM]: 0.5,
      [RiskLevel.HIGH]: 0.75,
      [RiskLevel.CRITICAL]: 1.0
    };

    const intensity = riskWeight[hotspot.riskLevel] || 0;
    const weight = hotspot.incidentCount;
    const radius = hotspot.radius * 1000; // Convert to meters

    return {
      lat: hotspot.location.latitude,
      lng: hotspot.location.longitude,
      intensity,
      weight,
      radius,
      metadata: {
        hotspotId: hotspot.id,
        name: hotspot.name,
        riskLevel: hotspot.riskLevel,
        incidentCount: hotspot.incidentCount,
        totalAmount: hotspot.totalAmount,
        dominantFraudType: hotspot.dominantFraudType,
        trendDirection: hotspot.trendDirection
      }
    };
  });
}

async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const type = searchParams.get('type') || 'incidents'; // 'incidents' or 'hotspots'
    const weightBy = searchParams.get('weightBy') || 'count'; // 'count', 'amount', 'severity'
    const timeRange = searchParams.get('timeRange') || '30days'; // '7days', '30days', '6months', '12months'
    const fraudType = searchParams.get('fraudType'); // Filter by fraud type
    const severity = searchParams.get('severity'); // Filter by severity
    const bounds = searchParams.get('bounds') ? JSON.parse(searchParams.get('bounds')!) : null;

    const cacheKey = `heatmap_${type}_${weightBy}_${timeRange}_${fraudType}_${severity}_${JSON.stringify(bounds)}`;
    const now = Date.now();
    
    // Check cache
    if (heatmapCache && heatmapCache.cacheKey === cacheKey && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        data: heatmapCache.data,
        cached: true
      });
    }

    // Validate parameters
    if (!['incidents', 'hotspots'].includes(type)) {
      return NextResponse.json(
        { success: false, message: 'Invalid type. Must be "incidents" or "hotspots"' },
        { status: 400 }
      );
    }

    if (!['count', 'amount', 'severity'].includes(weightBy)) {
      return NextResponse.json(
        { success: false, message: 'Invalid weightBy. Must be "count", "amount", or "severity"' },
        { status: 400 }
      );
    }

    let heatmapData: HeatmapPoint[] = [];
    let summary: any = {};

    if (type === 'incidents') {
      // Filter incidents by time range
      const now = new Date();
      let startDate: Date;
      
      switch (timeRange) {
        case '7days':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30days':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '6months':
          startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
          break;
        case '12months':
          startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          break;
        default:
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }

      let filteredIncidents = mockFraudIncidents.filter(inc => inc.timestamp >= startDate);

      // Apply additional filters
      if (fraudType && Object.values(FraudType).includes(fraudType as FraudType)) {
        filteredIncidents = filteredIncidents.filter(inc => inc.type === fraudType);
      }

      if (severity && Object.values(SeverityLevel).includes(severity as SeverityLevel)) {
        filteredIncidents = filteredIncidents.filter(inc => inc.severity === severity);
      }

      // Filter by bounds if provided
      if (bounds) {
        filteredIncidents = filteredIncidents.filter(inc => {
          const { latitude, longitude } = inc.location;
          return latitude <= bounds.north &&
                 latitude >= bounds.south &&
                 longitude <= bounds.east &&
                 longitude >= bounds.west;
        });
      }

      heatmapData = generateIncidentHeatmap(filteredIncidents, {
        weightBy: weightBy as 'count' | 'amount' | 'severity'
      });

      summary = {
        totalIncidents: filteredIncidents.length,
        totalAmount: filteredIncidents.reduce((sum, inc) => sum + inc.amount, 0),
        averageAmount: filteredIncidents.length > 0 
          ? Math.round(filteredIncidents.reduce((sum, inc) => sum + inc.amount, 0) / filteredIncidents.length)
          : 0,
        typeDistribution: filteredIncidents.reduce((acc, inc) => {
          acc[inc.type] = (acc[inc.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        severityDistribution: filteredIncidents.reduce((acc, inc) => {
          acc[inc.severity] = (acc[inc.severity] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      };

    } else if (type === 'hotspots') {
      let filteredHotspots = [...mockHotspots];

      // Filter by bounds if provided
      if (bounds) {
        filteredHotspots = filteredHotspots.filter(hotspot => {
          const { latitude, longitude } = hotspot.location;
          return latitude <= bounds.north &&
                 latitude >= bounds.south &&
                 longitude <= bounds.east &&
                 longitude >= bounds.west;
        });
      }

      heatmapData = generateHotspotHeatmap(filteredHotspots);

      summary = {
        totalHotspots: filteredHotspots.length,
        activeHotspots: filteredHotspots.filter(h => h.isActive).length,
        riskDistribution: filteredHotspots.reduce((acc, hotspot) => {
          acc[hotspot.riskLevel] = (acc[hotspot.riskLevel] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        totalIncidents: filteredHotspots.reduce((sum, h) => sum + h.incidentCount, 0),
        totalAmount: filteredHotspots.reduce((sum, h) => sum + h.totalAmount, 0)
      };
    }

    const responseData = {
      type,
      heatmapData,
      summary,
      configuration: {
        weightBy,
        timeRange,
        filters: {
          fraudType,
          severity,
          bounds
        }
      },
      lastUpdated: new Date().toISOString()
    };

    // Update cache
    heatmapCache = {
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
    console.error('Heatmap data error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to generate heatmap data' 
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };