import { FraudIncident, FraudType, SeverityLevel, Location } from '../types/fraud';

// Major Indian cities with coordinates for realistic geographic distribution
const INDIAN_CITIES: Location[] = [
  { latitude: 28.6139, longitude: 77.2090, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110001' },
  { latitude: 19.0760, longitude: 72.8777, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400001' },
  { latitude: 12.9716, longitude: 77.5946, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560001' },
  { latitude: 13.0827, longitude: 80.2707, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600001' },
  { latitude: 22.5726, longitude: 88.3639, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700001' },
  { latitude: 17.3850, longitude: 78.4867, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500001' },
  { latitude: 23.0225, longitude: 72.5714, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380001' },
  { latitude: 18.5204, longitude: 73.8567, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411001' },
  { latitude: 26.9124, longitude: 75.7873, city: 'Jaipur', state: 'Rajasthan', country: 'India', pincode: '302001' },
  { latitude: 21.1458, longitude: 79.0882, city: 'Nagpur', state: 'Maharashtra', country: 'India', pincode: '440001' },
  { latitude: 15.2993, longitude: 74.1240, city: 'Goa', state: 'Goa', country: 'India', pincode: '403001' },
  { latitude: 11.0168, longitude: 76.9558, city: 'Coimbatore', state: 'Tamil Nadu', country: 'India', pincode: '641001' },
  { latitude: 26.8467, longitude: 80.9462, city: 'Lucknow', state: 'Uttar Pradesh', country: 'India', pincode: '226001' },
  { latitude: 25.5941, longitude: 85.1376, city: 'Patna', state: 'Bihar', country: 'India', pincode: '800001' },
  { latitude: 30.7333, longitude: 76.7794, city: 'Chandigarh', state: 'Chandigarh', country: 'India', pincode: '160001' },
  { latitude: 22.3072, longitude: 73.1812, city: 'Vadodara', state: 'Gujarat', country: 'India', pincode: '390001' },
  { latitude: 28.4595, longitude: 77.0266, city: 'Gurgaon', state: 'Haryana', country: 'India', pincode: '122001' },
  { latitude: 28.7041, longitude: 77.1025, city: 'Noida', state: 'Uttar Pradesh', country: 'India', pincode: '201301' },
  { latitude: 19.9975, longitude: 73.7898, city: 'Nashik', state: 'Maharashtra', country: 'India', pincode: '422001' },
  { latitude: 23.2599, longitude: 77.4126, city: 'Bhopal', state: 'Madhya Pradesh', country: 'India', pincode: '462001' }
];

const BANK_NAMES = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Punjab National Bank',
  'Bank of Baroda', 'Canara Bank', 'Union Bank of India', 'Bank of India',
  'Indian Bank', 'Central Bank of India', 'Axis Bank', 'Kotak Mahindra Bank',
  'IndusInd Bank', 'Yes Bank', 'Federal Bank', 'South Indian Bank'
];

const FRAUD_DESCRIPTIONS = {
  [FraudType.ATM]: [
    'Unauthorized ATM withdrawal using cloned card',
    'ATM skimming device detected, multiple victims',
    'Cash withdrawal without card present',
    'ATM transaction reversal fraud',
    'PIN compromise leading to unauthorized access'
  ],
  [FraudType.UPI]: [
    'Fraudulent UPI transaction using stolen credentials',
    'UPI ID spoofing for unauthorized payments',
    'Fake merchant UPI QR code scam',
    'UPI collect request fraud',
    'Social engineering leading to UPI fraud'
  ],
  [FraudType.CARD]: [
    'Credit card cloning and unauthorized usage',
    'Online card not present fraud',
    'Card details theft from merchant',
    'Contactless payment fraud',
    'Card replacement fraud'
  ],
  [FraudType.NET_BANKING]: [
    'Phishing attack leading to net banking fraud',
    'Credential stuffing attack on banking portal',
    'Man-in-the-middle attack during online banking',
    'Malware-based banking trojan attack',
    'Session hijacking during net banking'
  ]
};

// Generate random date within the last 12 months
const generateRandomDate = (): Date => {
  const now = new Date();
  const twelveMonthsAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const randomTime = twelveMonthsAgo.getTime() + Math.random() * (now.getTime() - twelveMonthsAgo.getTime());
  return new Date(randomTime);
};

// Generate random amount based on fraud type
const generateRandomAmount = (fraudType: FraudType): number => {
  const ranges = {
    [FraudType.ATM]: { min: 1000, max: 50000 },
    [FraudType.UPI]: { min: 100, max: 25000 },
    [FraudType.CARD]: { min: 500, max: 100000 },
    [FraudType.NET_BANKING]: { min: 5000, max: 500000 }
  };
  
  const range = ranges[fraudType];
  return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
};

// Generate severity based on amount
const generateSeverity = (amount: number): SeverityLevel => {
  if (amount < 5000) return SeverityLevel.LOW;
  if (amount < 25000) return SeverityLevel.MEDIUM;
  if (amount < 100000) return SeverityLevel.HIGH;
  return SeverityLevel.CRITICAL;
};

// Generate random location with slight variations
const generateLocation = (): Location => {
  const baseLocation = INDIAN_CITIES[Math.floor(Math.random() * INDIAN_CITIES.length)];
  return {
    ...baseLocation,
    latitude: baseLocation.latitude + (Math.random() - 0.5) * 0.1, // Small variation
    longitude: baseLocation.longitude + (Math.random() - 0.5) * 0.1
  };
};

// Generate a single fraud incident
const generateFraudIncident = (id: string): FraudIncident => {
  const fraudType = Object.values(FraudType)[Math.floor(Math.random() * Object.values(FraudType).length)];
  const amount = generateRandomAmount(fraudType);
  const severity = generateSeverity(amount);
  const timestamp = generateRandomDate();
  const location = generateLocation();
  const description = FRAUD_DESCRIPTIONS[fraudType][Math.floor(Math.random() * FRAUD_DESCRIPTIONS[fraudType].length)];
  
  return {
    id,
    type: fraudType,
    severity,
    amount,
    currency: 'INR',
    timestamp,
    location,
    description,
    victimId: `victim_${Math.random().toString(36).substr(2, 9)}`,
    bankName: BANK_NAMES[Math.floor(Math.random() * BANK_NAMES.length)],
    accountNumber: `****${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
    transactionId: `TXN${Math.random().toString(36).substr(2, 12).toUpperCase()}`,
    ipAddress: `${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`,
    deviceInfo: Math.random() > 0.5 ? 'Mobile App' : 'Web Browser',
    status: ['REPORTED', 'INVESTIGATING', 'RESOLVED', 'CLOSED'][Math.floor(Math.random() * 4)] as any,
    investigatorId: Math.random() > 0.3 ? `inv_${Math.random().toString(36).substr(2, 6)}` : undefined,
    relatedIncidents: Math.random() > 0.7 ? [`incident_${Math.random().toString(36).substr(2, 8)}`] : [],
    evidenceUrls: Math.random() > 0.5 ? [`https://evidence.fraud.gov.in/${Math.random().toString(36).substr(2, 10)}`] : [],
    tags: [fraudType.toLowerCase(), severity.toLowerCase(), location.state.toLowerCase().replace(' ', '_')],
    createdAt: timestamp,
    updatedAt: new Date(timestamp.getTime() + Math.random() * 86400000 * 7) // Up to 7 days later
  };
};

// Generate the complete dataset
export const generateMockFraudIncidents = (count: number = 1200): FraudIncident[] => {
  const incidents: FraudIncident[] = [];
  
  for (let i = 0; i < count; i++) {
    const incident = generateFraudIncident(`incident_${i.toString().padStart(6, '0')}`);
    incidents.push(incident);
  }
  
  // Sort by timestamp (most recent first)
  return incidents.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

// Pre-generated dataset for immediate use
export const mockFraudIncidents = generateMockFraudIncidents(1200);

// Helper functions for data analysis
export const getFraudIncidentsByType = (incidents: FraudIncident[] = mockFraudIncidents) => {
  return incidents.reduce((acc, incident) => {
    acc[incident.type] = (acc[incident.type] || 0) + 1;
    return acc;
  }, {} as Record<FraudType, number>);
};

export const getFraudIncidentsBySeverity = (incidents: FraudIncident[] = mockFraudIncidents) => {
  return incidents.reduce((acc, incident) => {
    acc[incident.severity] = (acc[incident.severity] || 0) + 1;
    return acc;
  }, {} as Record<SeverityLevel, number>);
};

export const getFraudIncidentsByState = (incidents: FraudIncident[] = mockFraudIncidents) => {
  return incidents.reduce((acc, incident) => {
    const state = incident.location.state;
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
};

export const getFraudTrendData = (incidents: FraudIncident[] = mockFraudIncidents) => {
  const monthlyData = incidents.reduce((acc, incident) => {
    const monthKey = `${incident.timestamp.getFullYear()}-${(incident.timestamp.getMonth() + 1).toString().padStart(2, '0')}`;
    if (!acc[monthKey]) {
      acc[monthKey] = { month: monthKey, count: 0, amount: 0 };
    }
    acc[monthKey].count += 1;
    acc[monthKey].amount += incident.amount;
    return acc;
  }, {} as Record<string, { month: string; count: number; amount: number }>);
  
  return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
};

export const getRecentIncidents = (incidents: FraudIncident[] = mockFraudIncidents, limit: number = 10) => {
  return incidents.slice(0, limit);
};