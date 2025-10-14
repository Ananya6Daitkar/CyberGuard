import { NextRequest, NextResponse } from 'next/server';
import { withAuthParams, AuthenticatedRequest } from '@/lib/jwt-middleware';
import { mockAlerts } from '../../../../../../data/mockAlerts';
import { mockFraudIncidents } from '../../../../../../data/mockFraudIncidents';
import { AlertStatus, SeverityLevel, FraudIncident } from '@/types/fraud';

// Import the alert updates from the main alerts route
// In production, this would be in a shared database/cache layer
const alertUpdates = new Map<string, any>();

function getUpdatedAlert(alertId: string) {
  const originalAlert = mockAlerts.find(a => a.id === alertId);
  if (!originalAlert) return null;

  const updates = alertUpdates.get(alertId);
  if (!updates) return originalAlert;

  return { ...originalAlert, ...updates, updatedAt: new Date() };
}

// GET - Get single alert by ID
async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const alertId = params.id;

    if (!alertId) {
      return NextResponse.json(
        { success: false, message: 'Alert ID is required' },
        { status: 400 }
      );
    }

    const alert = getUpdatedAlert(alertId);

    if (!alert) {
      return NextResponse.json(
        { success: false, message: 'Alert not found' },
        { status: 404 }
      );
    }

    // Get related incidents
    const relatedIncidents = alert.relatedIncidentIds
      .map((incId: string) => mockFraudIncidents.find(inc => inc.id === incId))
      .filter((inc: FraudIncident | undefined): inc is FraudIncident => inc !== undefined)
      .map((inc: FraudIncident) => ({
        id: inc.id,
        type: inc.type,
        severity: inc.severity,
        amount: inc.amount,
        timestamp: inc.timestamp,
        location: inc.location,
        description: inc.description,
        status: inc.status
      }));

    // Calculate alert metrics
    const totalAmount = relatedIncidents.reduce((sum: number, inc: any) => sum + inc.amount, 0);
    const averageAmount = relatedIncidents.length > 0 ? totalAmount / relatedIncidents.length : 0;
    
    const responseTime = alert.acknowledgedAt 
      ? Math.floor((alert.acknowledgedAt.getTime() - alert.timestamp.getTime()) / (1000 * 60))
      : null;
    
    const resolutionTime = alert.resolvedAt 
      ? Math.floor((alert.resolvedAt.getTime() - alert.timestamp.getTime()) / (1000 * 60 * 60))
      : null;

    // Get alert history (simulated)
    const history = [
      {
        action: 'CREATED',
        timestamp: alert.createdAt,
        user: 'SYSTEM',
        details: 'Alert automatically generated'
      }
    ];

    if (alert.acknowledgedAt) {
      history.push({
        action: 'ACKNOWLEDGED',
        timestamp: alert.acknowledgedAt,
        user: alert.acknowledgedBy || 'Unknown',
        details: 'Alert acknowledged by analyst'
      });
    }

    if (alert.resolvedAt) {
      history.push({
        action: 'RESOLVED',
        timestamp: alert.resolvedAt,
        user: alert.resolvedBy || 'Unknown',
        details: alert.resolutionNotes || 'Alert resolved'
      });
    }

    const responseData = {
      alert: {
        ...alert,
        age: Math.floor((Date.now() - alert.timestamp.getTime()) / (1000 * 60)),
        isUrgent: alert.severity === SeverityLevel.CRITICAL && alert.status === AlertStatus.ACTIVE,
        responseTime,
        resolutionTime
      },
      relatedIncidents,
      metrics: {
        incidentCount: relatedIncidents.length,
        totalAmount,
        averageAmount: Math.round(averageAmount),
        responseTime,
        resolutionTime,
        typeDistribution: relatedIncidents.reduce((acc: Record<string, number>, inc: any) => {
          acc[inc.type] = (acc[inc.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        severityDistribution: relatedIncidents.reduce((acc: Record<string, number>, inc: any) => {
          acc[inc.severity] = (acc[inc.severity] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      },
      history: history.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
      recommendations: [
        alert.severity === SeverityLevel.CRITICAL ? 'Immediate attention required' : null,
        relatedIncidents.length > 5 ? 'Consider escalating to senior analyst' : null,
        alert.status === AlertStatus.ACTIVE && alert.age > 60 ? 'Alert requires acknowledgment' : null,
        totalAmount > 100000 ? 'High-value fraud detected - notify management' : null
      ].filter(Boolean),
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error('Get alert by ID error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch alert' },
      { status: 500 }
    );
  }
}

// PUT - Update alert status and details
async function PUT(request: AuthenticatedRequest, { params }: { params: { id: string } }) {
  try {
    const alertId = params.id;
    const body = await request.json();
    const { status, assignedTo, resolutionNotes, priority } = body;

    if (!alertId) {
      return NextResponse.json(
        { success: false, message: 'Alert ID is required' },
        { status: 400 }
      );
    }

    const existingAlert = getUpdatedAlert(alertId);
    if (!existingAlert) {
      return NextResponse.json(
        { success: false, message: 'Alert not found' },
        { status: 404 }
      );
    }

    // Validate status if provided
    if (status && !Object.values(AlertStatus).includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid alert status' },
        { status: 400 }
      );
    }

    // Validate priority if provided
    if (priority !== undefined && (priority < 1 || priority > 10)) {
      return NextResponse.json(
        { success: false, message: 'Priority must be between 1 and 10' },
        { status: 400 }
      );
    }

    // Prepare updates
    const updates: any = {
      updatedAt: new Date()
    };

    if (status !== undefined) {
      updates.status = status;
      
      // Set acknowledgment details if moving to ACKNOWLEDGED
      if (status === AlertStatus.ACKNOWLEDGED && existingAlert.status === AlertStatus.ACTIVE) {
        updates.acknowledgedAt = new Date();
        updates.acknowledgedBy = request.user?.username || 'Unknown';
      }
      
      // Set resolution details if moving to RESOLVED
      if (status === AlertStatus.RESOLVED) {
        updates.resolvedAt = new Date();
        updates.resolvedBy = request.user?.username || 'Unknown';
        if (resolutionNotes) {
          updates.resolutionNotes = resolutionNotes;
        }
      }
    }

    if (assignedTo !== undefined) {
      updates.assignedTo = assignedTo;
    }

    if (priority !== undefined) {
      updates.priority = priority;
    }

    // Apply updates
    const currentUpdates = alertUpdates.get(alertId) || {};
    alertUpdates.set(alertId, { ...currentUpdates, ...updates });

    const updatedAlert = getUpdatedAlert(alertId);

    return NextResponse.json({
      success: true,
      data: { alert: updatedAlert },
      message: 'Alert updated successfully'
    });

  } catch (error) {
    console.error('Update alert error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update alert' },
      { status: 500 }
    );
  }
}

// DELETE - Delete alert (soft delete by setting status to resolved)
async function DELETE(request: AuthenticatedRequest, { params }: { params: { id: string } }) {
  try {
    const alertId = params.id;

    if (!alertId) {
      return NextResponse.json(
        { success: false, message: 'Alert ID is required' },
        { status: 400 }
      );
    }

    const existingAlert = getUpdatedAlert(alertId);
    if (!existingAlert) {
      return NextResponse.json(
        { success: false, message: 'Alert not found' },
        { status: 404 }
      );
    }

    // Soft delete by marking as resolved
    const updates = {
      status: AlertStatus.RESOLVED,
      resolvedAt: new Date(),
      resolvedBy: request.user?.username || 'Unknown',
      resolutionNotes: 'Alert deleted by user',
      updatedAt: new Date()
    };

    const currentUpdates = alertUpdates.get(alertId) || {};
    alertUpdates.set(alertId, { ...currentUpdates, ...updates });

    return NextResponse.json({
      success: true,
      message: 'Alert deleted successfully'
    });

  } catch (error) {
    console.error('Delete alert error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete alert' },
      { status: 500 }
    );
  }
}

const AuthenticatedGET = withAuthParams(GET);
const AuthenticatedPUT = withAuthParams(PUT);
const AuthenticatedDELETE = withAuthParams(DELETE);

export { 
  AuthenticatedGET as GET, 
  AuthenticatedPUT as PUT, 
  AuthenticatedDELETE as DELETE 
};