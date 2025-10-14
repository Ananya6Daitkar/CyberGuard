/**
 * Jurisdiction Service - Provides utilities for mapping coordinates to jurisdictions,
 * spatial queries for hotspot-jurisdiction assignment, and jurisdiction statistics calculation
 */

import { 
  LegalBoundary, 
  HotspotJurisdictionMapping, 
  JurisdictionStatistics, 
  JurisdictionType,
  JurisdictionLevel,
  TrendDirection
} from '../types/legal';
import { Hotspot, RiskLevel, FraudType } from '../types/fraud';
// Mock data for demonstration - in real implementation this would come from completeIndiaMap
const mockIndiaLegalBoundaries = {
  states: {
    features: [
      {
        properties: {
          code: 'MH',
          name: 'Maharashtra',
          population: 112374333,
          area: 307713,
          headquarters: 'Mumbai'
        },
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [72.6, 15.6], [80.9, 15.6], [80.9, 22.0], [72.6, 22.0], [72.6, 15.6]
          ]]
        }
      },
      {
        properties: {
          code: 'DL',
          name: 'Delhi',
          population: 16787941,
          area: 1484,
          headquarters: 'New Delhi'
        },
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [76.8, 28.4], [77.3, 28.4], [77.3, 28.9], [76.8, 28.9], [76.8, 28.4]
          ]]
        }
      },
      {
        properties: {
          code: 'KA',
          name: 'Karnataka',
          population: 61095297,
          area: 191791,
          headquarters: 'Bangalore'
        },
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [74.0, 11.5], [78.6, 11.5], [78.6, 18.4], [74.0, 18.4], [74.0, 11.5]
          ]]
        }
      }
    ]
  },
  districts: {
    features: [
      {
        properties: {
          code: 'MH_MUM',
          name: 'Mumbai',
          stateCode: 'MH',
          population: 12442373,
          area: 603,
          headquarters: 'Mumbai'
        },
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [72.7, 18.9], [73.0, 18.9], [73.0, 19.3], [72.7, 19.3], [72.7, 18.9]
          ]]
        }
      }
    ]
  },
  courtJurisdictions: {
    features: [
      {
        properties: {
          code: 'BOM_HC',
          name: 'Bombay High Court',
          type: 'high_court',
          parentCourt: 'Supreme Court',
          headquarters: 'Mumbai',
          contactInfo: {
            address: 'Fort, Mumbai',
            phone: '+91-22-2266-1602'
          }
        },
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [72.6, 15.6], [80.9, 15.6], [80.9, 22.0], [72.6, 22.0], [72.6, 15.6]
          ]]
        }
      }
    ]
  }
};

const mockJurisdictionHierarchy = {
  'MH': {
    name: 'Maharashtra',
    districts: {
      'MH_MUM': {
        name: 'Mumbai',
        courtJurisdiction: 'BOM_HC',
        highCourtJurisdiction: 'BOM_HC'
      }
    }
  }
};

/**
 * Point-in-polygon algorithm to check if a coordinate is within a boundary
 * Uses ray casting algorithm for polygon containment
 */
export function isPointInPolygon(
  point: [number, number], 
  polygon: number[][]
): boolean {
  const [x, y] = point;
  let inside = false;
  
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  
  return inside;
}

/**
 * Check if a point is within a GeoJSON geometry (Polygon or MultiPolygon)
 */
export function isPointInGeometry(
  point: [number, number],
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon
): boolean {
  if (geometry.type === 'Polygon') {
    // Check exterior ring (first coordinate array)
    const exteriorRing = geometry.coordinates[0];
    if (!isPointInPolygon(point, exteriorRing)) {
      return false;
    }
    
    // Check holes (remaining coordinate arrays)
    for (let i = 1; i < geometry.coordinates.length; i++) {
      const hole = geometry.coordinates[i];
      if (isPointInPolygon(point, hole)) {
        return false; // Point is in a hole
      }
    }
    
    return true;
  } else if (geometry.type === 'MultiPolygon') {
    // Check each polygon in the multipolygon
    for (const polygon of geometry.coordinates) {
      const exteriorRing = polygon[0];
      if (isPointInPolygon(point, exteriorRing)) {
        // Check holes for this polygon
        let inHole = false;
        for (let i = 1; i < polygon.length; i++) {
          const hole = polygon[i];
          if (isPointInPolygon(point, hole)) {
            inHole = true;
            break;
          }
        }
        if (!inHole) {
          return true;
        }
      }
    }
    return false;
  }
  
  return false;
}

