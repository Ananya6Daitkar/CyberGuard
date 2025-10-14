import { Location } from '../types/fraud';
import { PoliceStationType } from '../frontend/src/types/poi';

export interface PoliceStation {
  id: string;
  name: string;
  location: Location;
  contactInfo: {
    emergencyNumber: string;
    phone: string;
    address: string;
    jurisdiction: string;
    officerInCharge?: string;
  };
  stationType: PoliceStationType;
  createdAt: Date;
  updatedAt: Date;
}

// Police station types and their characteristics
const STATION_TYPES = [
  { type: PoliceStationType.MAIN, weight: 0.3 },
  { type: PoliceStationType.SUB, weight: 0.6 },
  { type: PoliceStationType.OUTPOST, weight: 0.1 }
];

// Common police station names and suffixes
const STATION_NAMES = [
  'Central Police Station',
  'City Police Station', 
  'Traffic Police Station',
  'Cyber Crime Police Station',
  'Economic Offences Police Station',
  'Women Police Station',
  'Railway Police Station',
  'Airport Police Station',
  'Commercial Street Police Station',
  'Market Police Station',
  'Industrial Area Police Station',
  'Residential Police Station'
];

const AREA_NAMES = [
  'Central', 'North', 'South', 'East', 'West',
  'Commercial', 'Industrial', 'Residential', 'Market',
  'Railway', 'Airport', 'Cyber Crime', 'Traffic',
  'Women', 'Economic Offences', 'Special Branch'
];

// Officer ranks and names
const OFFICER_RANKS = [
  'Inspector', 'Sub-Inspector', 'Assistant Sub-Inspector', 
  'Station House Officer', 'Circle Inspector'
];

const OFFICER_NAMES = [
  'Rajesh Kumar', 'Priya Sharma', 'Amit Singh', 'Sunita Devi', 'Vikram Yadav',
  'Meera Patel', 'Ravi Gupta', 'Kavita Joshi', 'Suresh Reddy', 'Anita Verma',
  'Manoj Tiwari', 'Deepika Nair', 'Ashok Pandey', 'Rekha Mishra', 'Sanjay Jain',
  'Pooja Agarwal', 'Ramesh Choudhary', 'Neha Kapoor', 'Dinesh Rao', 'Shweta Bhatt',
  'Arun Kumar', 'Seema Singh', 'Prakash Sharma', 'Ritu Gupta', 'Mohit Saxena'
];

