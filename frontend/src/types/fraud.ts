// Core data models for the Cyber Fraud Dashboard

export enum FraudType {
  ATM = 'ATM',
  UPI = 'UPI',
  CARD = 'CARD',
  NET_BANKING = 'NET_BANKING'
}

export enum SeverityLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum AlertStatus {
  ACTIVE = 'ACTIVE',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  RESOLVED = 'RESOLVED'
}

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface Location {
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
  pincode?: string;
  jurisdictionCode?: string;
  courtDistrict?: string;
  highCourtJurisdiction?: string;
}

export interface FraudIncident {
  id: string;
  type: FraudType;
  severity: SeverityLevel;
  amount: number;
  currency: string;
  timestamp: Date;
  location: Location;
  description: string;
  victimId?: string;
  bankName?: string;
  accountNumber?: string; // Masked for security
  transactionId?: string;
  ipAddress?: string;
  deviceInfo?: string;
  status: 'REPORTED' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED';
  investigatorId?: string;
  relatedIncidents?: string[]; // Array of related incident IDs
  evidenceUrls?: string[];
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: SeverityLevel;
  status: AlertStatus;
  type: 'FRAUD_DETECTED' | 'SUSPICIOUS_ACTIVITY' | 'SYSTEM_ALERT' | 'THRESHOLD_BREACH';
  timestamp: Date;
  location?: Location;
  relatedIncidentIds: string[];
  assignedTo?: string;
  priority: number; // 1-10 scale
  source: string; // System component that generated the alert
  metadata?: Record<string, any>;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  resolvedAt?: Date;
  resolvedBy?: string;
  resolutionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Hotspot {
  id: string;
  name: string;
  location: Location;
  riskLevel: RiskLevel;
  incidentCount: number;
  totalAmount: number;
  averageAmount: number;
  dominantFraudType: FraudType;
  fraudTypes: Record<FraudType, number>; // Count by fraud type
  timeRange: {
    startDate: Date;
    endDate: Date;
  };
  radius: number; // In kilometers
  confidence: number; // 0-1 scale
  trendDirection: 'INCREASING' | 'DECREASING' | 'STABLE';
  lastIncidentDate: Date;
  alertsGenerated: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Validation schemas using simple validation functions
export const validateFraudIncident = (incident: Partial<FraudIncident>): string[] => {
  const errors: string[] = [];
  
  if (!incident.id) errors.push('ID is required');
  if (!incident.type || !Object.values(FraudType).includes(incident.type)) {
    errors.push('Valid fraud type is required');
  }
  if (!incident.severity || !Object.values(SeverityLevel).includes(incident.severity)) {
    errors.push('Valid severity level is required');
  }
  if (!incident.amount || incident.amount <= 0) {
    errors.push('Amount must be greater than 0');
  }
  if (!incident.currency) errors.push('Currency is required');
  if (!incident.timestamp) errors.push('Timestamp is required');
  if (!incident.location) errors.push('Location is required');
  if (!incident.description) errors.push('Description is required');
  
  return errors;
};

export const validateAlert = (alert: Partial<Alert>): string[] => {
  const errors: string[] = [];
  
  if (!alert.id) errors.push('ID is required');
  if (!alert.title) errors.push('Title is required');
  if (!alert.description) errors.push('Description is required');
  if (!alert.severity || !Object.values(SeverityLevel).includes(alert.severity)) {
    errors.push('Valid severity level is required');
  }
  if (!alert.status || !Object.values(AlertStatus).includes(alert.status)) {
    errors.push('Valid alert status is required');
  }
  if (!alert.timestamp) errors.push('Timestamp is required');
  if (!alert.relatedIncidentIds || !Array.isArray(alert.relatedIncidentIds)) {
    errors.push('Related incident IDs must be an array');
  }
  if (!alert.priority || alert.priority < 1 || alert.priority > 10) {
    errors.push('Priority must be between 1 and 10');
  }
  if (!alert.source) errors.push('Source is required');
  
  return errors;
};

export const validateHotspot = (hotspot: Partial<Hotspot>): string[] => {
  const errors: string[] = [];
  
  if (!hotspot.id) errors.push('ID is required');
  if (!hotspot.name) errors.push('Name is required');
  if (!hotspot.location) errors.push('Location is required');
  if (!hotspot.riskLevel || !Object.values(RiskLevel).includes(hotspot.riskLevel)) {
    errors.push('Valid risk level is required');
  }
  if (hotspot.incidentCount === undefined || hotspot.incidentCount < 0) {
    errors.push('Incident count must be non-negative');
  }
  if (hotspot.totalAmount === undefined || hotspot.totalAmount < 0) {
    errors.push('Total amount must be non-negative');
  }
  if (hotspot.radius === undefined || hotspot.radius <= 0) {
    errors.push('Radius must be greater than 0');
  }
  if (hotspot.confidence === undefined || hotspot.confidence < 0 || hotspot.confidence > 1) {
    errors.push('Confidence must be between 0 and 1');
  }
  
  return errors;
};

export const validateLocation = (location: Partial<Location>): string[] => {
  const errors: string[] = [];
  
  if (location.latitude === undefined || location.latitude < -90 || location.latitude > 90) {
    errors.push('Latitude must be between -90 and 90');
  }
  if (location.longitude === undefined || location.longitude < -180 || location.longitude > 180) {
    errors.push('Longitude must be between -180 and 180');
  }
  if (!location.city) errors.push('City is required');
  if (!location.state) errors.push('State is required');
  if (!location.country) errors.push('Country is required');
  
  return errors;
};