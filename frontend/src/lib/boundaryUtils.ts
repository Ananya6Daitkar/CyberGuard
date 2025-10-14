// Boundary data processing utilities for legal jurisdiction mapping

import { 
  LegalBoundary, 
  JurisdictionType, 
  JurisdictionLevel,
  HotspotJurisdictionMapping,
  IndiaLegalBoundaries,
  validateLegalBoundary,
  validateHotspotJurisdictionMapping
} from '../types/legal';
import { Hotspot } from '../types/fraud';

// GeoJSON validation and parsing utilities
export const validateGeoJSONGeometry = (geometry: any): boolean => {
  if (!geometry || typeof geometry !== 'object') {
    return false;
  }

  const validTypes = ['Polygon', 'MultiPolygon', 'Point', 'LineString', 'MultiPoint', 'MultiLineString'];
  if (!validTypes.includes(geometry.type)) {
    return false;
  }

  if (!geometry.coordinates || !Array.isArray(geometry.coordinates)) {
    return false;
  }

  return true;
};

export const validateGeoJSONFeature = (feature: any): boolean => {
  if (!feature || typeof feature !== 'object') {
    return false;
  }

  if (feature.type !== 'Feature') {
    return false;
  }

  if (!validateGeoJSONGeometry(feature.geometry)) {
    return false;
  }

  return true;
};

export const validateGeoJSONFeatureCollection = (collection: any): boolean => {
  if (!collection || typeof collection !== 'object') {
    return false;
  }

  if (collection.type !== 'FeatureCollection') {
    return false;
  }

  if (!collection.features || !Array.isArray(collection.features)) {
    return false;
  }

  return collection.features.every(validateGeoJSONFeature);
};

// Coordinate validation and transformation utilities
export const validateCoordinates = (coordinates: [number, number]): boolean => {
  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    return false;
  }

  const [longitude, latitude] = coordinates;
  
  // Check if coordinates are valid numbers
  if (typeof longitude !== 'number' || typeof latitude !== 'number') {
    return false;
  }

  // Check if coordinates are within valid ranges
  if (longitude < -180 || longitude > 180) {
    return false;
  }

  if (latitude < -90 || latitude > 90) {
    return false;
  }

  return true;
};

export const validateIndiaCoordinates = (coordinates: [number, number]): boolean => {
  if (!validateCoordinates(coordinates)) {
    return false;
  }

  const [longitude, latitude] = coordinates;
  
  // India's approximate bounding box
  const indiaBounds = {
    minLat: 6.4,    // Southernmost point (Indira Point)
    maxLat: 37.6,   // Northernmost point (Siachen Glacier)
    minLng: 68.7,   // Westernmost point (Gujarat)
    maxLng: 97.25   // Easternmost point (Arunachal Pradesh)
  };

  return (
    latitude >= indiaBounds.minLat &&
    latitude <= indiaBounds.maxLat &&
    longitude >= indiaBounds.minLng &&
    longitude <= indiaBounds.maxLng
  );
};

export const transformCoordinates = (
  coordinates: [number, number],
  fromProjection: string = 'EPSG:4326',
  toProjection: string = 'EPSG:4326'
): [number, number] => {
  // For now, we'll assume WGS84 (EPSG:4326) as the standard
  // In a real implementation, you might use a library like proj4js
  if (fromProjection === toProjection) {
    return coordinates;
  }
  
  // Placeholder for coordinate transformation logic
  console.warn('Coordinate transformation not implemented. Using original coordinates.');
  return coordinates;
};

// Boundary simplification utilities for performance optimization
export const calculatePolygonArea = (coordinates: number[][][]): number => {
  // Simple area calculation using shoelace formula
  // This is a simplified version - for production, consider using turf.js
  if (!coordinates || coordinates.length === 0) {
    return 0;
  }

  const ring = coordinates[0]; // Use outer ring for area calculation
  if (ring.length < 3) {
    return 0;
  }

  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];
    area += (x1 * y2) - (x2 * y1);
  }

  return Math.abs(area) / 2;
};