/**
 * Find the jurisdiction (state, district, court) that contains a given coordinate
 */
export function findJurisdictionByCoordinate(
  coordinates: [number, number]
): {
  state?: LegalBoundary;
  district?: LegalBoundary;
  courtJurisdiction?: LegalBoundary;
  confidence: number;
} {
  const [longitude, latitude] = coordinates;
  
  // Validate coordinates are within India's bounds
  if (longitude < 68 || longitude > 98 || latitude < 6 || latitude > 38) {
    return { confidence: 0 };
  }
  
  let foundState: LegalBoundary | undefined;
  let foundDistrict: LegalBoundary | undefined;
  let foundCourtJurisdiction: LegalBoundary | undefined;
  let confidence = 0;
  
  // Find state
  for (const stateFeature of mockIndiaLegalBoundaries.states.features) {
    const boundary: LegalBoundary = {
      id: stateFeature.properties?.code || '',
      name: stateFeature.properties?.name || '',
      type: JurisdictionType.STATE,
      geometry: stateFeature.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon,
      properties: {
        code: stateFeature.properties.code,
        level: JurisdictionLevel.STATE,
        population: stateFeature.properties.population,
        area: stateFeature.properties.area,
        headquarters: stateFeature.properties.headquarters
      }
    };
    
    if (isPointInGeometry(coordinates, boundary.geometry)) {
      foundState = boundary;
      confidence = 0.7; // Base confidence for state match
      break;
    }
  }
  
  // Find district within the state
  if (foundState) {
    for (const districtFeature of mockIndiaLegalBoundaries.districts.features) {
      if (districtFeature.properties.stateCode === foundState.id) {
        const boundary: LegalBoundary = {
          id: districtFeature.properties.code,
          name: districtFeature.properties.name,
          type: JurisdictionType.DISTRICT,
          geometry: districtFeature.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon,
          properties: {
            code: districtFeature.properties.code,
            level: JurisdictionLevel.DISTRICT,
            parentJurisdiction: foundState.id,
            population: districtFeature.properties.population,
            area: districtFeature.properties.area,
            headquarters: districtFeature.properties.headquarters
          }
        };
        
        if (isPointInGeometry(coordinates, boundary.geometry)) {
          foundDistrict = boundary;
          confidence = 0.9; // Higher confidence for district match
          break;
        }
      }
    }
  }
  
  // Find court jurisdiction
  if (foundState) {
    for (const courtFeature of mockIndiaLegalBoundaries.courtJurisdictions.features) {
      const boundary: LegalBoundary = {
        id: courtFeature.properties.code,
        name: courtFeature.properties.name,
        type: JurisdictionType.COURT_JURISDICTION,
        geometry: courtFeature.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon,
        properties: {
          code: courtFeature.properties.code,
          level: courtFeature.properties.type === 'high_court' ? 
            JurisdictionLevel.HIGH_COURT : JurisdictionLevel.DISTRICT_COURT,
          parentJurisdiction: courtFeature.properties.parentCourt,
          headquarters: courtFeature.properties.headquarters,
          contactInfo: courtFeature.properties.contactInfo
        }
      };
      
      if (isPointInGeometry(coordinates, boundary.geometry)) {
        foundCourtJurisdiction = boundary;
        confidence = Math.max(confidence, 0.95); // Highest confidence for complete mapping
        break;
      }
    }
  }
  
  return {
    state: foundState,
    district: foundDistrict,
    courtJurisdiction: foundCourtJurisdiction,
    confidence
  };
}

/**
 * Map a hotspot to its jurisdictions
 */
export function mapHotspotToJurisdictions(hotspot: Hotspot): HotspotJurisdictionMapping {
  const coordinates: [number, number] = [hotspot.location.longitude, hotspot.location.latitude];
  const jurisdictions = findJurisdictionByCoordinate(coordinates);
  
  return {
    hotspotId: hotspot.id,
    jurisdictions: {
      state: jurisdictions.state?.name || 'Unknown',
      district: jurisdictions.district?.name || 'Unknown',
      courtJurisdiction: jurisdictions.courtJurisdiction?.name || 'Unknown'
    },
    coordinates,
    confidence: jurisdictions.confidence
  };
}

/**
 * Batch map multiple hotspots to their jurisdictions
 */
export function mapHotspotsToJurisdictions(hotspots: Hotspot[]): HotspotJurisdictionMapping[] {
  return hotspots.map(hotspot => mapHotspotToJurisdictions(hotspot));
}

/**
 * Get all hotspots within a specific jurisdiction
 */
export function getHotspotsInJurisdiction(
  hotspots: Hotspot[],
  jurisdictionId: string,
  jurisdictionType: JurisdictionType
): Hotspot[] {
  return hotspots.filter(hotspot => {
    const mapping = mapHotspotToJurisdictions(hotspot);
    
    switch (jurisdictionType) {
      case JurisdictionType.STATE:
        return mapping.jurisdictions.state === jurisdictionId;
      case JurisdictionType.DISTRICT:
        return mapping.jurisdictions.district === jurisdictionId;
      case JurisdictionType.COURT_JURISDICTION:
        return mapping.jurisdictions.courtJurisdiction === jurisdictionId;
      default:
        return false;
    }
  });
}

/**
 * Calculate statistics for a jurisdiction based on hotspots
 */
export function calculateJurisdictionStatistics(
  jurisdictionId: string,
  jurisdictionName: string,
  jurisdictionType: JurisdictionType,
  hotspots: Hotspot[],
  jurisdictionArea?: number,
  jurisdictionPopulation?: number
): JurisdictionStatistics {
  const jurisdictionHotspots = getHotspotsInJurisdiction(hotspots, jurisdictionName, jurisdictionType);
  
  // Calculate basic metrics
  const hotspotCount = jurisdictionHotspots.length;
  const totalIncidents = jurisdictionHotspots.reduce((sum, hotspot) => sum + hotspot.incidentCount, 0);
  const totalAmount = jurisdictionHotspots.reduce((sum, hotspot) => sum + hotspot.totalAmount, 0);
  
  // Calculate risk distribution
  const riskDistribution: Record<RiskLevel, number> = {
    [RiskLevel.LOW]: 0,
    [RiskLevel.MEDIUM]: 0,
    [RiskLevel.HIGH]: 0,
    [RiskLevel.CRITICAL]: 0
  };
  
  jurisdictionHotspots.forEach(hotspot => {
    riskDistribution[hotspot.riskLevel]++;
  });
  
  // Calculate fraud type distribution
  const fraudTypeDistribution: Record<FraudType, number> = {
    [FraudType.ATM]: 0,
    [FraudType.UPI]: 0,
    [FraudType.CARD]: 0,
    [FraudType.NET_BANKING]: 0
  };
  
  jurisdictionHotspots.forEach(hotspot => {
    fraudTypeDistribution[hotspot.dominantFraudType]++;
  });
  
  // Calculate trend analysis (simplified - would need historical data in real implementation)
  const trendAnalysis = {
    direction: TrendDirection.STABLE,
    changePercentage: 0,
    timeframe: "30 days"
  };
  
  // Calculate density metrics
  const densityMetrics = {
    incidentsPerSqKm: jurisdictionArea ? totalIncidents / jurisdictionArea : 0,
    incidentsPerCapita: jurisdictionPopulation ? (totalIncidents / jurisdictionPopulation) * 100000 : 0,
    hotspotsPerSqKm: jurisdictionArea ? hotspotCount / jurisdictionArea : 0
  };
  
  return {
    jurisdictionId,
    jurisdictionName,
    jurisdictionType,
    hotspotCount,
    totalIncidents,
    totalAmount,
    riskDistribution,
    fraudTypeDistribution,
    trendAnalysis,
    densityMetrics
  };
}

/**
 * Get jurisdiction hierarchy information
 */
export function getJurisdictionHierarchy(stateCode: string) {
  return mockJurisdictionHierarchy[stateCode];
}

/**
 * Find parent jurisdiction for a given jurisdiction
 */
export function findParentJurisdiction(
  jurisdictionCode: string,
  currentType: JurisdictionType
): LegalBoundary | null {
  if (currentType === JurisdictionType.STATE) {
    return null; // States have no parent
  }
  
  if (currentType === JurisdictionType.DISTRICT) {
    // Find the state this district belongs to
    for (const [stateCode, stateInfo] of Object.entries(mockJurisdictionHierarchy)) {
      if (stateInfo.districts[jurisdictionCode]) {
        const stateFeature = mockIndiaLegalBoundaries.states.features.find(
          feature => feature.properties.code === stateCode
        );
        
        if (stateFeature) {
          return {
            id: stateFeature.properties.code,
            name: stateFeature.properties.name,
            type: JurisdictionType.STATE,
            geometry: stateFeature.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon,
            properties: {
              code: stateFeature.properties.code,
              level: JurisdictionLevel.STATE,
              population: stateFeature.properties.population,
              area: stateFeature.properties.area,
              headquarters: stateFeature.properties.headquarters
            }
          };
        }
      }
    }
  }
  
  return null;
}

