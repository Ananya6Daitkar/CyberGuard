import { Location } from '../types/fraud';
import { OperationalStatus, ATMType } from '../frontend/src/types/poi';

export interface ATMLocation {
  id: string;
  bankName: string;
  location: Location;
  contactInfo: {
    address: string;
    operationalStatus: OperationalStatus;
    services: string[];
    accessibility: boolean;
  };
  atmType: ATMType;
  createdAt: Date;
  updatedAt: Date;
}

// Major Indian banks that operate ATMs
const ATM_BANKS = [
  { name: 'State Bank of India', type: ATMType.ONSITE, weight: 0.25 },
  { name: 'HDFC Bank', type: ATMType.ONSITE, weight: 0.15 },
  { name: 'ICICI Bank', type: ATMType.ONSITE, weight: 0.12 },
  { name: 'Punjab National Bank', type: ATMType.ONSITE, weight: 0.08 },
  { name: 'Bank of Baroda', type: ATMType.ONSITE, weight: 0.06 },
  { name: 'Axis Bank', type: ATMType.ONSITE, weight: 0.08 },
  { name: 'Canara Bank', type: ATMType.ONSITE, weight: 0.05 },
  { name: 'Union Bank of India', type: ATMType.ONSITE, weight: 0.04 },
  { name: 'Bank of India', type: ATMType.ONSITE, weight: 0.04 },
  { name: 'Kotak Mahindra Bank', type: ATMType.ONSITE, weight: 0.05 },
  { name: 'IndusInd Bank', type: ATMType.OFFSITE, weight: 0.03 },
  { name: 'Yes Bank', type: ATMType.OFFSITE, weight: 0.02 },
  { name: 'Federal Bank', type: ATMType.OFFSITE, weight: 0.02 },
  { name: 'Tata Indicash', type: ATMType.WHITE_LABEL, weight: 0.01 }
];

// ATM services available
const ATM_SERVICES = [
  'Cash Withdrawal',
  'Balance Inquiry', 
  'Mini Statement',
  'PIN Change',
  'Cash Deposit',
  'Cheque Deposit',
  'Fund Transfer',
  'Mobile Recharge',
  'Bill Payment',
  'Insurance Premium',
  'Mutual Fund',
  'FD/RD Services',
  'Cardless Cash',
  'UPI Cash'
];

// ATM location types and their characteristics
const LOCATION_TYPES = [
  'Bank Branch', 'Shopping Mall', 'Metro Station', 'Airport', 'Railway Station',
  'Hospital', 'University', 'Office Complex', 'Residential Area', 'Market',
  'Petrol Pump', 'Hotel', 'Restaurant', 'ATM Kiosk', 'Bus Stand'
];

