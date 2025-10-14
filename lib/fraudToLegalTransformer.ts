// Data transformation utility to convert fraud hotspots to legal service points

import { Hotspot, FraudType, RiskLevel, Location } from '../types/fraud';
import { 
  LegalHotspot, 
  LegalServiceType, 
  ServiceLevel, 
  JurisdictionLevel, 
  CourtType,
  LegalLocation 
} from '../types/legal';

// Mapping configuration for fraud types to legal service types
const FRAUD_TO_LEGAL_SERVICE_MAPPING: Record<FraudType, LegalServiceType> = {
  [FraudType.ATM]: LegalServiceType.POLICE_STATION,
  [FraudType.UPI]: LegalServiceType.COURT,
  [FraudType.CARD]: LegalServiceType.LEGAL_AID,
  [FraudType.NET_BANKING]: LegalServiceType.LAWYER_OFFICE
};

// Mapping configuration for risk levels to service levels
const RISK_TO_SERVICE_LEVEL_MAPPING: Record<RiskLevel, ServiceLevel> = {
  [RiskLevel.LOW]: ServiceLevel.BASIC,
  [RiskLevel.MEDIUM]: ServiceLevel.INTERMEDIATE,
  [RiskLevel.HIGH]: ServiceLevel.COMPREHENSIVE,
  [RiskLevel.CRITICAL]: ServiceLevel.SPECIALIZED
};

// State to High Court jurisdiction mapping
const STATE_TO_HIGH_COURT: Record<string, string> = {
  'Delhi': 'Delhi High Court',
  'Haryana': 'Punjab and Haryana High Court',
  'Punjab': 'Punjab and Haryana High Court',
  'Uttar Pradesh': 'Allahabad High Court',
  'Maharashtra': 'Bombay High Court',
  'Gujarat': 'Gujarat High Court',
  'Karnataka': 'Karnataka High Court',
  'Tamil Nadu': 'Madras High Court',
  'Telangana': 'Telangana High Court',
  'Andhra Pradesh': 'Andhra Pradesh High Court',
  'Kerala': 'Kerala High Court',
  'West Bengal': 'Calcutta High Court',
  'Odisha': 'Orissa High Court',
  'Jharkhand': 'Jharkhand High Court',
  'Madhya Pradesh': 'Madhya Pradesh High Court',
  'Chhattisgarh': 'Chhattisgarh High Court',
  'Bihar': 'Patna High Court',
  'Rajasthan': 'Rajasthan High Court',
  'Assam': 'Gauhati High Court',
  'Meghalaya': 'Gauhati High Court',
  'Tripura': 'Tripura High Court',
  'Manipur': 'Manipur High Court',
  'Nagaland': 'Gauhati High Court',
  'Jammu & Kashmir': 'Jammu & Kashmir High Court',
  'Ladakh': 'Jammu & Kashmir High Court',
  'Himachal Pradesh': 'Himachal Pradesh High Court',
  'Uttarakhand': 'Uttarakhand High Court',
  'Goa': 'Bombay High Court'
};

// Generate jurisdiction code based on state and city
const generateJurisdictionCode = (state: string, city: string): string => {
  const stateCode = state.substring(0, 2).toUpperCase();
  const cityCode = city.substring(0, 3).toUpperCase();
  return `${stateCode}-${cityCode}`;
};

// Generate court district name
const generateCourtDistrict = (city: string, state: string): string => {
  return `${city} District Court, ${state}`;
};

// Transform Location to LegalLocation
const transformLocation = (location: Location): LegalLocation => {
  const jurisdictionCode = generateJurisdictionCode(location.state, location.city);
  const courtDistrict = generateCourtDistrict(location.city, location.state);
  const highCourtJurisdiction = STATE_TO_HIGH_COURT[location.state] || 'Supreme Court of India';

  return {
    ...location,
    jurisdictionCode,
    courtDistrict,
    highCourtJurisdiction
  };
};

