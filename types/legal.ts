// Legal jurisdiction data models for the Legal Jurisdiction Mapping system

export enum LegalServiceType {
  COURT = 'COURT',
  LEGAL_AID = 'LEGAL_AID',
  POLICE_STATION = 'POLICE_STATION',
  LAWYER_OFFICE = 'LAWYER_OFFICE'
}

export enum ServiceLevel {
  BASIC = 'BASIC',
  INTERMEDIATE = 'INTERMEDIATE',
  COMPREHENSIVE = 'COMPREHENSIVE',
  SPECIALIZED = 'SPECIALIZED'
}

export enum JurisdictionLevel {
  DISTRICT = 'DISTRICT',
  STATE = 'STATE',
  HIGH_COURT = 'HIGH_COURT',
  SUPREME_COURT = 'SUPREME_COURT'
}

export enum CourtType {
  CIVIL = 'CIVIL',
  CRIMINAL = 'CRIMINAL',
  FAMILY = 'FAMILY',
  COMMERCIAL = 'COMMERCIAL'
}

export interface LegalLocation {
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
  pincode?: string;
  jurisdictionCode: string;
  courtDistrict: string;
  highCourtJurisdiction: string;
}

export interface LegalHotspot {
  id: string;
  name: string;
  location: LegalLocation;
  serviceLevel: ServiceLevel;
  serviceCount: number;
  totalCapacity: number;
  averageProcessingTime: number; // in days
  dominantServiceType: LegalServiceType;
  legalServices: Record<LegalServiceType, number>;
  jurisdictionInfo: {
    level: JurisdictionLevel;
    coverage: string[];
    parentJurisdiction?: string;
  };
  operationalHours: {
    weekdays: string;
    weekends: string;
    holidays: string;
  };
  contactInfo: {
    phone?: string;
    email?: string;
    website?: string;
  };
  accessibility: {
    wheelchairAccessible: boolean;
    languageSupport: string[];
    specialServices: string[];
  };
  timeRange: {
    startDate: Date;
    endDate: Date;
  };
  radius: number; // In kilometers
  confidence: number; // 0-1 scale
  trendDirection: 'INCREASING' | 'DECREASING' | 'STABLE';
  lastServiceDate: Date;
  casesHandled: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface JurisdictionBoundary {
  id: string;
  name: string;
  type: 'DISTRICT' | 'STATE' | 'HIGH_COURT' | 'POLICE_DISTRICT';
  geometry: any; // GeoJSON geometry
  properties: {
    code: string;
    parentJurisdiction?: string;
    population: number;
    area: number;
    headquarters: string;
    establishedDate: Date;
  };
  legalServices: LegalHotspot[];
}

// Validation functions
export const validateLegalHotspot = (hotspot: Partial<LegalHotspot>): string[] => {
  const errors: string[] = [];
  
  if (!hotspot.id) errors.push('ID is required');
  if (!hotspot.name) errors.push('Name is required');
  if (!hotspot.location) errors.push('Location is required');
  if (!hotspot.serviceLevel || !Object.values(ServiceLevel).includes(hotspot.serviceLevel)) {
    errors.push('Valid service level is required');
  }
  if (hotspot.serviceCount === undefined || hotspot.serviceCount < 0) {
    errors.push('Service count must be non-negative');
  }
  if (hotspot.totalCapacity === undefined || hotspot.totalCapacity < 0) {
    errors.push('Total capacity must be non-negative');
  }
  if (hotspot.radius === undefined || hotspot.radius <= 0) {
    errors.push('Radius must be greater than 0');
  }
  if (hotspot.confidence === undefined || hotspot.confidence < 0 || hotspot.confidence > 1) {
    errors.push('Confidence must be between 0 and 1');
  }
  
  return errors;
};

export const validateLegalLocation = (location: Partial<LegalLocation>): string[] => {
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
  if (!location.jurisdictionCode) errors.push('Jurisdiction code is required');
  if (!location.courtDistrict) errors.push('Court district is required');
  if (!location.highCourtJurisdiction) errors.push('High court jurisdiction is required');
  
  return errors;
};