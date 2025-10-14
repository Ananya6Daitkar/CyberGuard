/**
 * Hotspot Jurisdiction Service - Provides utilities for integrating hotspots with jurisdictions
 */

import { Hotspot, RiskLevel, FraudType } from '../types/fraud';
import { 
  HotspotJurisdictionMapping, 
  JurisdictionType, 
  EnhancedHotspot 
} from '../types/legal';
import { jurisdictionService } from './jurisdictionService';

/**
 * Create enhanced hotspot with legal context
 */
export function createEnhancedHotspot(hotspot: Hotspot): EnhancedHotspot {
  const mapping = jurisdictionService.mapHotspotToJurisdictions(hotspot);
  
  return {
    ...hotspot,
    jurisdictionMapping: mapping,
    legalContext: {
      applicableLaws: [
        'Information Technology Act, 2000',
        'Indian Penal Code, 1860',
        'Payment and Settlement Systems Act, 2007'
      ],
      jurisdictionalCourt: mapping.jurisdictions.courtJurisdiction,
      investigatingAgency: 'Cyber Crime Cell',
      legalPrecedents: []
    }
  };
}

/**
 * Filter hotspots by jurisdiction
 */
export function filterHotspotsByJurisdiction(
  hotspots: Hotspot[],
  jurisdictionId: string,
  jurisdictionType: JurisdictionType,
  minConfidence: number = 0.5
): Hotspot[] {
  return hotspots.filter(hotspot => {
    const mapping = jurisdictionService.mapHotspotToJurisdictions(hotspot);
    
    if (mapping.confidence < minConfidence) {
      return false;
    }
    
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
 * Group hotspots by jurisdiction
 */
export function groupHotspotsByJurisdiction(
  hotspots: Hotspot[],
  jurisdictionType: JurisdictionType
): Map<string, Hotspot[]> {
  const groups = new Map<string, Hotspot[]>();
  
  hotspots.forEach(hotspot => {
    const mapping = jurisdictionService.mapHotspotToJurisdictions(hotspot);
    
    let jurisdictionId: string;
    switch (jurisdictionType) {
      case JurisdictionType.STATE:
        jurisdictionId = mapping.jurisdictions.state;
        break;
      case JurisdictionType.DISTRICT:
        jurisdictionId = mapping.jurisdictions.district;
        break;
      case JurisdictionType.COURT_JURISDICTION:
        jurisdictionId = mapping.jurisdictions.courtJurisdiction;
        break;
      default:
        return;
    }
    
    if (!groups.has(jurisdictionId)) {
      groups.set(jurisdictionId, []);
    }
    groups.get(jurisdictionId)!.push(hotspot);
  });
  
  return groups;
}

/**
 * Batch create hotspot mappings
 */
export function batchCreateHotspotMappings(hotspots: Hotspot[]): HotspotJurisdictionMapping[] {
  return hotspots.map(hotspot => jurisdictionService.mapHotspotToJurisdictions(hotspot));
}