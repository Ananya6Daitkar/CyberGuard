import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/jwt-middleware';
import { mockAlerts, getRecentAlerts, getActiveAlerts } from '../../../../../../data/mockAlerts';
import { AlertStatus, SeverityLevel } from '@/types/fraud';

// Cache for recent alerts data
let alertsCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes (shorter cache for real-time feel)

// Simulate real-time alert updates
let lastAlertUpdate = Date.now();
const ALERT_UPDATE_INTERVAL = 30 * 1000; // 30 seconds

function simulateRealTimeUpdates() {
  const now = Date.now();
  
  if (now - lastAlertUpdate > ALERT_UPDATE_INTERVAL) {
    // Simulate new alert or status change
    const shouldAddNewAlert = Math.random() < 0.1; // 10% chance
    const shouldUpdateStatus = Math.random() < 0.3; // 30% chance
    
    if (shouldAddNewAlert) {
      // This would normally come from the alert generation system
      console.log('Simulated: New alert generated');
    }
    
    if (shouldUpdateStatus) {
      // This would normally update alert status in database
      console.log('Simulated: Alert status updated');
    }
    
    lastAlertUpdate = now;
    
    // Invalidate cache to force refresh
    if (shouldAddNewAlert || shouldUpdateStatus) {
      alertsCache = null;
    }
  }
}

function getFilteredAlerts(filters: {
  status?: string;
  severity?: string;
  limit?: number;
  includeResolved?: boolean;
}) {
  const {
    status,
    severity,
    limit = 20,
    includeResolved = false
  } = filters;

  let filteredAlerts = [...mockAlerts];

  // Filter by status
  if (status && Object.values(AlertStatus).includes(status as AlertStatus)) {
    filteredAlerts = filteredAlerts.filter(alert => alert.status === status);
  }

  // Filter by severity
  if (severity && Object.values(SeverityLevel).includes(severity as SeverityLevel)) {
    filteredAlerts = filteredAlerts.filter(alert => alert.severity === severity);
  }

  // Exclude resolved alerts unless specifically requested
  if (!includeResolved) {
    filteredAlerts = filteredAlerts.filter(alert => alert.status !== AlertStatus.RESOLVED);
  }

  // Sort by priority (high to low) and then by timestamp (recent first)
  filteredAlerts.sort((a, b) => {
    if (a.priority !== b.priority) {
      return b.priority - a.priority;
    }
    return b.timestamp.getTime() - a.timestamp.getTime();
  });

  return filteredAlerts.slice(0, limit);
}

function calculateAlertMetrics(alerts: any[]) {
  const now = new Date();
  const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const lastHour = new Date(now.getTime() - 60 * 60 * 1000);

  const recentAlerts = alerts.filter(alert => alert.timestamp >= last24Hours);
  const hourlyAlerts = alerts.filter(alert => alert.timestamp >= lastHour);

  const statusCounts = alerts.reduce((acc, alert) => {
    acc[alert.status] = (acc[alert.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const severityCounts = alerts.reduce((acc, alert) => {
    acc[alert.severity] = (acc[alert.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const averageResponseTime = alerts
    .filter(alert => alert.acknowledgedAt)
    .reduce((sum, alert) => {
      const responseTime = alert.acknowledgedAt!.getTime() - alert.timestamp.getTime();
      return sum + responseTime;
    }, 0) / Math.max(1, alerts.filter(alert => alert.acknowledgedAt).length);

  return {
    total: alerts.length,
    last24Hours: recentAlerts.length,
    lastHour: hourlyAlerts.length,
    statusDistribution: statusCounts,
    severityDistribution: severityCounts,
    averageResponseTime: Math.round(averageResponseTime / (1000 * 60)), // Convert to minutes
    criticalAlerts: alerts.filter(alert => alert.severity === SeverityLevel.CRITICAL).length,
    activeAlerts: alerts.filter(alert => alert.status === AlertStatus.ACTIVE).length
  };
}

async function GET(request: NextRequest) {
  try {
    // Simulate real-time updates
    simulateRealTimeUpdates();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    const severity = searchParams.get('severity') || undefined;
    const limit = parseInt(searchParams.get('limit') || '20');
    const includeResolved = searchParams.get('includeResolved') === 'true';
    const includeMetrics = searchParams.get('includeMetrics') === 'true';

    const cacheKey = `alerts_${status}_${severity}_${limit}_${includeResolved}_${includeMetrics}`;
    const now = Date.now();
    
    // Check cache
    if (alertsCache && alertsCache.cacheKey === cacheKey && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        data: alertsCache.data,
        cached: true
      });
    }

    // Validate limit
    if (limit < 1 || limit > 100) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Limit must be between 1 and 100' 
        },
        { status: 400 }
      );
    }

    // Get filtered alerts
    const filteredAlerts = getFilteredAlerts({
      status,
      severity,
      limit,
      includeResolved
    });

    // Prepare response data
    const responseData: any = {
      alerts: filteredAlerts.map(alert => ({
        ...alert,
        // Add computed fields
        age: Math.floor((Date.now() - alert.timestamp.getTime()) / (1000 * 60)), // Age in minutes
        isUrgent: alert.severity === SeverityLevel.CRITICAL && alert.status === AlertStatus.ACTIVE,
        responseTime: alert.acknowledgedAt 
          ? Math.floor((alert.acknowledgedAt.getTime() - alert.timestamp.getTime()) / (1000 * 60))
          : null
      })),
      pagination: {
        total: mockAlerts.length,
        returned: filteredAlerts.length,
        limit,
        hasMore: mockAlerts.length > limit
      },
      filters: {
        status,
        severity,
        includeResolved
      },
      lastUpdated: new Date().toISOString()
    };

    // Include metrics if requested
    if (includeMetrics) {
      responseData.metrics = calculateAlertMetrics(filteredAlerts);
    }

    // Update cache
    alertsCache = {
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
    console.error('Recent alerts error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to fetch recent alerts' 
      },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
export { AuthenticatedGET as GET };