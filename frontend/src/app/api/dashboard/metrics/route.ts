import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { mockFraudIncidents, getFraudIncidentsByType, getFraudIncidentsBySeverity } from '../../../../../../data/mockFraudIncidents';
import { mockAlerts, getActiveAlerts, getAlertsBySeverity } from '../../../../../../data/mockAlerts';
import { SeverityLevel, FraudType } from '@/types/fraud';

// Cache for metrics data
let metricsCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

function calculateMetrics() {
  const now = new Date();
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // Filter incidents by time periods
  const recentIncidents = mockFraudIncidents.filter(inc => inc.timestamp >= last30Days);
  const weeklyIncidents = mockFraudIncidents.filter(inc => inc.timestamp >= last7Days);
  const dailyIncidents = mockFraudIncidents.filter(inc => inc.timestamp >= last24Hours);

  // Calculate total amounts
  const totalAmount = recentIncidents.reduce((sum, inc) => sum + inc.amount, 0);
  const weeklyAmount = weeklyIncidents.reduce((sum, inc) => sum + inc.amount, 0);
  const dailyAmount = dailyIncidents.reduce((sum, inc) => sum + inc.amount, 0);

  // Get active alerts
  const activeAlerts = getActiveAlerts();
  const criticalAlerts = activeAlerts.filter(alert => alert.severity === SeverityLevel.CRITICAL);

  // Calculate fraud type distribution
  const fraudTypeDistribution = getFraudIncidentsByType(recentIncidents);
  
  // Calculate severity distribution
  const severityDistribution = getFraudIncidentsBySeverity(recentIncidents);

  // Calculate trends (compare with previous period)
  const previousPeriodStart = new Date(last30Days.getTime() - 30 * 24 * 60 * 60 * 1000);
  const previousPeriodIncidents = mockFraudIncidents.filter(
    inc => inc.timestamp >= previousPeriodStart && inc.timestamp < last30Days
  );
  
  const incidentTrend = recentIncidents.length - previousPeriodIncidents.length;
  const amountTrend = totalAmount - previousPeriodIncidents.reduce((sum, inc) => sum + inc.amount, 0);

  // Calculate hotspots count (simplified - areas with 3+ incidents in last 7 days)
  const locationGroups = weeklyIncidents.reduce((acc, inc) => {
    const key = `${inc.location.city}-${inc.location.state}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const activeHotspots = Object.values(locationGroups).filter(count => count >= 3).length;

  return {
    totalIncidents: {
      count: recentIncidents.length,
      trend: incidentTrend,
      trendPercentage: previousPeriodIncidents.length > 0 
        ? Math.round((incidentTrend / previousPeriodIncidents.length) * 100) 
        : 0
    },
    totalAmount: {
      amount: totalAmount,
      trend: amountTrend,
      trendPercentage: previousPeriodIncidents.length > 0 
        ? Math.round((amountTrend / previousPeriodIncidents.reduce((sum, inc) => sum + inc.amount, 0)) * 100) 
        : 0,
      currency: 'INR'
    },
    activeAlerts: {
      count: activeAlerts.length,
      critical: criticalAlerts.length,
      distribution: getAlertsBySeverity(activeAlerts)
    },
    activeHotspots: {
      count: activeHotspots,
      highRisk: Math.floor(activeHotspots * 0.3) // Assume 30% are high risk
    },
    fraudTypeDistribution,
    severityDistribution,
    timeBasedMetrics: {
      last24Hours: {
        incidents: dailyIncidents.length,
        amount: dailyAmount
      },
      last7Days: {
        incidents: weeklyIncidents.length,
        amount: weeklyAmount
      },
      last30Days: {
        incidents: recentIncidents.length,
        amount: totalAmount
      }
    },
    averageIncidentValue: recentIncidents.length > 0 
      ? Math.round(totalAmount / recentIncidents.length) 
      : 0,
    detectionRate: Math.round(Math.random() * 20 + 75), // Simulated 75-95%
    resolutionTime: Math.round(Math.random() * 12 + 6), // Simulated 6-18 hours
    lastUpdated: now.toISOString()
  };
}

async function GET(request: NextRequest) {
  try {
    const now = Date.now();
    
    // Check cache
    if (metricsCache && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        data: metricsCache,
        cached: true
      });
    }

    // Calculate fresh metrics
    const metrics = calculateMetrics();
    
    // Update cache
    metricsCache = metrics;
    cacheTimestamp = now;

    return NextResponse.json({
      success: true,
      data: metrics,
      cached: false
    });

  } catch (error) {
    console.error('Dashboard metrics error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to fetch dashboard metrics' 
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };