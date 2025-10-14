import { BankLocation, PoliceStation, ATMLocation } from '@/types/poi';

// Define required fields for each POI type
const REQUIRED_FIELDS = {
  bank: {
    essential: ['name', 'location', 'contactInfo.address', 'contactInfo.phone'],
    important: ['bankType', 'contactInfo.operatingHours', 'contactInfo.services'],
    optional: ['contactInfo.ifscCode', 'contactInfo.email']
  },
  police: {
    essential: ['name', 'location', 'contactInfo.address', 'contactInfo.emergencyNumber'],
    important: ['stationType', 'contactInfo.phone', 'contactInfo.jurisdiction'],
    optional: ['contactInfo.officerInCharge', 'contactInfo.email']
  },
  atm: {
    essential: ['bankName', 'location', 'contactInfo.operationalStatus'],
    important: ['atmType', 'contactInfo.address', 'contactInfo.services'],
    optional: ['contactInfo.accessibility', 'contactInfo.phone']
  }
};

// Utility function to get nested property value
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

// Check if a field has meaningful data
function hasValidData(value: any): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  if (Array.isArray(value) && value.length === 0) return false;
  if (typeof value === 'object' && Object.keys(value).length === 0) return false;
  return true;
}

// Validate POI data completeness
export function validatePOIData(
  poi: BankLocation | PoliceStation | ATMLocation,
  poiType: 'bank' | 'police' | 'atm'
): {
  isComplete: boolean;
  missingEssential: string[];
  missingImportant: string[];
  missingOptional: string[];
  completenessScore: number;
  dataQuality: 'excellent' | 'good' | 'fair' | 'poor';
} {
  const fields = REQUIRED_FIELDS[poiType];
  const missingEssential: string[] = [];
  const missingImportant: string[] = [];
  const missingOptional: string[] = [];

  // Check essential fields
  fields.essential.forEach(field => {
    const value = getNestedValue(poi, field);
    if (!hasValidData(value)) {
      missingEssential.push(field);
    }
  });

  // Check important fields
  fields.important.forEach(field => {
    const value = getNestedValue(poi, field);
    if (!hasValidData(value)) {
      missingImportant.push(field);
    }
  });

  // Check optional fields
  fields.optional.forEach(field => {
    const value = getNestedValue(poi, field);
    if (!hasValidData(value)) {
      missingOptional.push(field);
    }
  });

  // Calculate completeness score
  const totalFields = fields.essential.length + fields.important.length + fields.optional.length;
  const missingFields = missingEssential.length + missingImportant.length + missingOptional.length;
  const completenessScore = Math.round(((totalFields - missingFields) / totalFields) * 100);

  // Determine data quality
  let dataQuality: 'excellent' | 'good' | 'fair' | 'poor';
  if (missingEssential.length > 0) {
    dataQuality = 'poor';
  } else if (missingImportant.length > 2) {
    dataQuality = 'fair';
  } else if (missingImportant.length > 0 || missingOptional.length > 2) {
    dataQuality = 'good';
  } else {
    dataQuality = 'excellent';
  }

  return {
    isComplete: missingEssential.length === 0 && missingImportant.length === 0,
    missingEssential,
    missingImportant,
    missingOptional,
    completenessScore,
    dataQuality
  };
}

// Get user-friendly field names
export function getFieldDisplayName(field: string): string {
  const fieldNames: Record<string, string> = {
    'name': 'Name',
    'bankName': 'Bank Name',
    'location': 'Location',
    'contactInfo.address': 'Address',
    'contactInfo.phone': 'Phone Number',
    'contactInfo.emergencyNumber': 'Emergency Number',
    'contactInfo.operatingHours': 'Operating Hours',
    'contactInfo.services': 'Services',
    'contactInfo.ifscCode': 'IFSC Code',
    'contactInfo.email': 'Email',
    'contactInfo.operationalStatus': 'Operational Status',
    'contactInfo.accessibility': 'Accessibility Info',
    'contactInfo.jurisdiction': 'Jurisdiction',
    'contactInfo.officerInCharge': 'Officer in Charge',
    'bankType': 'Bank Type',
    'stationType': 'Station Type',
    'atmType': 'ATM Type'
  };

  return fieldNames[field] || field;
}

