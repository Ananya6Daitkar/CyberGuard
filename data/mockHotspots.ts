import { LegalHotspot, ServiceLevel, LegalServiceType, LegalLocation, JurisdictionLevel } from '../types/legal';
import { transformFraudHotspotsToLegal } from '../lib/fraudToLegalTransformer';
import { Hotspot, RiskLevel, FraudType, Location } from '../types/fraud';
import { mockFraudIncidents } from './mockFraudIncidents';

// High-risk areas across Indian states - better distributed for map visualization
const HOTSPOT_LOCATIONS: Location[] = [
  // Northern India - Delhi & NCR
  { latitude: 28.6139, longitude: 77.2090, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110001' },
  { latitude: 28.4595, longitude: 77.0266, city: 'Gurgaon', state: 'Haryana', country: 'India', pincode: '122001' },
  { latitude: 28.5355, longitude: 77.3910, city: 'Noida', state: 'Uttar Pradesh', country: 'India', pincode: '201301' },
  
  // Western India - Maharashtra & Gujarat
  { latitude: 19.0760, longitude: 72.8777, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400001' },
  { latitude: 18.5204, longitude: 73.8567, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411001' },
  { latitude: 19.2183, longitude: 72.9781, city: 'Thane', state: 'Maharashtra', country: 'India', pincode: '400601' },
  { latitude: 23.0225, longitude: 72.5714, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380001' },
  { latitude: 21.1702, longitude: 72.8311, city: 'Surat', state: 'Gujarat', country: 'India', pincode: '395001' },
  
  // Southern India - Karnataka, Tamil Nadu, Telangana, Kerala
  { latitude: 12.9716, longitude: 77.5946, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560001' },
  { latitude: 12.2958, longitude: 76.6394, city: 'Mysore', state: 'Karnataka', country: 'India', pincode: '570001' },
  { latitude: 13.0827, longitude: 80.2707, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600001' },
  { latitude: 11.0168, longitude: 76.9558, city: 'Coimbatore', state: 'Tamil Nadu', country: 'India', pincode: '641001' },
  { latitude: 17.3850, longitude: 78.4867, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500001' },
  { latitude: 9.9312, longitude: 76.2673, city: 'Kochi', state: 'Kerala', country: 'India', pincode: '682001' },
  { latitude: 8.5241, longitude: 76.9366, city: 'Thiruvananthapuram', state: 'Kerala', country: 'India', pincode: '695001' },
  
  // Eastern India - West Bengal, Odisha, Jharkhand
  { latitude: 22.5726, longitude: 88.3639, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700001' },
  { latitude: 22.9868, longitude: 87.8550, city: 'Durgapur', state: 'West Bengal', country: 'India', pincode: '713201' },
  { latitude: 20.2961, longitude: 85.8245, city: 'Bhubaneswar', state: 'Odisha', country: 'India', pincode: '751001' },
  { latitude: 23.3441, longitude: 85.3096, city: 'Ranchi', state: 'Jharkhand', country: 'India', pincode: '834001' },
  
  // Central India - Madhya Pradesh, Chhattisgarh
  { latitude: 23.2599, longitude: 77.4126, city: 'Bhopal', state: 'Madhya Pradesh', country: 'India', pincode: '462001' },
  { latitude: 22.7196, longitude: 75.8577, city: 'Indore', state: 'Madhya Pradesh', country: 'India', pincode: '452001' },
  { latitude: 21.2514, longitude: 81.6296, city: 'Raipur', state: 'Chhattisgarh', country: 'India', pincode: '492001' },
  
  // Northern Plains - Uttar Pradesh, Bihar
  { latitude: 26.8467, longitude: 80.9462, city: 'Lucknow', state: 'Uttar Pradesh', country: 'India', pincode: '226001' },
  { latitude: 26.4499, longitude: 80.3319, city: 'Kanpur', state: 'Uttar Pradesh', country: 'India', pincode: '208001' },
  { latitude: 27.1767, longitude: 78.0081, city: 'Agra', state: 'Uttar Pradesh', country: 'India', pincode: '282001' },
  { latitude: 25.5941, longitude: 85.1376, city: 'Patna', state: 'Bihar', country: 'India', pincode: '800001' },
  
  // Northwestern India - Punjab, Rajasthan
  { latitude: 31.6340, longitude: 74.8723, city: 'Amritsar', state: 'Punjab', country: 'India', pincode: '143001' },
  { latitude: 30.9010, longitude: 75.8573, city: 'Ludhiana', state: 'Punjab', country: 'India', pincode: '141001' },
  { latitude: 26.9124, longitude: 75.7873, city: 'Jaipur', state: 'Rajasthan', country: 'India', pincode: '302001' },
  { latitude: 26.2389, longitude: 73.0243, city: 'Jodhpur', state: 'Rajasthan', country: 'India', pincode: '342001' },
  
  // Northeastern India - Assam, Meghalaya
  { latitude: 26.1445, longitude: 91.7362, city: 'Guwahati', state: 'Assam', country: 'India', pincode: '781001' },
  { latitude: 25.5788, longitude: 91.8933, city: 'Shillong', state: 'Meghalaya', country: 'India', pincode: '793001' },
  
  // Jammu & Kashmir and Ladakh
  { latitude: 32.7266, longitude: 74.8570, city: 'Jammu', state: 'Jammu & Kashmir', country: 'India', pincode: '180001' },
  { latitude: 34.0837, longitude: 74.7973, city: 'Srinagar', state: 'Jammu & Kashmir', country: 'India', pincode: '190001' },
  { latitude: 34.1526, longitude: 77.5771, city: 'Leh', state: 'Ladakh', country: 'India', pincode: '194101' },
  
  // Hill States - Himachal Pradesh, Uttarakhand
  { latitude: 31.1048, longitude: 77.1734, city: 'Shimla', state: 'Himachal Pradesh', country: 'India', pincode: '171001' },
  { latitude: 30.0668, longitude: 79.0193, city: 'Dehradun', state: 'Uttarakhand', country: 'India', pincode: '248001' },
  
  // Andhra Pradesh
  { latitude: 16.5062, longitude: 80.6480, city: 'Vijayawada', state: 'Andhra Pradesh', country: 'India', pincode: '520001' },
  { latitude: 17.6868, longitude: 83.2185, city: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', pincode: '530001' },
  
  // Goa
  { latitude: 15.2993, longitude: 74.1240, city: 'Panaji', state: 'Goa', country: 'India', pincode: '403001' },
  
  // Tripura, Manipur, Nagaland
  { latitude: 23.8315, longitude: 91.2868, city: 'Agartala', state: 'Tripura', country: 'India', pincode: '799001' },
  { latitude: 24.6637, longitude: 93.9063, city: 'Imphal', state: 'Manipur', country: 'India', pincode: '795001' },
  { latitude: 25.6751, longitude: 94.1086, city: 'Kohima', state: 'Nagaland', country: 'India', pincode: '797001' }
];

const LEGAL_SERVICE_NAMES = [
  'District Court Complex', 'Legal Aid Center', 'Police Headquarters', 'Law Chambers',
  'Sessions Court', 'Magistrate Court', 'Family Court', 'Consumer Court',
  'Legal Services Authority', 'Public Defender Office', 'Cyber Crime Cell', 'Crime Branch',
  'High Court Registry', 'Bar Association', 'Legal Consultancy', 'Advocate Office'
];

// Calculate incidents within radius of a location (kept for backward compatibility)
const getIncidentsInRadius = (centerLat: number, centerLng: number, radiusKm: number) => {
  return mockFraudIncidents.filter(incident => {
    const distance = calculateDistance(
      centerLat, centerLng,
      incident.location.latitude, incident.location.longitude
    );
    return distance <= radiusKm;
  });
};

// Haversine formula to calculate distance between two points
const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Determine service level based on location importance and service capacity
const calculateServiceLevel = (city: string, state: string, serviceCount: number): ServiceLevel => {
  const majorCities = ['New Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'];
  const stateCities = ['Lucknow', 'Bhopal', 'Jaipur', 'Gandhinagar', 'Thiruvananthapuram'];
  
  if (city === 'New Delhi' || serviceCount > 50) return ServiceLevel.SPECIALIZED;
  if (majorCities.includes(city) || serviceCount > 30) return ServiceLevel.COMPREHENSIVE;
  if (stateCities.includes(city) || serviceCount > 15) return ServiceLevel.INTERMEDIATE;
  return ServiceLevel.BASIC;
};

// Determine risk level based on incident count and amounts (kept for fraud hotspot generation)
const calculateRiskLevel = (incidentCount: number, totalAmount: number): RiskLevel => {
  const riskScore = (incidentCount * 0.6) + (totalAmount / 100000 * 0.4);
  
  if (riskScore >= 15) return RiskLevel.CRITICAL;
  if (riskScore >= 10) return RiskLevel.HIGH;
  if (riskScore >= 5) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
};

// Generate a single legal hotspot directly
const generateLegalHotspot = (id: string, location: Location, radius: number): LegalHotspot => {
  // Transform location to legal location
  const jurisdictionCode = `${location.state.substring(0, 2).toUpperCase()}-${location.city.substring(0, 3).toUpperCase()}`;
  const courtDistrict = `${location.city} District Court, ${location.state}`;
  
  const stateToHighCourt: Record<string, string> = {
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
  
  const highCourtJurisdiction = stateToHighCourt[location.state] || 'Supreme Court of India';
  
  const legalLocation: LegalLocation = {
    ...location,
    jurisdictionCode,
    courtDistrict,
    highCourtJurisdiction
  };

  // Generate service distribution
  const baseServiceCount = Math.floor(Math.random() * 40) + 10; // 10-50 services
  const legalServices: Record<LegalServiceType, number> = {
    [LegalServiceType.COURT]: Math.floor(baseServiceCount * 0.3),
    [LegalServiceType.LEGAL_AID]: Math.floor(baseServiceCount * 0.25),
    [LegalServiceType.POLICE_STATION]: Math.floor(baseServiceCount * 0.2),
    [LegalServiceType.LAWYER_OFFICE]: Math.floor(baseServiceCount * 0.25)
  };

  const serviceCount = Object.values(legalServices).reduce((sum, count) => sum + count, 0);
  const serviceLevel = calculateServiceLevel(location.city, location.state, serviceCount);
  
  // Find dominant service type
  const dominantServiceType = Object.entries(legalServices).reduce((a, b) => 
    legalServices[a[0] as LegalServiceType] > legalServices[b[0] as LegalServiceType] ? a : b
  )[0] as LegalServiceType;

  const totalCapacity = Math.max(100, serviceCount * 3);
  const averageProcessingTime = {
    [ServiceLevel.BASIC]: 30,
    [ServiceLevel.INTERMEDIATE]: 45,
    [ServiceLevel.COMPREHENSIVE]: 60,
    [ServiceLevel.SPECIALIZED]: 75
  }[serviceLevel];

  // Determine jurisdiction level
  const majorCities = ['New Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'];
  let jurisdictionLevel: JurisdictionLevel;
  if (location.city === 'New Delhi') jurisdictionLevel = JurisdictionLevel.SUPREME_COURT;
  else if (majorCities.includes(location.city)) jurisdictionLevel = JurisdictionLevel.HIGH_COURT;
  else if (location.city.includes('State') || location.city === location.state) jurisdictionLevel = JurisdictionLevel.STATE;
  else jurisdictionLevel = JurisdictionLevel.DISTRICT;

  const now = new Date();
  const startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000); // 1 year ago
  
  return {
    id: id.replace('hotspot_', 'legal_'),
    name: `${LEGAL_SERVICE_NAMES[Math.floor(Math.random() * LEGAL_SERVICE_NAMES.length)]} - ${location.city}`,
    location: legalLocation,
    serviceLevel,
    serviceCount,
    totalCapacity,
    averageProcessingTime,
    dominantServiceType,
    legalServices,
    jurisdictionInfo: {
      level: jurisdictionLevel,
      coverage: [courtDistrict],
      parentJurisdiction: highCourtJurisdiction
    },
    operationalHours: {
      weekdays: dominantServiceType === LegalServiceType.POLICE_STATION ? '24/7' : '10:00 AM - 5:00 PM',
      weekends: dominantServiceType === LegalServiceType.POLICE_STATION ? '24/7' : 'Closed',
      holidays: dominantServiceType === LegalServiceType.POLICE_STATION ? '24/7' : 'Closed'
    },
    contactInfo: {
      phone: `+91-${location.pincode?.substring(0, 3) || '011'}-${Math.floor(Math.random() * 9000000) + 1000000}`,
      email: `info@${dominantServiceType.toLowerCase()}-${location.city.toLowerCase().replace(/\s+/g, '')}.gov.in`,
      website: `https://${dominantServiceType.toLowerCase()}-${location.city.toLowerCase().replace(/\s+/g, '')}.gov.in`
    },
    accessibility: {
      wheelchairAccessible: Math.random() > 0.3,
      languageSupport: ['English', 'Hindi', ...(serviceLevel === ServiceLevel.COMPREHENSIVE || serviceLevel === ServiceLevel.SPECIALIZED ? ['Bengali', 'Tamil'] : [])],
      specialServices: serviceLevel === ServiceLevel.SPECIALIZED ? ['Expert Witness Services', 'Forensic Support'] : []
    },
    timeRange: { startDate, endDate: now },
    radius,
    confidence: Math.min(0.95, 0.6 + (serviceCount * 0.01)),
    trendDirection: ['INCREASING', 'DECREASING', 'STABLE'][Math.floor(Math.random() * 3)] as 'INCREASING' | 'DECREASING' | 'STABLE',
    lastServiceDate: new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Within last 30 days
    casesHandled: Math.floor(serviceCount * 1.5),
    isActive: serviceLevel !== ServiceLevel.BASIC || serviceCount > 5,
    createdAt: startDate,
    updatedAt: now
  };
};

// Generate a single hotspot (kept for backward compatibility)
const generateHotspot = (id: string, location: Location, radius: number): Hotspot => {
  const incidents = getIncidentsInRadius(location.latitude, location.longitude, radius);
  
  if (incidents.length === 0) {
    // Create a minimal hotspot if no incidents found
    return {
      id,
      name: `${LEGAL_SERVICE_NAMES[Math.floor(Math.random() * LEGAL_SERVICE_NAMES.length)]} - ${location.city}`,
      location,
      riskLevel: RiskLevel.LOW,
      incidentCount: 0,
      totalAmount: 0,
      averageAmount: 0,
      dominantFraudType: FraudType.UPI,
      fraudTypes: {
        [FraudType.ATM]: 0,
        [FraudType.UPI]: 0,
        [FraudType.CARD]: 0,
        [FraudType.NET_BANKING]: 0
      },
      timeRange: {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date()
      },
      radius,
      confidence: 0.3,
      trendDirection: 'STABLE',
      lastIncidentDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      alertsGenerated: 0,
      isActive: false,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    };
  }
  
  const totalAmount = incidents.reduce((sum, inc) => sum + inc.amount, 0);
  const averageAmount = totalAmount / incidents.length;
  
  // Count fraud types
  const fraudTypes = incidents.reduce((acc, inc) => {
    acc[inc.type] = (acc[inc.type] || 0) + 1;
    return acc;
  }, {} as Record<FraudType, number>);
  
  // Fill missing fraud types with 0
  Object.values(FraudType).forEach(type => {
    if (!fraudTypes[type]) fraudTypes[type] = 0;
  });
  
  // Find dominant fraud type
  const dominantFraudType = Object.entries(fraudTypes).reduce((a, b) => 
    fraudTypes[a[0] as FraudType] > fraudTypes[b[0] as FraudType] ? a : b
  )[0] as FraudType;
  
  const riskLevel = calculateRiskLevel(incidents.length, totalAmount);
  
  // Calculate time range
  const timestamps = incidents.map(inc => inc.timestamp.getTime());
  const startDate = new Date(Math.min(...timestamps));
  const endDate = new Date(Math.max(...timestamps));
  const lastIncidentDate = new Date(Math.max(...timestamps));
  
  // Determine trend direction based on recent vs older incidents
  const midpoint = (startDate.getTime() + endDate.getTime()) / 2;
  const recentIncidents = incidents.filter(inc => inc.timestamp.getTime() > midpoint).length;
  const olderIncidents = incidents.length - recentIncidents;
  
  let trendDirection: 'INCREASING' | 'DECREASING' | 'STABLE';
  if (recentIncidents > olderIncidents * 1.2) trendDirection = 'INCREASING';
  else if (recentIncidents < olderIncidents * 0.8) trendDirection = 'DECREASING';
  else trendDirection = 'STABLE';
  
  const confidence = Math.min(0.95, 0.5 + (incidents.length * 0.05));
  const alertsGenerated = Math.floor(incidents.length * 0.3); // Roughly 30% of incidents generate alerts
  
  return {
    id,
    name: `${LEGAL_SERVICE_NAMES[Math.floor(Math.random() * LEGAL_SERVICE_NAMES.length)]} - ${location.city}`,
    location,
    riskLevel,
    incidentCount: incidents.length,
    totalAmount,
    averageAmount,
    dominantFraudType,
    fraudTypes,
    timeRange: { startDate, endDate },
    radius,
    confidence,
    trendDirection,
    lastIncidentDate,
    alertsGenerated,
    isActive: riskLevel !== RiskLevel.LOW && incidents.length > 0,
    createdAt: startDate,
    updatedAt: new Date()
  };
};

// Generate all legal hotspots
export const generateMockLegalHotspots = (): LegalHotspot[] => {
  const legalHotspots: LegalHotspot[] = [];
  
  HOTSPOT_LOCATIONS.forEach((location, index) => {
    // Vary radius based on city size and location
    const radius = Math.random() * 3 + 2; // 2-5 km radius
    const legalHotspot = generateLegalHotspot(`legal_${index.toString().padStart(3, '0')}`, location, radius);
    legalHotspots.push(legalHotspot);
  });
  
  // Sort by service level and service count
  return legalHotspots.sort((a, b) => {
    const serviceOrder = { SPECIALIZED: 4, COMPREHENSIVE: 3, INTERMEDIATE: 2, BASIC: 1 };
    const aService = serviceOrder[a.serviceLevel];
    const bService = serviceOrder[b.serviceLevel];
    
    if (aService !== bService) return bService - aService;
    return b.serviceCount - a.serviceCount;
  });
};

// Generate all hotspots (kept for backward compatibility)
export const generateMockHotspots = (): Hotspot[] => {
  const hotspots: Hotspot[] = [];
  
  HOTSPOT_LOCATIONS.forEach((location, index) => {
    // Vary radius based on city size and location
    const radius = Math.random() * 3 + 2; // 2-5 km radius
    const hotspot = generateHotspot(`hotspot_${index.toString().padStart(3, '0')}`, location, radius);
    hotspots.push(hotspot);
  });
  
  // Sort by risk level and incident count
  return hotspots.sort((a, b) => {
    const riskOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
    const aRisk = riskOrder[a.riskLevel];
    const bRisk = riskOrder[b.riskLevel];
    
    if (aRisk !== bRisk) return bRisk - aRisk;
    return b.incidentCount - a.incidentCount;
  });
};

// Pre-generated datasets
export const mockLegalHotspots = generateMockLegalHotspots();
export const mockHotspots = generateMockHotspots(); // Kept for backward compatibility

// Legal hotspot helper functions
export const getActiveLegalHotspots = (legalHotspots: LegalHotspot[] = mockLegalHotspots) => {
  return legalHotspots.filter(hotspot => hotspot.isActive);
};

export const getLegalHotspotsByServiceLevel = (legalHotspots: LegalHotspot[] = mockLegalHotspots) => {
  return legalHotspots.reduce((acc, hotspot) => {
    acc[hotspot.serviceLevel] = (acc[hotspot.serviceLevel] || 0) + 1;
    return acc;
  }, {} as Record<ServiceLevel, number>);
};

export const getLegalHotspotsByState = (legalHotspots: LegalHotspot[] = mockLegalHotspots) => {
  return legalHotspots.reduce((acc, hotspot) => {
    const state = hotspot.location.state;
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
};

export const getSpecializedLegalHotspots = (legalHotspots: LegalHotspot[] = mockLegalHotspots) => {
  return legalHotspots.filter(hotspot => hotspot.serviceLevel === ServiceLevel.SPECIALIZED);
};

export const getLegalHotspotsWithTrend = (legalHotspots: LegalHotspot[] = mockLegalHotspots, trend: 'INCREASING' | 'DECREASING' | 'STABLE') => {
  return legalHotspots.filter(hotspot => hotspot.trendDirection === trend);
};

export const getLegalHotspotsByServiceType = (legalHotspots: LegalHotspot[] = mockLegalHotspots, serviceType: LegalServiceType) => {
  return legalHotspots.filter(hotspot => hotspot.dominantServiceType === serviceType);
};

export const getLegalHotspotsByJurisdictionLevel = (legalHotspots: LegalHotspot[] = mockLegalHotspots, level: JurisdictionLevel) => {
  return legalHotspots.filter(hotspot => hotspot.jurisdictionInfo.level === level);
};

// Legacy helper functions (kept for backward compatibility)
export const getActiveHotspots = (hotspots: Hotspot[] = mockHotspots) => {
  return hotspots.filter(hotspot => hotspot.isActive);
};

export const getHotspotsByRiskLevel = (hotspots: Hotspot[] = mockHotspots) => {
  return hotspots.reduce((acc, hotspot) => {
    acc[hotspot.riskLevel] = (acc[hotspot.riskLevel] || 0) + 1;
    return acc;
  }, {} as Record<RiskLevel, number>);
};

export const getHotspotsByState = (hotspots: Hotspot[] = mockHotspots) => {
  return hotspots.reduce((acc, hotspot) => {
    const state = hotspot.location.state;
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
};

export const getCriticalHotspots = (hotspots: Hotspot[] = mockHotspots) => {
  return hotspots.filter(hotspot => hotspot.riskLevel === RiskLevel.CRITICAL);
};

export const getHotspotsWithTrend = (hotspots: Hotspot[] = mockHotspots, trend: 'INCREASING' | 'DECREASING' | 'STABLE') => {
  return hotspots.filter(hotspot => hotspot.trendDirection === trend);
};