/**
 * Get all child jurisdictions for a given jurisdiction
 */
export function getChildJurisdictions(
  jurisdictionCode: string,
  currentType: JurisdictionType
): LegalBoundary[] {
  const children: LegalBoundary[] = [];
  
  if (currentType === JurisdictionType.STATE) {
    // Get all districts in this state
    const stateInfo = mockJurisdictionHierarchy[jurisdictionCode];
    if (stateInfo) {
      for (const [districtCode, districtInfo] of Object.entries(stateInfo.districts)) {
        const districtFeature = mockIndiaLegalBoundaries.districts.features.find(
          feature => feature.properties.code === districtCode
        );
        
        if (districtFeature) {
          children.push({
            id: districtFeature.properties.code,
            name: districtFeature.properties.name,
            type: JurisdictionType.DISTRICT,
            geometry: districtFeature.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon,
            properties: {
              code: districtFeature.properties.code,
              level: JurisdictionLevel.DISTRICT,
              parentJurisdiction: jurisdictionCode,
              population: districtFeature.properties.population,
              area: districtFeature.properties.area,
              headquarters: districtFeature.properties.headquarters
            }
          });
        }
      }
    }
  }
  
  return children;
}

/**
 * Spatial query to find all jurisdictions within a bounding box
 */
export function findJurisdictionsInBounds(
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  },
  jurisdictionType: JurisdictionType
): LegalBoundary[] {
  const results: LegalBoundary[] = [];
  let features: any[] = [];
  
  switch (jurisdictionType) {
    case JurisdictionType.STATE:
      features = mockIndiaLegalBoundaries.states.features;
      break;
    case JurisdictionType.DISTRICT:
      features = mockIndiaLegalBoundaries.districts.features;
      break;
    case JurisdictionType.COURT_JURISDICTION:
      features = mockIndiaLegalBoundaries.courtJurisdictions.features;
      break;
  }
  
  for (const feature of features) {
    // Simple bounding box intersection check
    // In a real implementation, you'd use a proper spatial index
    const geometry = feature.geometry;
    let intersects = false;
    
    if (geometry.type === 'Polygon') {
      const coords = geometry.coordinates[0];
      for (const [lng, lat] of coords) {
        if (lng >= bounds.west && lng <= bounds.east && 
            lat >= bounds.south && lat <= bounds.north) {
          intersects = true;
          break;
        }
      }
    } else if (geometry.type === 'MultiPolygon') {
      for (const polygon of geometry.coordinates) {
        const coords = polygon[0];
        for (const [lng, lat] of coords) {
          if (lng >= bounds.west && lng <= bounds.east && 
              lat >= bounds.south && lat <= bounds.north) {
            intersects = true;
            break;
          }
        }
        if (intersects) break;
      }
    }
    
    if (intersects) {
      results.push({
        id: feature.properties.code,
        name: feature.properties.name,
        type: jurisdictionType,
        geometry: feature.geometry,
        properties: {
          code: feature.properties.code,
          level: feature.properties.level || 
            (jurisdictionType === JurisdictionType.STATE ? JurisdictionLevel.STATE : 
             jurisdictionType === JurisdictionType.DISTRICT ? JurisdictionLevel.DISTRICT :
             JurisdictionLevel.HIGH_COURT),
          parentJurisdiction: feature.properties.parentJurisdiction,
          population: feature.properties.population,
          area: feature.properties.area,
          headquarters: feature.properties.headquarters,
          contactInfo: feature.properties.contactInfo
        }
      });
    }
  }
  
  return results;
}

/**
 * Calculate confidence score for hotspot-jurisdiction mapping
 */
export function calculateMappingConfidence(
  coordinates: [number, number],
  jurisdictions: {
    state?: LegalBoundary;
    district?: LegalBoundary;
    courtJurisdiction?: LegalBoundary;
  }
): number {
  let confidence = 0;
  
  if (jurisdictions.state) {
    confidence += 0.3; // Base confidence for state mapping
  }
  
  if (jurisdictions.district) {
    confidence += 0.4; // Additional confidence for district mapping
  }
  
  if (jurisdictions.courtJurisdiction) {
    confidence += 0.3; // Additional confidence for court jurisdiction mapping
  }
  
  // Reduce confidence if coordinates are near boundaries
  // This is a simplified implementation - real implementation would use buffer zones
  const [lng, lat] = coordinates;
  if (lng < 69 || lng > 97 || lat < 7 || lat > 37) {
    confidence *= 0.8; // Reduce confidence for border areas
  }
  
  return Math.min(confidence, 1.0);
}