export const simplifyPolygon = (
  coordinates: number[][][],
  tolerance: number = 0.001
): number[][][] => {
  // Douglas-Peucker algorithm implementation for polygon simplification
  // This is a simplified version - for production, consider using turf.js
  
  const simplifyRing = (ring: number[][], tolerance: number): number[][] => {
    if (ring.length <= 2) {
      return ring;
    }

    // Find the point with maximum distance from the line segment
    let maxDistance = 0;
    let maxIndex = 0;
    const start = ring[0];
    const end = ring[ring.length - 1];

    for (let i = 1; i < ring.length - 1; i++) {
      const distance = pointToLineDistance(ring[i], start, end);
      if (distance > maxDistance) {
        maxDistance = distance;
        maxIndex = i;
      }
    }

    // If max distance is greater than tolerance, recursively simplify
    if (maxDistance > tolerance) {
      const leftSegment = simplifyRing(ring.slice(0, maxIndex + 1), tolerance);
      const rightSegment = simplifyRing(ring.slice(maxIndex), tolerance);
      
      // Combine segments, removing duplicate point
      return [...leftSegment.slice(0, -1), ...rightSegment];
    } else {
      // Return simplified segment
      return [start, end];
    }
  };

  return coordinates.map(ring => simplifyRing(ring, tolerance));
};

const pointToLineDistance = (
  point: number[],
  lineStart: number[],
  lineEnd: number[]
): number => {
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
    return Math.sqrt(A * A + B * B);
  }

  const param = dot / lenSq;
  let xx, yy;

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
};

// Boundary data parsing and processing functions
export const parseLegalBoundaryData = (
  geoJsonData: any,
  jurisdictionType: JurisdictionType,
  jurisdictionLevel: JurisdictionLevel
): LegalBoundary[] => {
  const boundaries: LegalBoundary[] = [];
  
  if (!validateGeoJSONFeatureCollection(geoJsonData)) {
    throw new Error('Invalid GeoJSON FeatureCollection provided');
  }

  geoJsonData.features.forEach((feature: any, index: number) => {
    try {
      const boundary: LegalBoundary = {
        id: feature.properties?.id || feature.properties?.code || `boundary_${index}`,
        name: feature.properties?.name || feature.properties?.NAME || `Unnamed Boundary ${index}`,
        type: jurisdictionType,
        geometry: feature.geometry,
        properties: {
          code: feature.properties?.code || feature.properties?.CODE || `CODE_${index}`,
          level: jurisdictionLevel,
          parentJurisdiction: feature.properties?.parent || feature.properties?.PARENT,
          population: feature.properties?.population || feature.properties?.POPULATION,
          area: feature.properties?.area || feature.properties?.AREA,
          establishedDate: feature.properties?.established ? new Date(feature.properties.established) : undefined,
          headquarters: feature.properties?.headquarters || feature.properties?.HEADQUARTERS,
          contactInfo: feature.properties?.contact ? {
            address: feature.properties.contact.address || '',
            phone: feature.properties.contact.phone,
            email: feature.properties.contact.email,
            website: feature.properties.contact.website,
            emergencyContact: feature.properties.contact.emergency
          } : undefined
        }
      };

      const validationErrors = validateLegalBoundary(boundary);
      if (validationErrors.length === 0) {
        boundaries.push(boundary);
      } else {
        console.warn(`Skipping invalid boundary at index ${index}:`, validationErrors);
      }
    } catch (error) {
      console.error(`Error parsing boundary at index ${index}:`, error);
    }
  });

  return boundaries;
};

