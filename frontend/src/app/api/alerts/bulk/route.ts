import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/jwt-middleware';
import { mockAlerts } from '../../../../../../data/mockAlerts';
import { AlertStatus } from '@/types/fraud';

// Import the alert updates from the main alerts route
const alertUpdates = new Map<string, any>();

function getUpdatedAlert(alertId: string) {
  const originalAlert = mockAlerts.find(a => a.id === alertId);
  if (!originalAlert) return null;

  const updates = alertUpdates.get(alertId);
  if (!updates) return originalAlert;

  return { ...originalAlert, ...updates, updatedAt: new Date() };
}

// POST - Bulk operations on alerts
async function POST(request: AuthenticatedRequest) {
  try {
    const body = await request.json();
    const { operation, alertIds, data } = body;

    // Validate request
    if (!operation || !alertIds || !Array.isArray(alertIds)) {
      return NextResponse.json(
        { success: false, message: 'Operation and alertIds array are required' },
        { status: 400 }
      );
    }

    if (alertIds.length === 0) {
      return NextResponse.json(
        { success: false, message: 'At least one alert ID is required' },
        { status: 400 }
      );
    }

    if (alertIds.length > 50) {
      return NextResponse.json(
        { success: false, message: 'Maximum 50 alerts can be processed at once' },
        { status: 400 }
      );
    }

    const validOperations = ['acknowledge', 'resolve', 'assign', 'updateStatus', 'updatePriority'];
    if (!validOperations.includes(operation)) {
      return NextResponse.json(
        { success: false, message: `Invalid operation. Valid operations: ${validOperations.join(', ')}` },
        { status: 400 }
      );
    }

    // Find existing alerts
    const existingAlerts = alertIds.map(id => getUpdatedAlert(id)).filter(Boolean);
    const foundIds = existingAlerts.map(alert => alert!.id);
    const notFoundIds = alertIds.filter(id => !foundIds.includes(id));

    if (existingAlerts.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No valid alerts found' },
        { status: 404 }
      );
    }

    const results: any[] = [];
    const errors: any[] = [];

    // Process each alert
    for (const alert of existingAlerts) {
      try {
        let updates: any = {
          updatedAt: new Date()
        };

        switch (operation) {
          case 'acknowledge':
            if (alert.status === AlertStatus.ACTIVE) {
              updates.status = AlertStatus.ACKNOWLEDGED;
              updates.acknowledgedAt = new Date();
              updates.acknowledgedBy = request.user?.username || 'Unknown';
              if (data?.assignedTo) {
                updates.assignedTo = data.assignedTo;
              }
            } else {
              errors.push({
                alertId: alert.id,
                error: 'Alert is not in ACTIVE status'
              });
              continue;
            }
            break;

          case 'resolve':
            updates.status = AlertStatus.RESOLVED;
            updates.resolvedAt = new Date();
            updates.resolvedBy = request.user?.username || 'Unknown';
            if (data?.resolutionNotes) {
              updates.resolutionNotes = data.resolutionNotes;
            }
            break;

          case 'assign':
            if (!data?.assignedTo) {
              errors.push({
                alertId: alert.id,
                error: 'assignedTo is required for assign operation'
              });
              continue;
            }
            updates.assignedTo = data.assignedTo;
            // Auto-acknowledge if currently active
            if (alert.status === AlertStatus.ACTIVE) {
              updates.status = AlertStatus.ACKNOWLEDGED;
              updates.acknowledgedAt = new Date();
              updates.acknowledgedBy = request.user?.username || 'Unknown';
            }
            break;

          case 'updateStatus':
            if (!data?.status || !Object.values(AlertStatus).includes(data.status)) {
              errors.push({
                alertId: alert.id,
                error: 'Valid status is required for updateStatus operation'
              });
              continue;
            }
            updates.status = data.status;
            
            // Set appropriate timestamps based on status
            if (data.status === AlertStatus.ACKNOWLEDGED && alert.status === AlertStatus.ACTIVE) {
              updates.acknowledgedAt = new Date();
              updates.acknowledgedBy = request.user?.username || 'Unknown';
            } else if (data.status === AlertStatus.RESOLVED) {
              updates.resolvedAt = new Date();
              updates.resolvedBy = request.user?.username || 'Unknown';
              if (data.resolutionNotes) {
                updates.resolutionNotes = data.resolutionNotes;
              }
            }
            break;

          case 'updatePriority':
            if (!data?.priority || data.priority < 1 || data.priority > 10) {
              errors.push({
                alertId: alert.id,
                error: 'Priority must be between 1 and 10'
              });
              continue;
            }
            updates.priority = data.priority;
            break;

          default:
            errors.push({
              alertId: alert.id,
              error: 'Unknown operation'
            });
            continue;
        }

        // Apply updates
        const currentUpdates = alertUpdates.get(alert.id) || {};
        alertUpdates.set(alert.id, { ...currentUpdates, ...updates });

        results.push({
          alertId: alert.id,
          success: true,
          updates: Object.keys(updates)
        });

      } catch (error) {
        errors.push({
          alertId: alert.id,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    // Prepare response
    const response = {
      success: results.length > 0,
      data: {
        operation,
        processed: results.length,
        failed: errors.length,
        results,
        errors,
        notFound: notFoundIds
      },
      message: `Bulk ${operation} completed. ${results.length} successful, ${errors.length} failed.`
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Bulk alert operation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to perform bulk operation' },
      { status: 500 }
    );
  }
}

const AuthenticatedPOST = withAuth(POST);
export { AuthenticatedPOST as POST };