/**
 * Main service object with all jurisdiction-related functions
 */
export const jurisdictionService = {
  /**
   * Get all legal boundaries
   */
  async getBoundaries(): Promise<LegalBoundary[]> {
    const boundaries: LegalBoundary[] = [];
    
    // Add state boundaries
    for (const stateFeature of mockIndiaLegalBoundaries.states.features) {
      boundaries.push({
        id: stateFeature.properties.code,
        name: stateFeature.properties.name,
        type: JurisdictionType.STATE,
        geometry: stateFeature.geometry as GeoJSON.Polygon,
        properties: {
          code: stateFeature.properties.code,
          level: JurisdictionLevel.STATE,
          population: stateFeature.properties.population,
          area: stateFeature.properties.area,
          headquarters: stateFeature.properties.headquarters
        }
      });
    }
    
    // Add district boundaries
    for (const districtFeature of mockIndiaLegalBoundaries.districts.features) {
      boundaries.push({
        id: districtFeature.properties.code,
        name: districtFeature.properties.name,
        type: JurisdictionType.DISTRICT,
        geometry: districtFeature.geometry as GeoJSON.Polygon,
        properties: {
          code: districtFeature.properties.code,
          level: JurisdictionLevel.DISTRICT,
          parentJurisdiction: districtFeature.properties.stateCode,
          population: districtFeature.properties.population,
          area: districtFeature.properties.area,
          headquarters: districtFeature.properties.headquarters
        }
      });
    }
    
    // Add court jurisdiction boundaries
    for (const courtFeature of mockIndiaLegalBoundaries.courtJurisdictions.features) {
      boundaries.push({
        id: courtFeature.properties.code,
        name: courtFeature.properties.name,
        type: JurisdictionType.COURT_JURISDICTION,
        geometry: courtFeature.geometry as GeoJSON.Polygon,
        properties: {
          code: courtFeature.properties.code,
          level: courtFeature.properties.type === 'high_court' ? 
            JurisdictionLevel.HIGH_COURT : JurisdictionLevel.DISTRICT_COURT,
          parentJurisdiction: courtFeature.properties.parentCourt,
          headquarters: courtFeature.properties.headquarters,
          contactInfo: courtFeature.properties.contactInfo
        }
      });
    }
    
    return boundaries;
  },

  /**
   * Calculate jurisdiction statistics for all jurisdictions
   */
  async calculateJurisdictionStatistics(
    boundaries: LegalBoundary[],
    hotspots: Hotspot[]
  ): Promise<JurisdictionStatistics[]> {
    const stats: JurisdictionStatistics[] = [];
    
    for (const boundary of boundaries) {
      const jurisdictionStats = calculateJurisdictionStatistics(
        boundary.id,
        boundary.name,
        boundary.type,
        hotspots,
        boundary.properties.area,
        boundary.properties.population
      );
      stats.push(jurisdictionStats);
    }
    
    return stats;
  },

  /**
   * Map hotspot to jurisdictions
   */
  mapHotspotToJurisdictions,
  
  /**
   * Get hotspots in jurisdiction
   */
  getHotspotsInJurisdiction,
  
  /**
   * Find jurisdiction by coordinate
   */
  findJurisdictionByCoordinate,
  
  /**
   * Calculate mapping confidence
   */
  calculateMappingConfidence,
  
  /**
   * Validate jurisdiction mapping
   */
  validateJurisdictionMapping
};

/**
 * Validate jurisdiction mapping data
 */
export function validateJurisdictionMapping(
  mapping: HotspotJurisdictionMapping
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!mapping.hotspotId) {
    errors.push('Hotspot ID is required');
  }
  
  if (!mapping.coordinates || mapping.coordinates.length !== 2) {
    errors.push('Valid coordinates are required');
  }
  
  if (mapping.confidence < 0 || mapping.confidence > 1) {
    errors.push('Confidence must be between 0 and 1');
  }
  
  if (!mapping.jurisdictions.state) {
    errors.push('State jurisdiction is required');
  }
  
  if (!mapping.jurisdictions.district) {
    errors.push('District jurisdiction is required');
  }
  
  if (!mapping.jurisdictions.courtJurisdiction) {
    errors.push('Court jurisdiction is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}