export const optimizeBoundaryData = (
  boundaries: LegalBoundary[],
  simplificationTolerance: number = 0.001
): LegalBoundary[] => {
  return boundaries.map(boundary => {
    try {
      let optimizedGeometry = boundary.geometry;

      if (boundary.geometry.type === 'Polygon') {
        optimizedGeometry = {
          ...boundary.geometry,
          coordinates: simplifyPolygon(boundary.geometry.coordinates, simplificationTolerance)
        };
      } else if (boundary.geometry.type === 'MultiPolygon') {
        optimizedGeometry = {
          ...boundary.geometry,
          coordinates: boundary.geometry.coordinates.map(polygon =>
            simplifyPolygon(polygon, simplificationTolerance)
          )
        };
      }

      return {
        ...boundary,
        geometry: optimizedGeometry
      };
    } catch (error) {
      console.error(`Error optimizing boundary ${boundary.id}:`, error);
      return boundary; // Return original if optimization fails
    }
  });
};

// Hotspot-jurisdiction mapping utilities
export const mapHotspotToJurisdiction = (
  hotspot: Hotspot,
  boundaries: LegalBoundary[]
): HotspotJurisdictionMapping | null => {
  const coordinates: [number, number] = [
    hotspot.location.longitude,
    hotspot.location.latitude
  ];

  if (!validateIndiaCoordinates(coordinates)) {
    console.warn(`Hotspot ${hotspot.id} coordinates are outside India bounds`);
    return null;
  }

  const jurisdictions = {
    state: '',
    district: '',
    courtJurisdiction: ''
  };

  let confidence = 0;

  // Find matching jurisdictions for the hotspot coordinates
  boundaries.forEach(boundary => {
    if (isPointInBoundary(coordinates, boundary.geometry)) {
      switch (boundary.type) {
        case JurisdictionType.STATE:
          jurisdictions.state = boundary.id;
          confidence = Math.max(confidence, 0.8);
          break;
        case JurisdictionType.DISTRICT:
          jurisdictions.district = boundary.id;
          confidence = Math.max(confidence, 0.9);
          break;
        case JurisdictionType.COURT_JURISDICTION:
          jurisdictions.courtJurisdiction = boundary.id;
          confidence = Math.max(confidence, 1.0);
          break;
      }
    }
  });

  // If we couldn't find all jurisdictions, try to find the nearest ones
  if (!jurisdictions.state || !jurisdictions.district || !jurisdictions.courtJurisdiction) {
    const nearestBoundaries = findNearestBoundaries(coordinates, boundaries);
    
    if (!jurisdictions.state && nearestBoundaries.state) {
      jurisdictions.state = nearestBoundaries.state.id;
      confidence = Math.min(confidence, 0.6);
    }
    if (!jurisdictions.district && nearestBoundaries.district) {
      jurisdictions.district = nearestBoundaries.district.id;
      confidence = Math.min(confidence, 0.7);
    }
    if (!jurisdictions.courtJurisdiction && nearestBoundaries.courtJurisdiction) {
      jurisdictions.courtJurisdiction = nearestBoundaries.courtJurisdiction.id;
      confidence = Math.min(confidence, 0.8);
    }
  }

  if (!jurisdictions.state && !jurisdictions.district && !jurisdictions.courtJurisdiction) {
    return null;
  }

  const mapping: HotspotJurisdictionMapping = {
    hotspotId: hotspot.id,
    jurisdictions,
    coordinates,
    confidence
  };

  const validationErrors = validateHotspotJurisdictionMapping(mapping);
  if (validationErrors.length > 0) {
    console.warn(`Invalid hotspot jurisdiction mapping for ${hotspot.id}:`, validationErrors);
    return null;
  }

  return mapping;
};

// Point-in-polygon test using ray casting algorithm
const isPointInBoundary = (
  point: [number, number],
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon
): boolean => {
  const [x, y] = point;

  if (geometry.type === 'Polygon') {
    return isPointInPolygon([x, y], geometry.coordinates);
  } else if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some(polygon => 
      isPointInPolygon([x, y], polygon)
    );
  }

  return false;
};

