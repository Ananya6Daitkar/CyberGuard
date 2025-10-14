import { Hotspot, RiskLevel, FraudType, Location } from '../types/fraud';
import { mockFraudIncidents } from './mockFraudIncidents';

// High-risk areas in major Indian cities
const HOTSPOT_LOCATIONS: Location[] = [
  // Mumbai hotspots
  { latitude: 19.0728, longitude: 72.8826, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400070' },
  { latitude: 19.0896, longitude: 72.8656, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400050' },
  { latitude: 19.0330, longitude: 72.8570, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400018' },
  
  // Delhi hotspots
  { latitude: 28.6508, longitude: 77.2311, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110005' },
  { latitude: 28.5355, longitude: 77.3910, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110092' },
  { latitude: 28.7041, longitude: 77.1025, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '201301' },
  
  // Bangalore hotspots
  { latitude: 12.9698, longitude: 77.7500, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560066' },
  { latitude: 12.9279, longitude: 77.6271, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560034' },
  { latitude: 13.0358, longitude: 77.5970, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560008' },
  
  // Chennai hotspots
  { latitude: 13.0878, longitude: 80.2785, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600018' },
  { latitude: 13.0475, longitude: 80.2209, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600024' },
  
  // Hyderabad hotspots
  { latitude: 17.4065, longitude: 78.4772, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500081' },
  { latitude: 17.4399, longitude: 78.3489, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500016' },
  
  // Pune hotspots
  { latitude: 18.5679, longitude: 73.9143, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411014' },
  { latitude: 18.4574, longitude: 73.8567, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411028' },
  
  // Kolkata hotspots
  { latitude: 22.5448, longitude: 88.3426, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700017' },
  { latitude: 22.6203, longitude: 88.4370, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700156' },
  
  // Ahmedabad hotspots
  { latitude: 23.0395, longitude: 72.5660, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380015' },
  { latitude: 23.0732, longitude: 72.5290, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380052' }
];

const HOTSPOT_NAMES = [
  'Commercial District', 'Financial Hub', 'IT Corridor', 'Shopping Complex',
  'Railway Station Area', 'Airport Zone', 'University Campus', 'Industrial Area',
  'Market District', 'Business Park', 'Residential Complex', 'Tourist Area',
  'Banking District', 'Tech Park', 'Mall Complex', 'Metro Station'
];

// Calculate incidents within radius of a location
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

// Determine risk level based on incident count and amounts
const calculateRiskLevel = (incidentCount: number, totalAmount: number): RiskLevel => {
  const riskScore = (incidentCount * 0.6) + (totalAmount / 100000 * 0.4);
  
  if (riskScore >= 15) return RiskLevel.CRITICAL;
  if (riskScore >= 10) return RiskLevel.HIGH;
  if (riskScore >= 5) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
};

// Generate a single hotspot
const generateHotspot = (id: string, location: Location, radius: number): Hotspot => {
  const incidents = getIncidentsInRadius(location.latitude, location.longitude, radius);
  
  if (incidents.length === 0) {
    // Create a minimal hotspot if no incidents found
    return {
      id,
      name: `${HOTSPOT_NAMES[Math.floor(Math.random() * HOTSPOT_NAMES.length)]} - ${location.city}`,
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
    name: `${HOTSPOT_NAMES[Math.floor(Math.random() * HOTSPOT_NAMES.length)]} - ${location.city}`,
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

// Generate all hotspots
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

// Pre-generated dataset
export const mockHotspots = generateMockHotspots();

// Helper functions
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