// Police station locations across major Indian cities
const POLICE_STATION_LOCATIONS: Location[] = [
  // Mumbai
  { latitude: 19.0760, longitude: 72.8777, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400001' },
  { latitude: 19.0596, longitude: 72.8295, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400050' },
  { latitude: 19.1136, longitude: 72.8697, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400071' },
  { latitude: 19.0330, longitude: 72.8570, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400018' },
  { latitude: 19.0728, longitude: 72.8826, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400070' },
  { latitude: 19.0176, longitude: 72.8562, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400023' },
  
  // Delhi
  { latitude: 28.6139, longitude: 77.2090, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110001' },
  { latitude: 28.6508, longitude: 77.2311, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110005' },
  { latitude: 28.5355, longitude: 77.3910, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110092' },
  { latitude: 28.7041, longitude: 77.1025, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '201301' },
  { latitude: 28.6692, longitude: 77.4538, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110096' },
  { latitude: 28.6304, longitude: 77.2177, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110003' },
  
  // Bangalore
  { latitude: 12.9716, longitude: 77.5946, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560001' },
  { latitude: 12.9698, longitude: 77.7500, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560066' },
  { latitude: 12.9279, longitude: 77.6271, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560034' },
  { latitude: 13.0358, longitude: 77.5970, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560008' },
  { latitude: 12.9352, longitude: 77.6245, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560025' },
  { latitude: 12.9141, longitude: 77.6101, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560027' },
  
  // Chennai
  { latitude: 13.0827, longitude: 80.2707, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600001' },
  { latitude: 13.0878, longitude: 80.2785, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600018' },
  { latitude: 13.0475, longitude: 80.2209, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600024' },
  { latitude: 13.0569, longitude: 80.2425, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600006' },
  { latitude: 13.1185, longitude: 80.2574, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600084' },
  { latitude: 13.0067, longitude: 80.2206, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600017' },
  
  // Hyderabad
  { latitude: 17.3850, longitude: 78.4867, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500001' },
  { latitude: 17.4065, longitude: 78.4772, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500081' },
  { latitude: 17.4399, longitude: 78.3489, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500016' },
  { latitude: 17.4126, longitude: 78.4392, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500029' },
  { latitude: 17.4435, longitude: 78.3772, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500018' },
  { latitude: 17.4239, longitude: 78.4738, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500003' },
  
  // Pune
  { latitude: 18.5204, longitude: 73.8567, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411001' },
  { latitude: 18.5679, longitude: 73.9143, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411014' },
  { latitude: 18.4574, longitude: 73.8567, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411028' },
  { latitude: 18.5362, longitude: 73.8958, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411005' },
  { latitude: 18.5642, longitude: 73.7769, city: 'Pune', state: 'Maharashtra', country: 'India', pincode: '411038' },
  
  // Kolkata
  { latitude: 22.5726, longitude: 88.3639, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700001' },
  { latitude: 22.5448, longitude: 88.3426, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700017' },
  { latitude: 22.6203, longitude: 88.4370, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700156' },
  { latitude: 22.5675, longitude: 88.3918, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700019' },
  { latitude: 22.5355, longitude: 88.3209, city: 'Kolkata', state: 'West Bengal', country: 'India', pincode: '700027' },
  
  // Ahmedabad
  { latitude: 23.0225, longitude: 72.5714, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380001' },
  { latitude: 23.0395, longitude: 72.5660, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380015' },
  { latitude: 23.0732, longitude: 72.5290, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380052' },
  { latitude: 23.0258, longitude: 72.5873, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380009' },
  { latitude: 23.0449, longitude: 72.5362, city: 'Ahmedabad', state: 'Gujarat', country: 'India', pincode: '380013' }
];

// Generate realistic phone numbers for police stations
const generatePolicePhoneNumber = (cityCode: string): string => {
  const number = Math.floor(Math.random() * 90000000) + 10000000;
  return `${cityCode}-${number.toString().substring(0, 4)}-${number.toString().substring(4)}`;
};

// Generate emergency numbers (typically 100 + extension or direct lines)
const generateEmergencyNumber = (): string => {
  const emergencyNumbers = [
    '100', // Standard police emergency
    '1091', // Women helpline
    '1094', // Railway helpline
    '1073', // Road accident emergency
    '1077'  // Anti-corruption helpline
  ];
  
  // 70% chance of standard 100, 30% chance of specialized number
  if (Math.random() < 0.7) {
    return '100';
  } else {
    return emergencyNumbers[Math.floor(Math.random() * emergencyNumbers.length)];
  }
};

// Generate realistic addresses for police stations
const generatePoliceAddress = (location: Location): string => {
  const streetNumbers = [1, 2, 3, 5, 7, 12, 15, 18, 23, 25, 28, 32, 45, 67, 89, 101, 123, 156, 178, 201];
  const streetNames = [
    'Police Station Road', 'Government Road', 'Main Road', 'Station Road', 'Civil Lines',
    'Collectorate Road', 'Court Road', 'Municipal Road', 'District Road', 'Cantonment Road',
    'MG Road', 'Gandhi Road', 'Nehru Road', 'Patel Road', 'Shastri Road',
    'Police Colony', 'Government Colony', 'Officers Colony', 'Civil Lines Area'
  ];
  
  const streetNumber = streetNumbers[Math.floor(Math.random() * streetNumbers.length)];
  const streetName = streetNames[Math.floor(Math.random() * streetNames.length)];
  
  return `${streetNumber}, ${streetName}, ${location.city}, ${location.state} - ${location.pincode}`;
};

// Generate jurisdiction area
const generateJurisdiction = (location: Location, stationType: PoliceStationType): string => {
  const areaTypes = ['District', 'Zone', 'Circle', 'Division', 'Sector', 'Ward', 'Block'];
  const areaNames = [
    'Central', 'North', 'South', 'East', 'West', 'Commercial', 'Industrial', 
    'Residential', 'Market', 'Railway', 'Airport', 'IT Park', 'Business District'
  ];
  
  const areaType = areaTypes[Math.floor(Math.random() * areaTypes.length)];
  const areaName = areaNames[Math.floor(Math.random() * areaNames.length)];
  
  let jurisdictionSize = '';
  switch (stationType) {
    case PoliceStationType.MAIN:
      jurisdictionSize = `${location.city} ${areaType}`;
      break;
    case PoliceStationType.SUB:
      jurisdictionSize = `${areaName} ${areaType}, ${location.city}`;
      break;
    case PoliceStationType.OUTPOST:
      jurisdictionSize = `${areaName} Area, ${location.city}`;
      break;
  }
  
  return jurisdictionSize;
};

// Generate officer in charge
const generateOfficerInCharge = (): string => {
  const rank = OFFICER_RANKS[Math.floor(Math.random() * OFFICER_RANKS.length)];
  const name = OFFICER_NAMES[Math.floor(Math.random() * OFFICER_NAMES.length)];
  return `${rank} ${name}`;
};

// Generate station name based on location and type
const generateStationName = (location: Location, stationType: PoliceStationType): string => {
  const areaName = AREA_NAMES[Math.floor(Math.random() * AREA_NAMES.length)];
  
  switch (stationType) {
    case PoliceStationType.MAIN:
      return `${location.city} ${areaName} Police Station`;
    case PoliceStationType.SUB:
      return `${areaName} Police Sub-Station, ${location.city}`;
    case PoliceStationType.OUTPOST:
      return `${areaName} Police Outpost, ${location.city}`;
    default:
      return `${location.city} Police Station`;
  }
};

// Determine station type based on weighted random selection
const getStationType = (): PoliceStationType => {
  const random = Math.random();
  let cumulativeWeight = 0;
  
  for (const station of STATION_TYPES) {
    cumulativeWeight += station.weight;
    if (random <= cumulativeWeight) {
      return station.type;
    }
  }
  
  return PoliceStationType.SUB; // fallback
};

// City-specific phone area codes for police stations
const getCityPolicePhoneCode = (city: string): string => {
  const codes: Record<string, string> = {
    'Mumbai': '022',
    'New Delhi': '011', 
    'Bangalore': '080',
    'Chennai': '044',
    'Hyderabad': '040',
    'Pune': '020',
    'Kolkata': '033',
    'Ahmedabad': '079'
  };
  return codes[city] || '011';
};

// Generate a single police station
const generatePoliceStation = (id: string, location: Location): PoliceStation => {
  const stationType = getStationType();
  const phoneCode = getCityPolicePhoneCode(location.city);
  
  return {
    id,
    name: generateStationName(location, stationType),
    location,
    contactInfo: {
      emergencyNumber: generateEmergencyNumber(),
      phone: generatePolicePhoneNumber(phoneCode),
      address: generatePoliceAddress(location),
      jurisdiction: generateJurisdiction(location, stationType),
      officerInCharge: generateOfficerInCharge()
    },
    stationType,
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Random date within last year
    updatedAt: new Date()
  };
};

// Generate all police station locations
export const generateMockPoliceStations = (): PoliceStation[] => {
  return POLICE_STATION_LOCATIONS.map((location, index) => 
    generatePoliceStation(`police_${index.toString().padStart(3, '0')}`, location)
  );
};

// Pre-generated dataset
export const mockPoliceStations = generateMockPoliceStations();

// Helper functions
export const getPoliceStationsByCity = (stations: PoliceStation[] = mockPoliceStations, city: string) => {
  return stations.filter(station => station.location.city === city);
};

export const getPoliceStationsByType = (stations: PoliceStation[] = mockPoliceStations, type: PoliceStationType) => {
  return stations.filter(station => station.stationType === type);
};

export const getPoliceStationsByState = (stations: PoliceStation[] = mockPoliceStations, state: string) => {
  return stations.filter(station => station.location.state === state);
};

export const searchPoliceStationsByName = (stations: PoliceStation[] = mockPoliceStations, searchTerm: string) => {
  return stations.filter(station => 
    station.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    station.contactInfo.jurisdiction.toLowerCase().includes(searchTerm.toLowerCase())
  );
};

export const getEmergencyContacts = (stations: PoliceStation[] = mockPoliceStations) => {
  return stations.map(station => ({
    id: station.id,
    name: station.name,
    emergencyNumber: station.contactInfo.emergencyNumber,
    phone: station.contactInfo.phone,
    jurisdiction: station.contactInfo.jurisdiction,
    location: station.location
  }));
};