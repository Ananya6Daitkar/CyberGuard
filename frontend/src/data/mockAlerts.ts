import { Alert, AlertStatus, SeverityLevel, Location } from '../types/fraud';
import { mockFraudIncidents } from './mockFraudIncidents';

// Alert templates based on different scenarios
const ALERT_TEMPLATES = [
  {
    title: 'Multiple ATM Frauds Detected',
    description: 'Unusual pattern of ATM frauds detected in the same area within 2 hours',
    type: 'FRAUD_DETECTED' as const,
    source: 'ATM_MONITORING_SYSTEM'
  },
  {
    title: 'UPI Transaction Spike',
    description: 'Abnormal increase in UPI fraud transactions detected',
    type: 'SUSPICIOUS_ACTIVITY' as const,
    source: 'UPI_FRAUD_DETECTOR'
  },
  {
    title: 'Card Cloning Activity',
    description: 'Potential card cloning operation detected based on transaction patterns',
    type: 'FRAUD_DETECTED' as const,
    source: 'CARD_FRAUD_ANALYZER'
  },
  {
    title: 'High-Value Transaction Alert',
    description: 'Transaction amount exceeds threshold for fraud monitoring',
    type: 'THRESHOLD_BREACH' as const,
    source: 'TRANSACTION_MONITOR'
  },
  {
    title: 'Phishing Campaign Detected',
    description: 'Multiple net banking fraud incidents suggest active phishing campaign',
    type: 'FRAUD_DETECTED' as const,
    source: 'PHISHING_DETECTOR'
  },
  {
    title: 'Geographic Fraud Cluster',
    description: 'Unusual concentration of fraud incidents in specific geographic area',
    type: 'SUSPICIOUS_ACTIVITY' as const,
    source: 'GEO_ANALYZER'
  },
  {
    title: 'System Anomaly Detected',
    description: 'Fraud detection system has identified anomalous patterns',
    type: 'SYSTEM_ALERT' as const,
    source: 'ANOMALY_DETECTOR'
  },
  {
    title: 'Repeat Offender Activity',
    description: 'Known fraud patterns detected matching previous incidents',
    type: 'FRAUD_DETECTED' as const,
    source: 'PATTERN_MATCHER'
  }
];

// Generate random alert based on fraud incidents
const generateAlert = (id: string, relatedIncidents: string[]): Alert => {
  const template = ALERT_TEMPLATES[Math.floor(Math.random() * ALERT_TEMPLATES.length)];
  const now = new Date();
  const alertTime = new Date(now.getTime() - Math.random() * 86400000 * 7); // Within last 7 days
  
  // Determine severity based on related incidents
  let severity: SeverityLevel;
  const incidentCount = relatedIncidents.length;
  if (incidentCount >= 5) severity = SeverityLevel.CRITICAL;
  else if (incidentCount >= 3) severity = SeverityLevel.HIGH;
  else if (incidentCount >= 2) severity = SeverityLevel.MEDIUM;
  else severity = SeverityLevel.LOW;
  
  // Determine status based on age
  const ageInHours = (now.getTime() - alertTime.getTime()) / (1000 * 60 * 60);
  let status: AlertStatus;
  if (ageInHours < 2) status = AlertStatus.ACTIVE;
  else if (ageInHours < 24) status = AlertStatus.ACKNOWLEDGED;
  else status = AlertStatus.RESOLVED;
  
  const priority = severity === SeverityLevel.CRITICAL ? 10 :
                  severity === SeverityLevel.HIGH ? 8 :
                  severity === SeverityLevel.MEDIUM ? 5 : 3;
  
  // Get location from first related incident if available
  let location: Location | undefined;
  if (relatedIncidents.length > 0) {
    const incident = mockFraudIncidents.find(inc => inc.id === relatedIncidents[0]);
    if (incident) {
      location = incident.location;
    }
  }
  
  const alert: Alert = {
    id,
    title: template.title,
    description: template.description,
    severity,
    status,
    type: template.type,
    timestamp: alertTime,
    location,
    relatedIncidentIds: relatedIncidents,
    assignedTo: status !== AlertStatus.ACTIVE ? `analyst_${Math.random().toString(36).substr(2, 6)}` : undefined,
    priority,
    source: template.source,
    metadata: {
      incidentCount: relatedIncidents.length,
      totalAmount: relatedIncidents.reduce((sum, incId) => {
        const incident = mockFraudIncidents.find(inc => inc.id === incId);
        return sum + (incident?.amount || 0);
      }, 0),
      detectionConfidence: Math.random() * 0.3 + 0.7 // 0.7 to 1.0
    },
    acknowledgedAt: status !== AlertStatus.ACTIVE ? new Date(alertTime.getTime() + Math.random() * 3600000) : undefined,
    acknowledgedBy: status !== AlertStatus.ACTIVE ? `analyst_${Math.random().toString(36).substr(2, 6)}` : undefined,
    resolvedAt: status === AlertStatus.RESOLVED ? new Date(alertTime.getTime() + Math.random() * 86400000) : undefined,
    resolvedBy: status === AlertStatus.RESOLVED ? `analyst_${Math.random().toString(36).substr(2, 6)}` : undefined,
    resolutionNotes: status === AlertStatus.RESOLVED ? 'Investigation completed. Fraud confirmed and reported to authorities.' : undefined,
    createdAt: alertTime,
    updatedAt: new Date(alertTime.getTime() + Math.random() * 86400000)
  };
  
  return alert;
};

// Generate alerts based on fraud incidents
export const generateMockAlerts = (incidentCount: number = 150): Alert[] => {
  const alerts: Alert[] = [];
  const incidents = mockFraudIncidents.slice(0, 800); // Use subset for alert generation
  
  // Group incidents by location and time to create realistic alert scenarios
  const incidentGroups: string[][] = [];
  
  // Create groups of related incidents
  for (let i = 0; i < incidents.length; i += Math.floor(Math.random() * 4) + 1) {
    const groupSize = Math.min(Math.floor(Math.random() * 3) + 1, incidents.length - i);
    const group = incidents.slice(i, i + groupSize).map(inc => inc.id);
    if (group.length > 0) {
      incidentGroups.push(group);
    }
  }
  
  // Generate alerts from incident groups
  for (let i = 0; i < Math.min(incidentCount, incidentGroups.length); i++) {
    const alert = generateAlert(`alert_${i.toString().padStart(6, '0')}`, incidentGroups[i]);
    alerts.push(alert);
  }
  
  // Sort by timestamp (most recent first)
  return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

// Pre-generated dataset
export const mockAlerts = generateMockAlerts(150);

// Helper functions
export const getActiveAlerts = (alerts: Alert[] = mockAlerts) => {
  return alerts.filter(alert => alert.status === AlertStatus.ACTIVE);
};

export const getAlertsBySeverity = (alerts: Alert[] = mockAlerts) => {
  return alerts.reduce((acc, alert) => {
    acc[alert.severity] = (acc[alert.severity] || 0) + 1;
    return acc;
  }, {} as Record<SeverityLevel, number>);
};

export const getAlertsByStatus = (alerts: Alert[] = mockAlerts) => {
  return alerts.reduce((acc, alert) => {
    acc[alert.status] = (acc[alert.status] || 0) + 1;
    return acc;
  }, {} as Record<AlertStatus, number>);
};

export const getRecentAlerts = (alerts: Alert[] = mockAlerts, limit: number = 10) => {
  return alerts.slice(0, limit);
};