const isPointInPolygon = (point: [number, number], polygon: number[][][]): boolean => {
  const [x, y] = point;
  const ring = polygon[0]; // Use outer ring
  
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  
  return inside;
};

// Find nearest boundaries when point is not inside any boundary
const findNearestBoundaries = (
  coordinates: [number, number],
  boundaries: LegalBoundary[]
): { state?: LegalBoundary; district?: LegalBoundary; courtJurisdiction?: LegalBoundary } => {
  const result: { state?: LegalBoundary; district?: LegalBoundary; courtJurisdiction?: LegalBoundary } = {};
  
  let minStateDistance = Infinity;
  let minDistrictDistance = Infinity;
  let minCourtDistance = Infinity;

  boundaries.forEach(boundary => {
    const distance = calculateDistanceToBoundary(coordinates, boundary.geometry);
    
    switch (boundary.type) {
      case JurisdictionType.STATE:
        if (distance < minStateDistance) {
          minStateDistance = distance;
          result.state = boundary;
        }
        break;
      case JurisdictionType.DISTRICT:
        if (distance < minDistrictDistance) {
          minDistrictDistance = distance;
          result.district = boundary;
        }
        break;
      case JurisdictionType.COURT_JURISDICTION:
        if (distance < minCourtDistance) {
          minCourtDistance = distance;
          result.courtJurisdiction = boundary;
        }
        break;
    }
  });

  return result;
};

// Calculate approximate distance from point to boundary
const calculateDistanceToBoundary = (
  point: [number, number],
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon
): number => {
  // Simplified distance calculation - in production, use a proper geometric library
  const [px, py] = point;
  let minDistance = Infinity;

  const calculateDistanceToRing = (ring: number[][]) => {
    ring.forEach(([x, y]) => {
      const distance = Math.sqrt((px - x) ** 2 + (py - y) ** 2);
      minDistance = Math.min(minDistance, distance);
    });
  };

  if (geometry.type === 'Polygon') {
    geometry.coordinates.forEach(calculateDistanceToRing);
  } else if (geometry.type === 'MultiPolygon') {
    geometry.coordinates.forEach(polygon => {
      polygon.forEach(calculateDistanceToRing);
    });
  }

  return minDistance;
};

// Batch processing utilities
export const processBoundaryDataBatch = (
  geoJsonData: any,
  batchSize: number = 100,
  onProgress?: (processed: number, total: number) => void
): Promise<LegalBoundary[]> => {
  return new Promise((resolve, reject) => {
    try {
      if (!validateGeoJSONFeatureCollection(geoJsonData)) {
        reject(new Error('Invalid GeoJSON FeatureCollection provided'));
        return;
      }

      const features = geoJsonData.features;
      const boundaries: LegalBoundary[] = [];
      let processed = 0;

      const processBatch = () => {
        const endIndex = Math.min(processed + batchSize, features.length);
        
        for (let i = processed; i < endIndex; i++) {
          try {
            const feature = features[i];
            // Process individual feature (simplified version)
            const boundary: LegalBoundary = {
              id: feature.properties?.id || `boundary_${i}`,
              name: feature.properties?.name || `Boundary ${i}`,
              type: JurisdictionType.STATE, // Default type
              geometry: feature.geometry,
              properties: {
                code: feature.properties?.code || `CODE_${i}`,
                level: JurisdictionLevel.STATE // Default level
              }
            };

            const validationErrors = validateLegalBoundary(boundary);
            if (validationErrors.length === 0) {
              boundaries.push(boundary);
            }
          } catch (error) {
            console.error(`Error processing feature at index ${i}:`, error);
          }
        }

        processed = endIndex;
        
        if (onProgress) {
          onProgress(processed, features.length);
        }

        if (processed < features.length) {
          // Continue processing in next tick to avoid blocking UI
          setTimeout(processBatch, 0);
        } else {
          resolve(boundaries);
        }
      };

      processBatch();
    } catch (error) {
      reject(error);
    }
  });
};