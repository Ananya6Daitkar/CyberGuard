// Types specifically for the fraud-to-legal transformation

import { Hotspot, Location } from './fraud';
import { LegalHotspot, LegalServiceType, ServiceLevel, CourtType, JurisdictionBoundary } from './legal';

// Enhanced Location interface for legal jurisdiction mapping
export interface LegalLocation extends Location {
  jurisdictionCode: string;
  courtDistrict: string;
  highCourtJurisdiction: string;
}

// Data transformation mapping types
export interface FraudToLegalMapping {
  fraudTypeToServiceType: Record<string, LegalServiceType>;
  riskLevelToServiceLevel: Record<string, ServiceLevel>;
  incidentCountToServiceCount: (count: number) => number;
  amountToCapacity: (amount: number) => number;
}

// Legal hotspot data structure for transformation
export interface LegalHotspotData {
  id: string;
  name: string;
  location: LegalLocation;
  serviceLevel: ServiceLevel;
  serviceCount: number;
  totalCapacity: number;
  averageProcessingTime: number;
  dominantServiceType: LegalServiceType;
  legalServices: Record<LegalServiceType, number>;
  jurisdictionInfo: {
    level: string;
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
}

// Marker configuration for legal services
export interface LegalMarkerConfig {
  baseRadius: number;
  maxRadius: number;
  minRadius: number;
  scaleFactor: number;
  strokeWidth: number;
  opacity: number;
  responsive: {
    mobile: number; // Additional scale factor for mobile
    tablet: number; // Additional scale factor for tablet
  };
}

// Default marker configuration for legal services
export const LEGAL_MARKER_CONFIG: LegalMarkerConfig = {
  baseRadius: 6, // Reduced from 10
  maxRadius: 16, // Reduced from 24
  minRadius: 4, // Reduced from 8
  scaleFactor: 0.6, // 60% of original size
  strokeWidth: 1.5, // Reduced from 2
  opacity: 0.8,
  responsive: {
    mobile: 0.8, // Additional 20% reduction on mobile
    tablet: 0.9, // Additional 10% reduction on tablet
  }
};

// Service type color mapping
export const LEGAL_SERVICE_COLORS: Record<LegalServiceType, string> = {
  [LegalServiceType.COURT]: '#1e40af', // Blue for courts
  [LegalServiceType.LEGAL_AID]: '#059669', // Green for legal aid
  [LegalServiceType.POLICE_STATION]: '#dc2626', // Red for police stations
  [LegalServiceType.LAWYER_OFFICE]: '#7c3aed', // Purple for lawyer offices
};

// Service level color mapping
export const SERVICE_LEVEL_COLORS: Record<ServiceLevel, string> = {
  [ServiceLevel.BASIC]: '#6b7280', // Gray for basic
  [ServiceLevel.INTERMEDIATE]: '#f59e0b', // Amber for intermediate
  [ServiceLevel.COMPREHENSIVE]: '#10b981', // Emerald for comprehensive
  [ServiceLevel.SPECIALIZED]: '#8b5cf6', // Violet for specialized
};

// Transformation utility types
export interface TransformationResult {
  success: boolean;
  legalHotspot?: LegalHotspot;
  errors: string[];
}

export interface BulkTransformationResult {
  success: boolean;
  transformed: LegalHotspot[];
  failed: Array<{ hotspot: Hotspot; errors: string[] }>;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

// Validation result types
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Legal service statistics
export interface LegalServiceStatistics {
  totalServices: number;
  servicesByType: Record<LegalServiceType, number>;
  servicesByLevel: Record<ServiceLevel, number>;
  averageCapacity: number;
  averageProcessingTime: number;
  accessibilityStats: {
    wheelchairAccessible: number;
    multilingualSupport: number;
    specialServices: number;
  };
}

// Jurisdiction coverage statistics
export interface JurisdictionCoverage {
  totalJurisdictions: number;
  coverageByType: Record<string, number>;
  serviceDistribution: Record<string, LegalServiceStatistics>;
  geographicCoverage: {
    states: number;
    districts: number;
    highCourtJurisdictions: number;
  };
}

// Export validation functions
export const validateLegalLocation = (location: Partial<LegalLocation>): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Basic location validation
  if (location.latitude === undefined || location.latitude < -90 || location.latitude > 90) {
    errors.push('Latitude must be between -90 and 90');
  }
  if (location.longitude === undefined || location.longitude < -180 || location.longitude > 180) {
    errors.push('Longitude must be between -180 and 180');
  }
  if (!location.city) errors.push('City is required');
  if (!location.state) errors.push('State is required');
  if (!location.country) errors.push('Country is required');
  
  // Legal jurisdiction validation
  if (!location.jurisdictionCode) {
    errors.push('Jurisdiction code is required for legal mapping');
  }
  if (!location.courtDistrict) {
    errors.push('Court district is required for legal mapping');
  }
  if (!location.highCourtJurisdiction) {
    errors.push('High court jurisdiction is required for legal mapping');
  }
  
  // Warnings for optional fields
  if (!location.pincode) {
    warnings.push('Pincode is recommended for better location accuracy');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

export const validateLegalHotspotData = (data: Partial<LegalHotspotData>): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (!data.id) errors.push('ID is required');
  if (!data.name) errors.push('Name is required');
  if (!data.location) {
    errors.push('Location is required');
  } else {
    const locationValidation = validateLegalLocation(data.location);
    errors.push(...locationValidation.errors);
    warnings.push(...locationValidation.warnings);
  }
  
  if (!data.serviceLevel || !Object.values(ServiceLevel).includes(data.serviceLevel)) {
    errors.push('Valid service level is required');
  }
  if (!data.dominantServiceType || !Object.values(LegalServiceType).includes(data.dominantServiceType)) {
    errors.push('Valid dominant service type is required');
  }
  
  if (data.serviceCount === undefined || data.serviceCount < 0) {
    errors.push('Service count must be non-negative');
  }
  if (data.totalCapacity === undefined || data.totalCapacity < 0) {
    errors.push('Total capacity must be non-negative');
  }
  if (data.averageProcessingTime === undefined || data.averageProcessingTime < 0) {
    errors.push('Average processing time must be non-negative');
  }
  
  if (!data.legalServices) {
    errors.push('Legal services distribution is required');
  } else {
    // Validate that all service types are present
    Object.values(LegalServiceType).forEach(serviceType => {
      if (data.legalServices![serviceType] === undefined) {
        errors.push(`Legal service count for ${serviceType} is required`);
      } else if (data.legalServices![serviceType] < 0) {
        errors.push(`Legal service count for ${serviceType} must be non-negative`);
      }
    });
  }
  
  if (!data.operationalHours) {
    errors.push('Operational hours are required');
  } else {
    if (!data.operationalHours.weekdays) errors.push('Weekday operational hours are required');
    if (!data.operationalHours.weekends) warnings.push('Weekend operational hours are recommended');
    if (!data.operationalHours.holidays) warnings.push('Holiday operational hours are recommended');
  }
  
  if (!data.accessibility) {
    errors.push('Accessibility information is required');
  } else {
    if (data.accessibility.wheelchairAccessible === undefined) {
      errors.push('Wheelchair accessibility status is required');
    }
    if (!data.accessibility.languageSupport || data.accessibility.languageSupport.length === 0) {
      warnings.push('Language support information is recommended');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};