// Generate legal service names based on service type and location
const generateLegalServiceName = (serviceType: LegalServiceType, location: Location): string => {
  const serviceNames = {
    [LegalServiceType.COURT]: [
      'District Court', 'Sessions Court', 'Magistrate Court', 'Civil Court',
      'Family Court', 'Commercial Court', 'Consumer Court'
    ],
    [LegalServiceType.LEGAL_AID]: [
      'Legal Aid Center', 'Legal Services Authority', 'Public Defender Office',
      'Legal Assistance Center', 'Community Legal Center'
    ],
    [LegalServiceType.POLICE_STATION]: [
      'Police Station', 'Cyber Crime Cell', 'Economic Offences Wing',
      'Special Investigation Unit', 'Crime Branch'
    ],
    [LegalServiceType.LAWYER_OFFICE]: [
      'Law Chambers', 'Legal Consultancy', 'Advocate Office',
      'Legal Firm', 'Barrister Chambers'
    ]
  };

  const names = serviceNames[serviceType];
  const randomName = names[Math.floor(Math.random() * names.length)];
  return `${randomName} - ${location.city}`;
};

// Calculate service capacity based on incident count and fraud amounts
const calculateServiceCapacity = (incidentCount: number, totalAmount: number): number => {
  // Base capacity calculation: higher incident areas need more capacity
  const baseCapacity = Math.max(50, incidentCount * 2);
  
  // Adjust based on financial impact (higher amounts = more complex cases = more capacity needed)
  const complexityFactor = Math.min(2, totalAmount / 1000000); // Cap at 2x for very high amounts
  
  return Math.floor(baseCapacity * complexityFactor);
};

// Calculate average processing time based on service level and complexity
const calculateProcessingTime = (serviceLevel: ServiceLevel, serviceCount: number): number => {
  const baseTimes = {
    [ServiceLevel.BASIC]: 30,        // 30 days for basic services
    [ServiceLevel.INTERMEDIATE]: 60,  // 60 days for intermediate
    [ServiceLevel.COMPREHENSIVE]: 90, // 90 days for comprehensive
    [ServiceLevel.SPECIALIZED]: 120   // 120 days for specialized
  };

  const baseTime = baseTimes[serviceLevel];
  
  // Adjust based on workload (more services = longer processing time)
  const workloadFactor = Math.min(1.5, 1 + (serviceCount / 1000));
  
  return Math.floor(baseTime * workloadFactor);
};

// Generate operational hours based on service type
const generateOperationalHours = (serviceType: LegalServiceType) => {
  const schedules = {
    [LegalServiceType.COURT]: {
      weekdays: '10:00 AM - 5:00 PM',
      weekends: 'Closed',
      holidays: 'Closed'
    },
    [LegalServiceType.LEGAL_AID]: {
      weekdays: '9:00 AM - 6:00 PM',
      weekends: '10:00 AM - 2:00 PM',
      holidays: 'Emergency services only'
    },
    [LegalServiceType.POLICE_STATION]: {
      weekdays: '24/7',
      weekends: '24/7',
      holidays: '24/7'
    },
    [LegalServiceType.LAWYER_OFFICE]: {
      weekdays: '9:00 AM - 7:00 PM',
      weekends: '10:00 AM - 4:00 PM',
      holidays: 'By appointment'
    }
  };

  return schedules[serviceType];
};

// Generate contact information
const generateContactInfo = (serviceType: LegalServiceType, location: Location) => {
  const areaCode = location.pincode?.substring(0, 3) || '011';
  const baseNumber = Math.floor(Math.random() * 9000000) + 1000000;
  
  return {
    phone: `+91-${areaCode}-${baseNumber}`,
    email: `info@${serviceType.toLowerCase()}-${location.city.toLowerCase().replace(/\s+/g, '')}.gov.in`,
    website: `https://${serviceType.toLowerCase()}-${location.city.toLowerCase().replace(/\s+/g, '')}.gov.in`
  };
};

// Generate accessibility information
const generateAccessibilityInfo = (serviceLevel: ServiceLevel) => {
  const languageSupport = ['English', 'Hindi'];
  
  // Add regional languages based on service level
  if (serviceLevel === ServiceLevel.COMPREHENSIVE || serviceLevel === ServiceLevel.SPECIALIZED) {
    languageSupport.push('Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati');
  }

  const specialServices = [];
  if (serviceLevel === ServiceLevel.COMPREHENSIVE || serviceLevel === ServiceLevel.SPECIALIZED) {
    specialServices.push('Sign Language Interpreter', 'Document Translation', 'Legal Counseling');
  }
  if (serviceLevel === ServiceLevel.SPECIALIZED) {
    specialServices.push('Expert Witness Services', 'Forensic Support', 'Victim Support Services');
  }

  return {
    wheelchairAccessible: Math.random() > 0.3, // 70% are wheelchair accessible
    languageSupport,
    specialServices
  };
};

