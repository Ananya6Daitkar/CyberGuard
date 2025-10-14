import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { mockHotspots } from '../../../../../../data/mockHotspots';
import { mockFraudIncidents } from '../../../../../../data/mockFraudIncidents';

// Calculate distance between two points using Haversine formula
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

function getIncidentsInHotspot(hotspot: any) {
  return mockFraudIncidents.filter(incident => {
    const distance = calculateDistance(
      hotspot.location.latitude,
      hotspot.location.longitude,
      incident.location.latitude,
      incident.location.longitude
    );
    return distance <= hotspot.radius;
  });
}

function calculateHotspotAnalytics(hotspot: any, incidents: any[]) {
  const now = new Date();
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const recentIncidents = incidents.filter(inc => inc.timestamp >= last7Days);
  const monthlyIncidents = incidents.filter(inc => inc.timestamp >= last30Days);

  // Time-based analysis
  const hourlyDistribution = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    count: incidents.filter(inc => inc.timestamp.getHours() === hour).length
  }));

  const dailyDistribution = Array.from({ length: 7 }, (_, day) => ({
    day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day],
    count: incidents.filter(inc => inc.timestamp.getDay() === day).length
  }));

  // Monthly trend
  const monthlyTrend = incidents.reduce((acc, inc) => {
    const monthKey = `${inc.timestamp.getFullYear()}-${(inc.timestamp.getMonth() + 1).toString().padStart(2, '0')}`;
    if (!acc[monthKey]) {
      acc[monthKey] = { month: monthKey, count: 0, amount: 0 };
    }
    acc[monthKey].count += 1;
    acc[monthKey].amount += inc.amount;
    return acc;
  }, {} as Record<string, { month: string; count: number; amount: number }>);

  // Risk factors
  const riskFactors = {
    highValueTransactions: incidents.filter(inc => inc.amount > 50000).length,
    repeatedTargets: new Set(incidents.map(inc => inc.victimId)).size < incidents.length * 0.8,
    multipleDevices: new Set(incidents.map(inc => inc.deviceInfo)).size,
    suspiciousIPs: new Set(incidents.map(inc => inc.ipAddress)).size,
    nightTimeActivity: incidents.filter(inc => {
      const hour = inc.timestamp.getHours();
      return hour >= 22 || hour <= 6;
    }).length
  };

  return {
    timeAnalysis: {
      hourlyDistribution,
      dailyDistribution,
      monthlyTrend: Object.values(monthlyTrend).sort((a: any, b: any) => a.month.localeCompare(b.month)),
      peakHour: hourlyDistribution.reduce((max: any, curr: any) => curr.count > max.count ? curr : max).hour,
      peakDay: dailyDistribution.reduce((max: any, curr: any) => curr.count > max.count ? curr : max).day
    },
    recentActivity: {
      last7Days: recentIncidents.length,
      last30Days: monthlyIncidents.length,
      trend: recentIncidents.length > (monthlyIncidents.length - recentIncidents.length) ? 'INCREASING' : 'DECREASING'
    },
    riskFactors,
    riskScore: Math.min(100, Math.round(
      (incidents.length * 2) +
      (riskFactors.highValueTransactions * 5) +
      (riskFactors.repeatedTargets ? 10 : 0) +
      (riskFactors.nightTimeActivity * 2)
    ))
  };
}

async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const hotspotId = searchParams.get('id');

    if (!hotspotId) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Hotspot ID is required' 
        },
        { status: 400 }
      );
    }

    // Find the hotspot
    const hotspot = mockHotspots.find(h => h.id === hotspotId);

    if (!hotspot) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Hotspot not found' 
        },
        { status: 404 }
      );
    }

    // Get incidents within this hotspot
    const incidents = getIncidentsInHotspot(hotspot);

    // Calculate detailed analytics
    const analytics = calculateHotspotAnalytics(hotspot, incidents);

    // Get recent incidents (last 10)
    const recentIncidents = incidents
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 10)
      .map(inc => ({
        id: inc.id,
        type: inc.type,
        severity: inc.severity,
        amount: inc.amount,
        timestamp: inc.timestamp,
        description: inc.description,
        status: inc.status,
        distance: calculateDistance(
          hotspot.location.latitude,
          hotspot.location.longitude,
          inc.location.latitude,
          inc.location.longitude
        )
      }));

    // Find nearby hotspots (within 10km)
    const nearbyHotspots = mockHotspots
      .filter(h => h.id !== hotspot.id)
      .map(h => ({
        ...h,
        distance: calculateDistance(
          hotspot.location.latitude,
          hotspot.location.longitude,
          h.location.latitude,
          h.location.longitude
        )
      }))
      .filter(h => h.distance <= 10)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);

    const responseData = {
      hotspot: {
        ...hotspot,
        // Add computed fields
        incidentsPerDay: incidents.length > 0 
          ? Math.round(incidents.length / Math.max(1, (Date.now() - hotspot.timeRange.startDate.getTime()) / (1000 * 60 * 60 * 24)))
          : 0,
        averageDailyLoss: incidents.length > 0
          ? Math.round(hotspot.totalAmount / Math.max(1, (Date.now() - hotspot.timeRange.startDate.getTime()) / (1000 * 60 * 60 * 24)))
          : 0
      },
      incidents: {
        total: incidents.length,
        recent: recentIncidents,
        byType: incidents.reduce((acc, inc) => {
          acc[inc.type] = (acc[inc.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        bySeverity: incidents.reduce((acc, inc) => {
          acc[inc.severity] = (acc[inc.severity] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      },
      analytics,
      nearbyHotspots: nearbyHotspots.map(h => ({
        id: h.id,
        name: h.name,
        riskLevel: h.riskLevel,
        incidentCount: h.incidentCount,
        distance: Math.round(h.distance * 100) / 100, // Round to 2 decimal places
        location: h.location
      })),
      recommendations: [
        incidents.length > 10 ? 'Increase monitoring frequency in this area' : null,
        analytics.riskFactors.nightTimeActivity > 5 ? 'Deploy additional night-time security measures' : null,
        analytics.riskFactors.highValueTransactions > 3 ? 'Implement enhanced verification for high-value transactions' : null,
        hotspot.trendDirection === 'INCREASING' ? 'Consider immediate intervention measures' : null,
        nearbyHotspots.length > 2 ? 'Coordinate with nearby hotspot monitoring' : null
      ].filter(Boolean),
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error('Hotspot details error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to fetch hotspot details' 
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };