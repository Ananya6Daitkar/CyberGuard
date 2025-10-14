// Legal jurisdiction and boundary types for the Cyber Fraud Dashboard

import { FraudType, RiskLevel, Hotspot, Location } from './fraud';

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

export enum CourtType {
  CIVIL = 'CIVIL',
  CRIMINAL = 'CRIMINAL',
  FAMILY = 'FAMILY',
  COMMERCIAL = 'COMMERCIAL'
}

export enum JurisdictionType {
  STATE = 'state',
  DISTRICT = 'district',
  COURT_JURISDICTION = 'court_jurisdiction'
}

export enum JurisdictionLevel {
  STATE = 'state',
  DISTRICT = 'district',
  HIGH_COURT = 'high_court',
  DISTRICT_COURT = 'district_court',
  SUPREME_COURT = 'supreme_court'
}

export enum BoundaryDisplayMode {
  MARKERS = 'markers',
  CLUSTERS = 'clusters',
  HEATMAP = 'heatmap'
}

export enum TrendDirection {
  INCREASING = 'INCREASING',
  DECREASING = 'DECREASING',
  STABLE = 'STABLE'
}

export interface JurisdictionContact {
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  emergencyContact?: string;
}

export interface LegalHotspot extends Omit<Hotspot, 'fraudTypes' | 'dominantFraudType' | 'riskLevel'> {
  legalServices: {
    [LegalServiceType.COURT]: number;
    [LegalServiceType.LEGAL_AID]: number;
    [LegalServiceType.POLICE_STATION]: number;
    [LegalServiceType.LAWYER_OFFICE]: number;
  };
  dominantServiceType: LegalServiceType;
  serviceLevel: ServiceLevel;
  jurisdictionLevel: 'DISTRICT' | 'STATE' | 'HIGH_COURT' | 'SUPREME_COURT';
  courtType?: CourtType;
  serviceCount: number;
  totalCapacity: number;
  averageProcessingTime: number; // in days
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

export interface JurisdictionBoundary {
  id: string;
  name: string;
  type: 'DISTRICT' | 'STATE' | 'HIGH_COURT' | 'POLICE_DISTRICT';
  geometry: GeoJSON.Geometry;
  properties: {
    code: string;
    parentJurisdiction?: string;
    population: number;
    area: number; // in sq km
    headquarters: string;
    establishedDate: Date;
    contactInfo?: JurisdictionContact;
  };
  legalServices: LegalHotspot[];
}

export interface LegalBoundary {
  id: string;
  name: string;
  type: JurisdictionType;
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
  properties: {
    code: string;
    level: JurisdictionLevel;
    parentJurisdiction?: string;
    population?: number;
    area?: number; // in sq km
    establishedDate?: Date;
    headquarters?: string;
    contactInfo?: JurisdictionContact;
  };
}

export interface HotspotJurisdictionMapping {
  hotspotId: string;
  jurisdictions: {
    state: string;
    district: string;
    courtJurisdiction: string;
  };
  coordinates: [number, number];
  confidence: number; // 0-1 for boundary accuracy
}

export interface JurisdictionStatistics {
  jurisdictionId: string;
  jurisdictionName: string;
  jurisdictionType: JurisdictionType;
  hotspotCount: number;
  totalIncidents: number;
  totalAmount: number;
  riskDistribution: Record<RiskLevel, number>;
  fraudTypeDistribution: Record<FraudType, number>;
  trendAnalysis: {
    direction: TrendDirection;
    changePercentage: number;
    timeframe: string;
  };
  densityMetrics: {
    incidentsPerSqKm: number;
    incidentsPerCapita: number;
    hotspotsPerSqKm: number;
  };
}

export interface LayerStyle {
  color: string;
  weight: number;
  opacity: number;
  fillColor: string;
  fillOpacity: number;
  dashArray?: string;
}

export interface MarkerStyle {
  radius: number;
  color: string;
  weight: number;
  opacity: number;
  fillColor: string;
  fillOpacity: number;
}

export interface ClusterStyle {
  maxClusterRadius: number;
  disableClusteringAtZoom?: number;
  spiderfyOnMaxZoom: boolean;
  showCoverageOnHover: boolean;
  zoomToBoundsOnClick: boolean;
  iconCreateFunction?: (cluster: any) => any;
}

export interface HeatmapStyle {
  radius: number;
  blur: number;
  maxZoom: number;
  max: number;
  gradient?: Record<number, string>;
}

export interface HotspotStyles {
  marker: MarkerStyle;
  cluster: ClusterStyle;
  heatmap: HeatmapStyle;
}

export interface LegalMapConfig {
  defaultBoundaryType: JurisdictionType;
  enabledLayers: {
    stateBoundaries: boolean;
    districtBoundaries: boolean;
    courtJurisdictions: boolean;
    highCourtJurisdictions: boolean;
    hotspotMarkers: boolean;
    hotspotClusters: boolean;
    hotspotHeatmap: boolean;
  };
  boundaryStyles: {
    state: LayerStyle;
    district: LayerStyle;
    courtJurisdiction: LayerStyle;
    highCourtJurisdiction: LayerStyle;
  };
  hotspotStyles: HotspotStyles;
}

// Extended hotspot interface with jurisdiction context
export interface EnhancedHotspot extends Hotspot {
  jurisdictionMapping: HotspotJurisdictionMapping;
  legalContext: {
    applicableLaws: string[];
    jurisdictionalCourt: string;
    investigatingAgency: string;
    legalPrecedents?: string[];
  };
}

// India-specific legal boundary data structure
export interface IndiaLegalBoundaries {
  country: GeoJSON.Feature; // Complete India boundary
  states: GeoJSON.FeatureCollection; // All 28 states + 8 UTs
  districts: GeoJSON.FeatureCollection; // All 766 districts
  courtJurisdictions: GeoJSON.FeatureCollection; // High Court and District Court areas
}

// Jurisdiction hierarchy mapping for India
export interface JurisdictionHierarchy {
  [stateCode: string]: {
    name: string;
    districts: {
      [districtCode: string]: {
        name: string;
        courtJurisdiction: string;
        highCourtJurisdiction: string;
      };
    };
  };
}

// Validation functions for legal boundary data
export const validateLegalBoundary = (boundary: Partial<LegalBoundary>): string[] => {
  const errors: string[] = [];
  
  if (!boundary.id) errors.push('ID is required');
  if (!boundary.name) errors.push('Name is required');
  if (!boundary.type || !Object.values(JurisdictionType).includes(boundary.type)) {
    errors.push('Valid jurisdiction type is required');
  }
  if (!boundary.geometry) errors.push('Geometry is required');
  if (!boundary.properties) errors.push('Properties are required');
  if (boundary.properties && !boundary.properties.code) {
    errors.push('Properties code is required');
  }
  if (boundary.properties && !boundary.properties.level || 
      !Object.values(JurisdictionLevel).includes(boundary.properties.level)) {
    errors.push('Valid jurisdiction level is required');
  }
  
  return errors;
};

export const validateHotspotJurisdictionMapping = (mapping: Partial<HotspotJurisdictionMapping>): string[] => {
  const errors: string[] = [];
  
  if (!mapping.hotspotId) errors.push('Hotspot ID is required');
  if (!mapping.jurisdictions) errors.push('Jurisdictions are required');
  if (mapping.jurisdictions) {
    if (!mapping.jurisdictions.state) errors.push('State jurisdiction is required');
    if (!mapping.jurisdictions.district) errors.push('District jurisdiction is required');
    if (!mapping.jurisdictions.courtJurisdiction) errors.push('Court jurisdiction is required');
  }
  if (!mapping.coordinates || !Array.isArray(mapping.coordinates) || mapping.coordinates.length !== 2) {
    errors.push('Valid coordinates array [longitude, latitude] is required');
  }
  if (mapping.confidence === undefined || mapping.confidence < 0 || mapping.confidence > 1) {
    errors.push('Confidence must be between 0 and 1');
  }
  
  return errors;
};

export const validateJurisdictionStatistics = (stats: Partial<JurisdictionStatistics>): string[] => {
  const errors: string[] = [];
  
  if (!stats.jurisdictionId) errors.push('Jurisdiction ID is required');
  if (!stats.jurisdictionName) errors.push('Jurisdiction name is required');
  if (!stats.jurisdictionType || !Object.values(JurisdictionType).includes(stats.jurisdictionType)) {
    errors.push('Valid jurisdiction type is required');
  }
  if (stats.hotspotCount === undefined || stats.hotspotCount < 0) {
    errors.push('Hotspot count must be non-negative');
  }
  if (stats.totalIncidents === undefined || stats.totalIncidents < 0) {
    errors.push('Total incidents must be non-negative');
  }
  if (stats.totalAmount === undefined || stats.totalAmount < 0) {
    errors.push('Total amount must be non-negative');
  }
  if (!stats.riskDistribution) errors.push('Risk distribution is required');
  if (!stats.fraudTypeDistribution) errors.push('Fraud type distribution is required');
  if (!stats.trendAnalysis) errors.push('Trend analysis is required');
  if (!stats.densityMetrics) errors.push('Density metrics are required');
  
  return errors;
};

export const validateJurisdictionContact = (contact: Partial<JurisdictionContact>): string[] => {
  const errors: string[] = [];
  
  if (!contact.address) errors.push('Address is required');
  if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
    errors.push('Valid email format is required');
  }
  if (contact.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(contact.phone.replace(/[\s\-\(\)]/g, ''))) {
    errors.push('Valid phone number format is required');
  }
  
  return errors;
};

export const validateLegalMapConfig = (config: Partial<LegalMapConfig>): string[] => {
  const errors: string[] = [];
  
  if (!config.defaultBoundaryType || !Object.values(JurisdictionType).includes(config.defaultBoundaryType)) {
    errors.push('Valid default boundary type is required');
  }
  if (!config.enabledLayers) errors.push('Enabled layers configuration is required');
  if (!config.boundaryStyles) errors.push('Boundary styles configuration is required');
  if (!config.hotspotStyles) errors.push('Hotspot styles configuration is required');
  
  return errors;
};

export const validateLegalHotspot = (hotspot: Partial<LegalHotspot>): string[] => {
  const errors: string[] = [];
  
  if (!hotspot.id) errors.push('ID is required');
  if (!hotspot.name) errors.push('Name is required');
  if (!hotspot.location) errors.push('Location is required');
  if (!hotspot.serviceLevel || !Object.values(ServiceLevel).includes(hotspot.serviceLevel)) {
    errors.push('Valid service level is required');
  }
  if (!hotspot.dominantServiceType || !Object.values(LegalServiceType).includes(hotspot.dominantServiceType)) {
    errors.push('Valid dominant service type is required');
  }
  if (!hotspot.jurisdictionLevel || !['DISTRICT', 'STATE', 'HIGH_COURT', 'SUPREME_COURT'].includes(hotspot.jurisdictionLevel)) {
    errors.push('Valid jurisdiction level is required');
  }
  if (hotspot.serviceCount === undefined || hotspot.serviceCount < 0) {
    errors.push('Service count must be non-negative');
  }
  if (hotspot.totalCapacity === undefined || hotspot.totalCapacity < 0) {
    errors.push('Total capacity must be non-negative');
  }
  if (hotspot.averageProcessingTime === undefined || hotspot.averageProcessingTime < 0) {
    errors.push('Average processing time must be non-negative');
  }
  if (!hotspot.legalServices) errors.push('Legal services distribution is required');
  if (!hotspot.operationalHours) errors.push('Operational hours are required');
  if (!hotspot.accessibility) errors.push('Accessibility information is required');
  
  return errors;
};

export const validateJurisdictionBoundary = (boundary: Partial<JurisdictionBoundary>): string[] => {
  const errors: string[] = [];
  
  if (!boundary.id) errors.push('ID is required');
  if (!boundary.name) errors.push('Name is required');
  if (!boundary.type || !['DISTRICT', 'STATE', 'HIGH_COURT', 'POLICE_DISTRICT'].includes(boundary.type)) {
    errors.push('Valid boundary type is required');
  }
  if (!boundary.geometry) errors.push('Geometry is required');
  if (!boundary.properties) errors.push('Properties are required');
  if (boundary.properties) {
    if (!boundary.properties.code) errors.push('Properties code is required');
    if (!boundary.properties.headquarters) errors.push('Headquarters is required');
    if (boundary.properties.population === undefined || boundary.properties.population < 0) {
      errors.push('Population must be non-negative');
    }
    if (boundary.properties.area === undefined || boundary.properties.area <= 0) {
      errors.push('Area must be greater than 0');
    }
    if (!boundary.properties.establishedDate) errors.push('Established date is required');
  }
  if (!boundary.legalServices || !Array.isArray(boundary.legalServices)) {
    errors.push('Legal services must be an array');
  }
  
  return errors;
};