// Determine jurisdiction level based on service type and location importance
const determineJurisdictionLevel = (serviceType: LegalServiceType, location: Location): JurisdictionLevel => {
  const majorCities = ['New Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'];
  const stateCities = ['Lucknow', 'Bhopal', 'Jaipur', 'Gandhinagar', 'Thiruvananthapuram'];

  if (serviceType === LegalServiceType.COURT) {
    if (location.city === 'New Delhi') return JurisdictionLevel.SUPREME_COURT;
    if (majorCities.includes(location.city)) return JurisdictionLevel.HIGH_COURT;
    if (stateCities.includes(location.city)) return JurisdictionLevel.STATE;
  }
  
  return JurisdictionLevel.DISTRICT;
};

// Main transformation function
export const transformFraudHotspotToLegal = (fraudHotspot: Hotspot): LegalHotspot => {
  const legalLocation = transformLocation(fraudHotspot.location);
  const serviceLevel = RISK_TO_SERVICE_LEVEL_MAPPING[fraudHotspot.riskLevel];
  
  // Transform fraud types to legal services
  const legalServices: Record<LegalServiceType, number> = {
    [LegalServiceType.COURT]: 0,
    [LegalServiceType.LEGAL_AID]: 0,
    [LegalServiceType.POLICE_STATION]: 0,
    [LegalServiceType.LAWYER_OFFICE]: 0
  };

  // Map fraud types to legal services with some distribution
  Object.entries(fraudHotspot.fraudTypes).forEach(([fraudType, count]) => {
    const legalServiceType = FRAUD_TO_LEGAL_SERVICE_MAPPING[fraudType as FraudType];
    legalServices[legalServiceType] += count;
  });

  // Find dominant service type
  const dominantServiceType = Object.entries(legalServices).reduce((a, b) => 
    legalServices[a[0] as LegalServiceType] > legalServices[b[0] as LegalServiceType] ? a : b
  )[0] as LegalServiceType;

  const serviceCount = Object.values(legalServices).reduce((sum, count) => sum + count, 0);
  const totalCapacity = calculateServiceCapacity(fraudHotspot.incidentCount, fraudHotspot.totalAmount);
  const averageProcessingTime = calculateProcessingTime(serviceLevel, serviceCount);
  const jurisdictionLevel = determineJurisdictionLevel(dominantServiceType, fraudHotspot.location);

  return {
    id: fraudHotspot.id.replace('hotspot_', 'legal_'),
    name: generateLegalServiceName(dominantServiceType, fraudHotspot.location),
    location: legalLocation,
    serviceLevel,
    serviceCount,
    totalCapacity,
    averageProcessingTime,
    dominantServiceType,
    legalServices,
    jurisdictionInfo: {
      level: jurisdictionLevel,
      coverage: [legalLocation.courtDistrict],
      parentJurisdiction: legalLocation.highCourtJurisdiction
    },
    operationalHours: generateOperationalHours(dominantServiceType),
    contactInfo: generateContactInfo(dominantServiceType, fraudHotspot.location),
    accessibility: generateAccessibilityInfo(serviceLevel),
    timeRange: fraudHotspot.timeRange,
    radius: fraudHotspot.radius,
    confidence: fraudHotspot.confidence,
    trendDirection: fraudHotspot.trendDirection,
    lastServiceDate: fraudHotspot.lastIncidentDate,
    casesHandled: fraudHotspot.alertsGenerated * 2, // Assume 2 cases per alert
    isActive: fraudHotspot.isActive,
    createdAt: fraudHotspot.createdAt,
    updatedAt: new Date()
  };
};

// Batch transformation function
export const transformFraudHotspotsToLegal = (fraudHotspots: Hotspot[]): LegalHotspot[] => {
  return fraudHotspots.map(transformFraudHotspotToLegal);
};

// Helper function to validate transformation
export const validateTransformation = (original: Hotspot, transformed: LegalHotspot): boolean => {
  return (
    original.location.latitude === transformed.location.latitude &&
    original.location.longitude === transformed.location.longitude &&
    original.location.city === transformed.location.city &&
    original.location.state === transformed.location.state &&
    original.isActive === transformed.isActive &&
    original.radius === transformed.radius
  );
};