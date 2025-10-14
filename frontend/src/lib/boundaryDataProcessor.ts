/**
 * Boundary Data Processing Utilities
 * Provides functions to parse, validate, and optimize GeoJSON boundary data
 */

import { LegalBoundary, JurisdictionType, JurisdictionLevel } from '../types/legal';

/**
 * Validate GeoJSON geometry structure
 */
export function validateGeoJSONGeometry(
  geometry: any
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!geometry) {
    errors.push('Geometry is required');
    return { isValid: false, errors };
  }
  
  if (!geometry.type) {
    errors.push('Geometry type is required');
  }
  
  if (!['Polygon', 'MultiPolygon'].includes(geometry.type)) {
    errors.push('Geometry type must be Polygon or MultiPolygon');
  }
  
  if (!geometry.coordinates || !Array.isArray(geometry.coordinates)) {
    errors.push('Geometry coordinates are required and must be an array');
  }
  
  if (geometry.type === 'Polygon') {
    if (!Array.isArray(geometry.coordinates[0])) {
      errors.push('Polygon coordinates must contain at least one ring');
    } else {
      // Validate each ring
      geometry.coordinates.forEach((ring: any, index: number) => {
        if (!Array.isArray(ring) || ring.length < 4) {
          errors.push(`Ring ${index} must have at least 4 coordinates`);
        } else {
          // Check if ring is closed
          const first = ring[0];
          const last = ring[ring.length - 1];
          if (first[0] !== last[0] || first[1] !== last[1]) {
            errors.push(`Ring ${index} must be closed (first and last coordinates must be the same)`);
          }
          
          // Validate coordinate format
          ring.forEach((coord: any, coordIndex: number) => {
            if (!Array.isArray(coord) || coord.length < 2) {
              errors.push(`Invalid coordinate at ring ${index}, position ${coordIndex}`);
            } else {
              const [lng, lat] = coord;
              if (typeof lng !== 'number' || typeof lat !== 'number') {
                errors.push(`Coordinates must be numbers at ring ${index}, position ${coordIndex}`);
              }
              if (lng < -180 || lng > 180) {
                errors.push(`Longitude out of range at ring ${index}, position ${coordIndex}`);
              }
              if (lat < -90 || lat > 90) {
                errors.push(`Latitude out of range at ring ${index}, position ${coordIndex}`);
              }
            }
          });
        }
      });
    }
  } else if (geometry.type === 'MultiPolygon') {
    if (!Array.isArray(geometry.coordinates[0])) {
      errors.push('MultiPolygon coordinates must contain at least one polygon');
    } else {
      geometry.coordinates.forEach((polygon: any, polygonIndex: number) => {
        if (!Array.isArray(polygon) || polygon.length === 0) {
          errors.push(`Polygon ${polygonIndex} in MultiPolygon is invalid`);
        } else {
          polygon.forEach((ring: any, ringIndex: number) => {
            if (!Array.isArray(ring) || ring.length < 4) {
              errors.push(`Ring ${ringIndex} in polygon ${polygonIndex} must have at least 4 coordinates`);
            } else {
              // Check if ring is closed
              const first = ring[0];
              const last = ring[ring.length - 1];
              if (first[0] !== last[0] || first[1] !== last[1]) {
                errors.push(`Ring ${ringIndex} in polygon ${polygonIndex} must be closed`);
              }
            }
          });
        }
      });
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate coordinate precision and ensure they're within India's bounds
 */
export function validateCoordinatesForIndia(
  coordinates: [number, number]
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const [longitude, latitude] = coordinates;
  
  // India's approximate bounding box
  const INDIA_BOUNDS = {
    minLng: 68.0,
    maxLng: 98.0,
    minLat: 6.0,
    maxLat: 38.0
  };
  
  if (longitude < INDIA_BOUNDS.minLng || longitude > INDIA_BOUNDS.maxLng) {
    errors.push(`Longitude ${longitude} is outside India's bounds`);
  }
  
  if (latitude < INDIA_BOUNDS.minLat || latitude > INDIA_BOUNDS.maxLat) {
    errors.push(`Latitude ${latitude} is outside India's bounds`);
  }
  
  // Check coordinate precision (too many decimal places can cause performance issues)
  const lngPrecision = (longitude.toString().split('.')[1] || '').length;
  const latPrecision = (latitude.toString().split('.')[1] || '').length;
  
  if (lngPrecision > 6) {
    errors.push('Longitude precision should not exceed 6 decimal places');
  }
  
  if (latPrecision > 6) {
    errors.push('Latitude precision should not exceed 6 decimal places');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Transform coordinates from one projection to another (simplified implementation)
 * In a real application, you'd use a proper projection library like proj4js
 */
export function transformCoordinates(
  coordinates: [number, number],
  fromProjection: string = 'EPSG:4326',
  toProjection: string = 'EPSG:4326'
): [number, number] {
  // For now, we assume all coordinates are in WGS84 (EPSG:4326)
  // In a real implementation, you'd use proj4js or similar library
  if (fromProjection === toProjection) {
    return coordinates;
  }
  
  // Placeholder for coordinate transformation
  console.warn('Coordinate transformation not implemented. Using original coordinates.');
  return coordinates;
}

/**
 * Simplify boundary geometry using Douglas-Peucker algorithm
 * Reduces the number of points while preserving the general shape
 */
export function simplifyBoundary(
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon,
  tolerance: number = 0.001
): GeoJSON.Polygon | GeoJSON.MultiPolygon {
  if (geometry.type === 'Polygon') {
    return {
      type: 'Polygon',
      coordinates: geometry.coordinates.map(ring => 
        douglasPeucker(ring, tolerance)
      )
    };
  } else if (geometry.type === 'MultiPolygon') {
    return {
      type: 'MultiPolygon',
      coordinates: geometry.coordinates.map(polygon =>
        polygon.map(ring => douglasPeucker(ring, tolerance))
      )
    };
  }
  
  return geometry;
}

/**
 * Douglas-Peucker line simplification algorithm
 */
function douglasPeucker(
  points: number[][],
  tolerance: number
): number[][] {
  if (points.length <= 2) {
    return points;
  }
  
  // Find the point with the maximum distance from the line between first and last points
  let maxDistance = 0;
  let maxIndex = 0;
  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  
  for (let i = 1; i < points.length - 1; i++) {
    const distance = perpendicularDistance(points[i], firstPoint, lastPoint);
    if (distance > maxDistance) {
      maxDistance = distance;
      maxIndex = i;
    }
  }
  
  // If the maximum distance is greater than tolerance, recursively simplify
  if (maxDistance > tolerance) {
    const leftSegment = douglasPeucker(points.slice(0, maxIndex + 1), tolerance);
    const rightSegment = douglasPeucker(points.slice(maxIndex), tolerance);
    
    // Combine the segments, removing the duplicate point at the junction
    return leftSegment.slice(0, -1).concat(rightSegment);
  } else {
    // If the maximum distance is within tolerance, return just the endpoints
    return [firstPoint, lastPoint];
  }
}

/**
 * Calculate perpendicular distance from a point to a line
 */
function perpendicularDistance(
  point: number[],
  lineStart: number[],
  lineEnd: number[]
): number {
  const [px, py] = point;
  const [x1, y1] = lineStart;
  const [x2, y2] = lineEnd;
  
  const A = px - x1;
  const B = py - y1;
  const C = x2 - x1;
  const D = y2 - y1;
  
  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  
  if (lenSq === 0) {
    // Line start and end are the same point
    return Math.sqrt(A * A + B * B);
  }
  
  const param = dot / lenSq;
  
  let xx: number, yy: number;
  
  if (param < 0) {
    xx = x1;
    yy = y1;
  } else if (param > 1) {
    xx = x2;
    yy = y2;
  } else {
    xx = x1 + param * C;
    yy = y1 + param * D;
  }
  
  const dx = px - xx;
  const dy = py - yy;
  
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculate the area of a polygon in square kilometers
 */
export function calculatePolygonArea(
  coordinates: number[][]
): number {
  if (coordinates.length < 3) {
    return 0;
  }
  
  let area = 0;
  const earthRadius = 6371; // Earth's radius in kilometers
  
  for (let i = 0; i < coordinates.length - 1; i++) {
    const [lng1, lat1] = coordinates[i];
    const [lng2, lat2] = coordinates[i + 1];
    
    const lat1Rad = (lat1 * Math.PI) / 180;
    const lat2Rad = (lat2 * Math.PI) / 180;
    const deltaLng = ((lng2 - lng1) * Math.PI) / 180;
    
    area += deltaLng * (2 + Math.sin(lat1Rad) + Math.sin(lat2Rad));
  }
  
  area = Math.abs(area * earthRadius * earthRadius) / 2;
  return area;
}

/**
 * Calculate the centroid of a polygon
 */
export function calculatePolygonCentroid(
  coordinates: number[][]
): [number, number] {
  if (coordinates.length === 0) {
    return [0, 0];
  }
  
  let totalLng = 0;
  let totalLat = 0;
  let totalPoints = 0;
  
  for (const [lng, lat] of coordinates) {
    totalLng += lng;
    totalLat += lat;
    totalPoints++;
  }
  
  return [totalLng / totalPoints, totalLat / totalPoints];
}

/**
 * Parse and validate a complete legal boundary from GeoJSON feature
 */
export function parseLegalBoundaryFromFeature(
  feature: any,
  jurisdictionType: JurisdictionType
): { boundary: LegalBoundary | null; errors: string[] } {
  const errors: string[] = [];
  
  if (!feature) {
    errors.push('Feature is required');
    return { boundary: null, errors };
  }
  
  if (!feature.properties) {
    errors.push('Feature properties are required');
    return { boundary: null, errors };
  }
  
  if (!feature.geometry) {
    errors.push('Feature geometry is required');
    return { boundary: null, errors };
  }
  
  // Validate geometry
  const geometryValidation = validateGeoJSONGeometry(feature.geometry);
  if (!geometryValidation.isValid) {
    errors.push(...geometryValidation.errors);
    return { boundary: null, errors };
  }
  
  // Extract required properties
  const { name, code, type, population, area, headquarters, establishedDate, contactInfo } = feature.properties;
  
  if (!name) {
    errors.push('Boundary name is required');
  }
  
  if (!code) {
    errors.push('Boundary code is required');
  }
  
  // Determine jurisdiction level based on type
  let level: JurisdictionLevel;
  switch (jurisdictionType) {
    case JurisdictionType.STATE:
      level = JurisdictionLevel.STATE;
      break;
    case JurisdictionType.DISTRICT:
      level = JurisdictionLevel.DISTRICT;
      break;
    case JurisdictionType.COURT_JURISDICTION:
      level = type === 'high_court' ? JurisdictionLevel.HIGH_COURT : JurisdictionLevel.DISTRICT_COURT;
      break;
    default:
      level = JurisdictionLevel.STATE;
  }
  
  if (errors.length > 0) {
    return { boundary: null, errors };
  }
  
  const boundary: LegalBoundary = {
    id: code,
    name,
    type: jurisdictionType,
    geometry: feature.geometry,
    properties: {
      code,
      level,
      population,
      area,
      headquarters,
      establishedDate: establishedDate ? new Date(establishedDate) : undefined,
      contactInfo
    }
  };
  
  return { boundary, errors: [] };
}

/**
 * Optimize boundary data for performance
 */
export function optimizeBoundaryForPerformance(
  boundary: LegalBoundary,
  options: {
    simplifyTolerance?: number;
    maxPoints?: number;
    removeHoles?: boolean;
  } = {}
): LegalBoundary {
  const {
    simplifyTolerance = 0.001,
    maxPoints = 1000,
    removeHoles = false
  } = options;
  
  let optimizedGeometry = boundary.geometry;
  
  // Simplify geometry
  optimizedGeometry = simplifyBoundary(optimizedGeometry, simplifyTolerance);
  
  // Remove holes if requested (for performance)
  if (removeHoles) {
    if (optimizedGeometry.type === 'Polygon') {
      optimizedGeometry = {
        type: 'Polygon',
        coordinates: [optimizedGeometry.coordinates[0]] // Keep only exterior ring
      };
    } else if (optimizedGeometry.type === 'MultiPolygon') {
      optimizedGeometry = {
        type: 'MultiPolygon',
        coordinates: optimizedGeometry.coordinates.map(polygon => [polygon[0]]) // Keep only exterior rings
      };
    }
  }
  
  // Further simplify if still too many points
  if (optimizedGeometry.type === 'Polygon') {
    const totalPoints = optimizedGeometry.coordinates.reduce((sum, ring) => sum + ring.length, 0);
    if (totalPoints > maxPoints) {
      const newTolerance = simplifyTolerance * 2;
      optimizedGeometry = simplifyBoundary(optimizedGeometry, newTolerance);
    }
  }
  
  return {
    ...boundary,
    geometry: optimizedGeometry
  };
}

/**
 * Validate boundary intersection (check if boundaries overlap correctly)
 */
export function validateBoundaryIntersection(
  boundary1: LegalBoundary,
  boundary2: LegalBoundary
): { hasIntersection: boolean; isContained: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // This is a simplified implementation
  // In a real application, you'd use a proper geometric library like Turf.js
  
  // For now, we'll do a basic bounding box check
  const bbox1 = calculateBoundingBox(boundary1.geometry);
  const bbox2 = calculateBoundingBox(boundary2.geometry);
  
  const hasIntersection = !(
    bbox1.maxLng < bbox2.minLng ||
    bbox2.maxLng < bbox1.minLng ||
    bbox1.maxLat < bbox2.minLat ||
    bbox2.maxLat < bbox1.minLat
  );
  
  // Check if one boundary is contained within another
  const isContained = (
    bbox1.minLng >= bbox2.minLng &&
    bbox1.maxLng <= bbox2.maxLng &&
    bbox1.minLat >= bbox2.minLat &&
    bbox1.maxLat <= bbox2.maxLat
  ) || (
    bbox2.minLng >= bbox1.minLng &&
    bbox2.maxLng <= bbox1.maxLng &&
    bbox2.minLat >= bbox1.minLat &&
    bbox2.maxLat <= bbox1.maxLat
  );
  
  return {
    hasIntersection,
    isContained,
    errors
  };
}

/**
 * Calculate bounding box for a geometry
 */
function calculateBoundingBox(
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon
): { minLng: number; maxLng: number; minLat: number; maxLat: number } {
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  
  const processCoordinates = (coords: number[][]) => {
    for (const [lng, lat] of coords) {
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    }
  };
  
  if (geometry.type === 'Polygon') {
    geometry.coordinates.forEach(processCoordinates);
  } else if (geometry.type === 'MultiPolygon') {
    geometry.coordinates.forEach(polygon => {
      polygon.forEach(processCoordinates);
    });
  }
  
  return { minLng, maxLng, minLat, maxLat };
}

/**
 * Create a simplified version of boundary data for different zoom levels
 */
export function createMultiResolutionBoundary(
  boundary: LegalBoundary
): {
  high: LegalBoundary;    // For zoom levels 10+
  medium: LegalBoundary;  // For zoom levels 6-9
  low: LegalBoundary;     // For zoom levels 0-5
} {
  return {
    high: boundary, // Original resolution
    medium: optimizeBoundaryForPerformance(boundary, { 
      simplifyTolerance: 0.005,
      maxPoints: 500 
    }),
    low: optimizeBoundaryForPerformance(boundary, { 
      simplifyTolerance: 0.01,
      maxPoints: 100,
      removeHoles: true 
    })
  };
}