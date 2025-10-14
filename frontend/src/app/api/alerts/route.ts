import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/jwt-middleware';
import { mockAlerts } from '../../../../../data/mockAlerts';
import { AlertStatus, SeverityLevel } from '@/types/fraud';

// In-memory storage for alert updates (in production, use database)
let alertUpdates = new Map<string, any>();

// Cache for alerts list
let alertsListCache: any = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 1 * 60 * 1000; // 1 minute for real-time feel

function getUpdatedAlert(alertId: string) {
  const originalAlert = mockAlerts.find(a => a.id === alertId);
  if (!originalAlert) return null;

  const updates = alertUpdates.get(alertId);
  if (!updates) return originalAlert;

  return { ...originalAlert, ...updates, updatedAt: new Date() };
}

function getAllUpdatedAlerts() {
  return mockAlerts.map(alert => {
    const updates = alertUpdates.get(alert.id);
    return updates ? { ...alert, ...updates, updatedAt: new Date() } : alert;
  });
}

// GET - List alerts with filtering and pagination
async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const status = searchParams.get('status');
    const severity = searchParams.get('severity');
    const assignedTo = searchParams.get('assignedTo');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const sortBy = searchParams.get('sortBy') || 'timestamp';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const search = searchParams.get('search');

    const cacheKey = `alerts_${status}_${severity}_${assignedTo}_${page}_${limit}_${sortBy}_${sortOrder}_${search}`;
    const now = Date.now();
    
    // Check cache
    if (alertsListCache && alertsListCache.cacheKey === cacheKey && (now - cacheTimestamp) < CACHE_DURATION) {
      return NextResponse.json({
        success: true,
        data: alertsListCache.data,
        cached: true
      });
    }

    // Validate parameters
    if (page < 1 || limit < 1 || limit > 100) {
      return NextResponse.json(
        { success: false, message: 'Invalid pagination parameters' },
        { status: 400 }
      );
    }

    let filteredAlerts = getAllUpdatedAlerts();

    // Apply filters
    if (status && Object.values(AlertStatus).includes(status as AlertStatus)) {
      filteredAlerts = filteredAlerts.filter(alert => alert.status === status);
    }

    if (severity && Object.values(SeverityLevel).includes(severity as SeverityLevel)) {
      filteredAlerts = filteredAlerts.filter(alert => alert.severity === severity);
    }

    if (assignedTo) {
      filteredAlerts = filteredAlerts.filter(alert => alert.assignedTo === assignedTo);
    }

    // Search functionality
    if (search) {
      const searchLower = search.toLowerCase();
      filteredAlerts = filteredAlerts.filter(alert =>
        alert.title.toLowerCase().includes(searchLower) ||
        alert.description.toLowerCase().includes(searchLower) ||
        alert.source.toLowerCase().includes(searchLower)
      );
    }

    // Sort alerts
    filteredAlerts.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'priority':
          aValue = a.priority;
          bValue = b.priority;
          break;
        case 'severity':
          const severityOrder: Record<string, number> = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
          aValue = severityOrder[a.severity] || 0;
          bValue = severityOrder[b.severity] || 0;
          break;
        case 'status':
          const statusOrder: Record<string, number> = { ACTIVE: 1, ACKNOWLEDGED: 2, RESOLVED: 3 };
          aValue = statusOrder[a.status] || 0;
          bValue = statusOrder[b.status] || 0;
          break;
        case 'timestamp':
        default:
          aValue = a.timestamp.getTime();
          bValue = b.timestamp.getTime();
          break;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Pagination
    const totalAlerts = filteredAlerts.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedAlerts = filteredAlerts.slice(startIndex, endIndex);

    // Add computed fields
    const enrichedAlerts = paginatedAlerts.map(alert => ({
      ...alert,
      age: Math.floor((Date.now() - alert.timestamp.getTime()) / (1000 * 60)), // Age in minutes
      isUrgent: alert.severity === SeverityLevel.CRITICAL && alert.status === AlertStatus.ACTIVE,
      responseTime: alert.acknowledgedAt 
        ? Math.floor((alert.acknowledgedAt.getTime() - alert.timestamp.getTime()) / (1000 * 60))
        : null,
      resolutionTime: alert.resolvedAt 
        ? Math.floor((alert.resolvedAt.getTime() - alert.timestamp.getTime()) / (1000 * 60 * 60))
        : null
    }));

    const responseData = {
      alerts: enrichedAlerts,
      pagination: {
        page,
        limit,
        total: totalAlerts,
        totalPages: Math.ceil(totalAlerts / limit),
        hasNext: endIndex < totalAlerts,
        hasPrev: page > 1
      },
      filters: {
        status,
        severity,
        assignedTo,
        search
      },
      sorting: {
        sortBy,
        sortOrder
      },
      summary: {
        total: totalAlerts,
        active: filteredAlerts.filter(a => a.status === AlertStatus.ACTIVE).length,
        critical: filteredAlerts.filter(a => a.severity === SeverityLevel.CRITICAL).length,
        unassigned: filteredAlerts.filter(a => !a.assignedTo).length
      },
      lastUpdated: new Date().toISOString()
    };

    // Update cache
    alertsListCache = {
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
    console.error('Get alerts error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

// POST - Create new alert (for demo purposes)
async function POST(request: AuthenticatedRequest) {
  try {
    const body = await request.json();
    const { title, description, severity, type, relatedIncidentIds, location, metadata } = body;

    // Validate required fields
    if (!title || !description || !severity || !type || !relatedIncidentIds) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate enums
    if (!Object.values(SeverityLevel).includes(severity)) {
      return NextResponse.json(
        { success: false, message: 'Invalid severity level' },
        { status: 400 }
      );
    }

    // Generate new alert ID
    const newAlertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    const newAlert = {
      id: newAlertId,
      title,
      description,
      severity,
      status: AlertStatus.ACTIVE,
      type,
      timestamp: new Date(),
      location,
      relatedIncidentIds: Array.isArray(relatedIncidentIds) ? relatedIncidentIds : [relatedIncidentIds],
      priority: severity === SeverityLevel.CRITICAL ? 10 :
                severity === SeverityLevel.HIGH ? 8 :
                severity === SeverityLevel.MEDIUM ? 5 : 3,
      source: 'MANUAL_CREATION',
      metadata: metadata || {},
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Store the new alert (in production, save to database)
    alertUpdates.set(newAlertId, newAlert);

    // Invalidate cache
    alertsListCache = null;

    return NextResponse.json({
      success: true,
      data: { alert: newAlert },
      message: 'Alert created successfully'
    }, { status: 201 });

  } catch (error) {
    console.error('Create alert error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create alert' },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuth(GET);
const AuthenticatedPOST = withAuth(POST);
export { AuthenticatedGET as GET, AuthenticatedPOST as POST };