// Generate fallback data for missing fields
export function generateFallbackData(
  poi: BankLocation | PoliceStation | ATMLocation,
  poiType: 'bank' | 'police' | 'atm',
  missingFields: string[]
): Partial<BankLocation | PoliceStation | ATMLocation> {
  const fallback: any = {};

  missingFields.forEach(field => {
    switch (field) {
      case 'contactInfo.phone':
        fallback.contactInfo = { ...fallback.contactInfo, phone: 'Contact information unavailable' };
        break;
      case 'contactInfo.address':
        fallback.contactInfo = { 
          ...fallback.contactInfo, 
          address: `${poi.location.city || 'Unknown City'}, ${poi.location.state || 'Unknown State'}` 
        };
        break;
      case 'contactInfo.operatingHours':
        fallback.contactInfo = { ...fallback.contactInfo, operatingHours: 'Hours not available' };
        break;
      case 'contactInfo.services':
        if (poiType === 'bank') {
          fallback.contactInfo = { 
            ...fallback.contactInfo, 
            services: ['Basic Banking', 'Account Services'] 
          };
        } else if (poiType === 'atm') {
          fallback.contactInfo = { 
            ...fallback.contactInfo, 
            services: ['Cash Withdrawal', 'Balance Inquiry'] 
          };
        }
        break;
      case 'contactInfo.operationalStatus':
        fallback.contactInfo = { ...fallback.contactInfo, operationalStatus: 'unknown' };
        break;
      case 'bankType':
        fallback.bankType = 'unknown';
        break;
      case 'stationType':
        fallback.stationType = 'unknown';
        break;
      case 'atmType':
        fallback.atmType = 'unknown';
        break;
    }
  });

  return fallback;
}

// Check if POI should use fallback display
export function shouldUseFallbackDisplay(
  poi: BankLocation | PoliceStation | ATMLocation,
  poiType: 'bank' | 'police' | 'atm'
): boolean {
  const validation = validatePOIData(poi, poiType);
  return validation.dataQuality === 'poor' || validation.missingEssential.length > 0;
}

// Get error message for POI data issues
export function getPOIErrorMessage(
  poi: BankLocation | PoliceStation | ATMLocation,
  poiType: 'bank' | 'police' | 'atm'
): string | null {
  const validation = validatePOIData(poi, poiType);
  
  if (validation.missingEssential.length > 0) {
    const missingNames = validation.missingEssential.map(getFieldDisplayName);
    return `Essential information missing: ${missingNames.join(', ')}`;
  }
  
  if (validation.dataQuality === 'poor') {
    return 'Limited information available for this location';
  }
  
  if (validation.dataQuality === 'fair') {
    return 'Some contact information may be incomplete';
  }
  
  return null;
}

// Batch validate multiple POI items
export function validatePOIBatch<T extends BankLocation | PoliceStation | ATMLocation>(
  pois: T[],
  poiType: 'bank' | 'police' | 'atm'
): {
  totalItems: number;
  completeItems: number;
  incompleteItems: number;
  averageCompleteness: number;
  qualityDistribution: Record<string, number>;
  itemsNeedingFallback: T[];
} {
  const results = pois.map(poi => ({
    poi,
    validation: validatePOIData(poi, poiType)
  }));

  const totalItems = results.length;
  const completeItems = results.filter(r => r.validation.isComplete).length;
  const incompleteItems = totalItems - completeItems;
  const averageCompleteness = Math.round(
    results.reduce((sum, r) => sum + r.validation.completenessScore, 0) / totalItems
  );

  const qualityDistribution = results.reduce((dist, r) => {
    dist[r.validation.dataQuality] = (dist[r.validation.dataQuality] || 0) + 1;
    return dist;
  }, {} as Record<string, number>);

  const itemsNeedingFallback = results
    .filter(r => shouldUseFallbackDisplay(r.poi, poiType))
    .map(r => r.poi);

  return {
    totalItems,
    completeItems,
    incompleteItems,
    averageCompleteness,
    qualityDistribution,
    itemsNeedingFallback
  };
}