// ATM locations across major Indian cities (more dense than banks/police stations)
const ATM_LOCATIONS: Location[] = [
  // Mumbai - Higher density
  { latitude: 19.0760, longitude: 72.8777, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400001' },
  { latitude: 19.0596, longitude: 72.8295, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400050' },
  { latitude: 19.1136, longitude: 72.8697, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400071' },
  { latitude: 19.0330, longitude: 72.8570, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400018' },
  { latitude: 19.0728, longitude: 72.8826, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400070' },
  { latitude: 19.0176, longitude: 72.8562, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400023' },
  { latitude: 19.0896, longitude: 72.8656, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400050' },
  { latitude: 19.0544, longitude: 72.8320, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400052' },
  { latitude: 19.1075, longitude: 72.8263, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400104' },
  { latitude: 19.0378, longitude: 72.8478, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400013' },
  
  // Delhi
  { latitude: 28.6139, longitude: 77.2090, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110001' },
  { latitude: 28.6508, longitude: 77.2311, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110005' },
  { latitude: 28.5355, longitude: 77.3910, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110092' },
  { latitude: 28.7041, longitude: 77.1025, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '201301' },
  { latitude: 28.6692, longitude: 77.4538, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110096' },
  { latitude: 28.6304, longitude: 77.2177, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110003' },
  { latitude: 28.6448, longitude: 77.2167, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110006' },
  { latitude: 28.5706, longitude: 77.3272, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110025' },
  { latitude: 28.6289, longitude: 77.3783, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110092' },
  { latitude: 28.5245, longitude: 77.1855, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110016' },
  
  // Bangalore
  { latitude: 12.9716, longitude: 77.5946, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560001' },
  { latitude: 12.9698, longitude: 77.7500, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560066' },
  { latitude: 12.9279, longitude: 77.6271, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560034' },
  { latitude: 13.0358, longitude: 77.5970, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560008' },
  { latitude: 12.9352, longitude: 77.6245, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560025' },
  { latitude: 12.9141, longitude: 77.6101, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560027' },
  { latitude: 12.9634, longitude: 77.5855, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560002' },
  { latitude: 12.9767, longitude: 77.5993, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560009' },
  { latitude: 12.9082, longitude: 77.6476, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560068' },
  { latitude: 12.9591, longitude: 77.6974, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560037' },
  
  // Chennai
  { latitude: 13.0827, longitude: 80.2707, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600001' },
  { latitude: 13.0878, longitude: 80.2785, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600018' },
  { latitude: 13.0475, longitude: 80.2209, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600024' },
  { latitude: 13.0569, longitude: 80.2425, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600006' },
  { latitude: 13.1185, longitude: 80.2574, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600084' },
  { latitude: 13.0067, longitude: 80.2206, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600017' },
  { latitude: 13.0732, longitude: 80.2609, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600008' },
  { latitude: 13.0524, longitude: 80.2501, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600004' },
  { latitude: 13.0389, longitude: 80.2619, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600035' },
  { latitude: 13.1068, longitude: 80.2099, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600020' },
  
  // Hyderabad
  { latitude: 17.3850, longitude: 78.4867, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500001' },
  { latitude: 17.4065, longitude: 78.4772, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500081' },
  { latitude: 17.4399, longitude: 78.3489, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500016' },
  { latitude: 17.4126, longitude: 78.4392, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500029' },
  { latitude: 17.4435, longitude: 78.3772, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500018' },
  { latitude: 17.4239, longitude: 78.4738, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500003' },
  { latitude: 17.4474, longitude: 78.3915, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500033' },
  { latitude: 17.3616, longitude: 78.4747, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500095' },
  
  // Pune
  { latitude: 18.5204, longitude: 73.8567, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411001' },
  { latitude: 18.5679, longitude: 73.9143, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411014' },
  { latitude: 18.4574, longitude: 73.8567, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411028' },
  { latitude: 18.5362, longitude: 73.8958, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411005' },
  { latitude: 18.5642, longitude: 73.7769, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411038' },
  { latitude: 18.5018, longitude: 73.8636, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411002' },
  { latitude: 18.5793, longitude: 73.8143, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411029' },
  
  // Kolkata
  { latitude: 22.5726, longitude: 88.3639, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700001' },
  { latitude: 22.5448, longitude: 88.3426, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700017' },
  { latitude: 22.6203, longitude: 88.4370, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700156' },
  { latitude: 22.5675, longitude: 88.3918, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700019' },
  { latitude: 22.5355, longitude: 88.3209, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700027' },
  { latitude: 22.5958, longitude: 88.2636, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700108' },
  { latitude: 22.4953, longitude: 88.3709, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700029' },
  
  // Ahmedabad
  { latitude: 23.0225, longitude: 72.5714, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380001' },
  { latitude: 23.0395, longitude: 72.5660, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380015' },
  { latitude: 23.0732, longitude: 72.5290, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380052' },
  { latitude: 23.0258, longitude: 72.5873, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380009' },
  { latitude: 23.0449, longitude: 72.5362, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380013' },
  { latitude: 23.0216, longitude: 72.5797, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380006' }
];

// Generate operational status with realistic distribution
const generateOperationalStatus = (): OperationalStatus => {
  const random = Math.random();
  if (random < 0.85) return OperationalStatus.ACTIVE;      // 85% active
  if (random < 0.95) return OperationalStatus.MAINTENANCE; // 10% maintenance
  return OperationalStatus.INACTIVE;                       // 5% inactive
};

// Generate services based on ATM type and bank
const generateATMServices = (atmType: ATMType, bankName: string): string[] => {
  const baseServices = ['Cash Withdrawal', 'Balance Inquiry', 'Mini Statement', 'PIN Change'];
  const additionalServices = [...ATM_SERVICES];
  
  // Remove base services from additional
  baseServices.forEach(service => {
    const index = additionalServices.indexOf(service);
    if (index > -1) additionalServices.splice(index, 1);
  });
  
  let serviceCount = 4; // Base services
  
  // Onsite ATMs typically have more services
  if (atmType === ATMType.ONSITE) {
    serviceCount += Math.floor(Math.random() * 6) + 3; // 7-12 total services
  } else if (atmType === ATMType.OFFSITE) {
    serviceCount += Math.floor(Math.random() * 4) + 2; // 6-9 total services
  } else { // white_label
    serviceCount += Math.floor(Math.random() * 3) + 1; // 5-7 total services
  }
  
  const selectedServices = [...baseServices];
  
  // Randomly select additional services
  for (let i = 0; i < serviceCount - baseServices.length && additionalServices.length > 0; i++) {
    const randomIndex = Math.floor(Math.random() * additionalServices.length);
    selectedServices.push(additionalServices.splice(randomIndex, 1)[0]);
  }
  
  return selectedServices.sort();
};

// Generate realistic ATM addresses
const generateATMAddress = (location: Location): string => {
  const locationType = LOCATION_TYPES[Math.floor(Math.random() * LOCATION_TYPES.length)];
  const streetNumbers = [1, 2, 3, 5, 7, 12, 15, 18, 23, 25, 28, 32, 45, 67, 89, 101, 123, 156, 178, 201];
  const streetNames = [
    'MG Road', 'Brigade Road', 'Commercial Street', 'Residency Road', 'Richmond Road',
    'Connaught Place', 'Rajpath', 'Janpath', 'Karol Bagh', 'Lajpat Nagar',
    'Marine Drive', 'Linking Road', 'Hill Road', 'SV Road', 'Western Express Highway',
    'Anna Salai', 'T Nagar', 'Adyar', 'Velachery', 'OMR Road',
    'Banjara Hills', 'Jubilee Hills', 'Secunderabad', 'Gachibowli', 'Hitech City',
    'FC Road', 'JM Road', 'Koregaon Park', 'Viman Nagar', 'Hadapsar',
    'Park Street', 'Camac Street', 'AJC Bose Road', 'Rashbehari Avenue', 'Gariahat',
    'CG Road', 'SG Highway', 'Satellite', 'Vastrapur', 'Bopal'
  ];
  
  const streetNumber = streetNumbers[Math.floor(Math.random() * streetNumbers.length)];
  const streetName = streetNames[Math.floor(Math.random() * streetNames.length)];
  
  return `${locationType}, ${streetNumber}, ${streetName}, ${location.city}, ${location.state} - ${location.pincode}`;
};

// Determine accessibility (wheelchair accessible)
const generateAccessibility = (): boolean => {
  return Math.random() < 0.7; // 70% are accessible
};

// Select bank based on weighted distribution
const selectBank = (): { name: string; type: ATMType } => {
  const random = Math.random();
  let cumulativeWeight = 0;
  
  for (const bank of ATM_BANKS) {
    cumulativeWeight += bank.weight;
    if (random <= cumulativeWeight) {
      return { name: bank.name, type: bank.type };
    }
  }
  
  return ATM_BANKS[0]; // fallback
};

// Generate a single ATM location
const generateATMLocation = (id: string, location: Location): ATMLocation => {
  const bank = selectBank();
  const operationalStatus = generateOperationalStatus();
  
  return {
    id,
    bankName: bank.name,
    location,
    contactInfo: {
      address: generateATMAddress(location),
      operationalStatus,
      services: generateATMServices(bank.type, bank.name),
      accessibility: generateAccessibility()
    },
    atmType: bank.type,
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Random date within last year
    updatedAt: new Date()
  };
};

// Generate all ATM locations
export const generateMockATMs = (): ATMLocation[] => {
  return ATM_LOCATIONS.map((location, index) => 
    generateATMLocation(`atm_${index.toString().padStart(3, '0')}`, location)
  );
};

// Pre-generated dataset
export const mockATMs = generateMockATMs();

// Helper functions
export const getATMsByCity = (atms: ATMLocation[] = mockATMs, city: string) => {
  return atms.filter(atm => atm.location.city === city);
};

export const getATMsByBank = (atms: ATMLocation[] = mockATMs, bankName: string) => {
  return atms.filter(atm => atm.bankName === bankName);
};

export const getATMsByType = (atms: ATMLocation[] = mockATMs, type: ATMType) => {
  return atms.filter(atm => atm.atmType === type);
};

export const getATMsByStatus = (atms: ATMLocation[] = mockATMs, status: 'active' | 'inactive' | 'maintenance') => {
  return atms.filter(atm => atm.contactInfo.operationalStatus === status);
};

export const getATMsByState = (atms: ATMLocation[] = mockATMs, state: string) => {
  return atms.filter(atm => atm.location.state === state);
};

export const getAccessibleATMs = (atms: ATMLocation[] = mockATMs) => {
  return atms.filter(atm => atm.contactInfo.accessibility);
};

export const searchATMsByService = (atms: ATMLocation[] = mockATMs, service: string) => {
  return atms.filter(atm => 
    atm.contactInfo.services.some(s => s.toLowerCase().includes(service.toLowerCase()))
  );
};

export const getATMStatistics = (atms: ATMLocation[] = mockATMs) => {
  const total = atms.length;
  const byStatus = atms.reduce((acc, atm) => {
    acc[atm.contactInfo.operationalStatus] = (acc[atm.contactInfo.operationalStatus] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const byType = atms.reduce((acc, atm) => {
    acc[atm.atmType] = (acc[atm.atmType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const accessible = atms.filter(atm => atm.contactInfo.accessibility).length;
  
  return {
    total,
    byStatus,
    byType,
    accessible,
    accessibilityPercentage: Math.round((accessible / total) * 100)
  };
};