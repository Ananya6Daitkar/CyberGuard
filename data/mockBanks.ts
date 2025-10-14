import { Location } from '../types/fraud';
import { BankType } from '../frontend/src/types/poi';

export interface BankLocation {
  id: string;
  name: string;
  location: Location;
  contactInfo: {
    phone: string;
    address: string;
    operatingHours: string;
    services: string[];
    ifscCode?: string;
  };
  bankType: BankType;
  createdAt: Date;
  updatedAt: Date;
}

// Major Indian banks with realistic data
const BANK_NAMES = [
  { name: 'State Bank of India', type: BankType.PUBLIC, ifscPrefix: 'SBIN' },
  { name: 'HDFC Bank', type: BankType.PRIVATE, ifscPrefix: 'HDFC' },
  { name: 'ICICI Bank', type: BankType.PRIVATE, ifscPrefix: 'ICIC' },
  { name: 'Punjab National Bank', type: BankType.PUBLIC, ifscPrefix: 'PUNB' },
  { name: 'Bank of Baroda', type: BankType.PUBLIC, ifscPrefix: 'BARB' },
  { name: 'Axis Bank', type: BankType.PRIVATE, ifscPrefix: 'UTIB' },
  { name: 'Canara Bank', type: BankType.PUBLIC, ifscPrefix: 'CNRB' },
  { name: 'Union Bank of India', type: BankType.PUBLIC, ifscPrefix: 'UBIN' },
  { name: 'Bank of India', type: BankType.PUBLIC, ifscPrefix: 'BKID' },
  { name: 'Indian Bank', type: BankType.PUBLIC, ifscPrefix: 'IDIB' },
  { name: 'Kotak Mahindra Bank', type: BankType.PRIVATE, ifscPrefix: 'KKBK' },
  { name: 'IndusInd Bank', type: BankType.PRIVATE, ifscPrefix: 'INDB' },
  { name: 'Yes Bank', type: BankType.PRIVATE, ifscPrefix: 'YESB' },
  { name: 'Federal Bank', type: BankType.PRIVATE, ifscPrefix: 'FDRL' },
  { name: 'IDFC First Bank', type: BankType.PRIVATE, ifscPrefix: 'IDFB' }
];

const BANK_SERVICES = [
  'Personal Banking',
  'Business Banking',
  'ATM Services',
  'Internet Banking',
  'Mobile Banking',
  'Loan Services',
  'Credit Cards',
  'Debit Cards',
  'Foreign Exchange',
  'Investment Services',
  'Insurance Services',
  'Safe Deposit Lockers',
  'RTGS/NEFT',
  'UPI Services',
  'Cheque Services'
];

// Bank locations across major Indian cities
const BANK_LOCATIONS: Location[] = [
  // Mumbai
  { latitude: 19.0760, longitude: 72.8777, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400001' },
  { latitude: 19.0596, longitude: 72.8295, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400050' },
  { latitude: 19.1136, longitude: 72.8697, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400071' },
  { latitude: 19.0330, longitude: 72.8570, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400018' },
  { latitude: 19.0728, longitude: 72.8826, city: 'Mumbai', state: 'Maharashtra', country: 'India', pincode: '400070' },
  
  // Delhi
  { latitude: 28.6139, longitude: 77.2090, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110001' },
  { latitude: 28.6508, longitude: 77.2311, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110005' },
  { latitude: 28.5355, longitude: 77.3910, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110092' },
  { latitude: 28.7041, longitude: 77.1025, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '201301' },
  { latitude: 28.6692, longitude: 77.4538, city: 'New Delhi', state: 'Delhi', country: 'India', pincode: '110096' },
  
  // Bangalore
  { latitude: 12.9716, longitude: 77.5946, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560001' },
  { latitude: 12.9698, longitude: 77.7500, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560066' },
  { latitude: 12.9279, longitude: 77.6271, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560034' },
  { latitude: 13.0358, longitude: 77.5970, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560008' },
  { latitude: 12.9352, longitude: 77.6245, city: 'Bangalore', state: 'Karnataka', country: 'India', pincode: '560025' },
  
  // Chennai
  { latitude: 13.0827, longitude: 80.2707, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600001' },
  { latitude: 13.0878, longitude: 80.2785, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600018' },
  { latitude: 13.0475, longitude: 80.2209, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600024' },
  { latitude: 13.0569, longitude: 80.2425, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600006' },
  { latitude: 13.1185, longitude: 80.2574, city: 'Chennai', state: 'Tamil Nadu', country: 'India', pincode: '600084' },
  
  // Hyderabad
  { latitude: 17.3850, longitude: 78.4867, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500001' },
  { latitude: 17.4065, longitude: 78.4772, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500081' },
  { latitude: 17.4399, longitude: 78.3489, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500016' },
  { latitude: 17.4126, longitude: 78.4392, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500029' },
  { latitude: 17.4435, longitude: 78.3772, city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '500018' },
  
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

// Generate realistic phone numbers
const generatePhoneNumber = (cityCode: string): string => {
  const number = Math.floor(Math.random() * 90000000) + 10000000;
  return `${cityCode}-${number.toString().substring(0, 4)}-${number.toString().substring(4)}`;
};

// Generate IFSC codes
const generateIFSCCode = (bankPrefix: string, location: Location): string => {
  const cityCode = location.city.substring(0, 3).toUpperCase();
  const branchCode = Math.floor(Math.random() * 9000) + 1000;
  return `${bankPrefix}0${cityCode}${branchCode}`;
};

// Generate realistic addresses
const generateAddress = (location: Location): string => {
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
  
  return `${streetNumber}, ${streetName}, ${location.city}, ${location.state} - ${location.pincode}`;
};

// Generate operating hours
const generateOperatingHours = (): string => {
  const weekdayHours = [
    '9:00 AM - 4:00 PM',
    '9:30 AM - 4:30 PM', 
    '10:00 AM - 5:00 PM',
    '9:00 AM - 3:30 PM',
    '10:00 AM - 4:00 PM'
  ];
  
  const saturdayHours = [
    '9:00 AM - 1:00 PM',
    '9:30 AM - 1:30 PM',
    '10:00 AM - 2:00 PM'
  ];
  
  const weekday = weekdayHours[Math.floor(Math.random() * weekdayHours.length)];
  const saturday = saturdayHours[Math.floor(Math.random() * saturdayHours.length)];
  
  return `Mon-Fri: ${weekday}, Sat: ${saturday}, Sun: Closed`;
};

// Generate services for a bank
const generateServices = (bankType: BankType): string[] => {
  const baseServices = ['Personal Banking', 'ATM Services', 'Internet Banking', 'Mobile Banking', 'Cheque Services'];
  const additionalServices = [...BANK_SERVICES];
  
  // Remove base services from additional
  baseServices.forEach(service => {
    const index = additionalServices.indexOf(service);
    if (index > -1) additionalServices.splice(index, 1);
  });
  
  // Private banks typically offer more services
  const serviceCount = bankType === BankType.PRIVATE ? 
    Math.floor(Math.random() * 6) + 8 : // 8-13 services
    Math.floor(Math.random() * 4) + 6;  // 6-9 services
  
  const selectedServices = [...baseServices];
  
  // Randomly select additional services
  for (let i = 0; i < serviceCount - baseServices.length && additionalServices.length > 0; i++) {
    const randomIndex = Math.floor(Math.random() * additionalServices.length);
    selectedServices.push(additionalServices.splice(randomIndex, 1)[0]);
  }
  
  return selectedServices.sort();
};

// City-specific phone area codes
const getCityPhoneCode = (city: string): string => {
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

// Generate a single bank location
const generateBankLocation = (id: string, location: Location): BankLocation => {
  const bankInfo = BANK_NAMES[Math.floor(Math.random() * BANK_NAMES.length)];
  const phoneCode = getCityPhoneCode(location.city);
  
  return {
    id,
    name: `${bankInfo.name} - ${location.city} Branch`,
    location,
    contactInfo: {
      phone: generatePhoneNumber(phoneCode),
      address: generateAddress(location),
      operatingHours: generateOperatingHours(),
      services: generateServices(bankInfo.type),
      ifscCode: generateIFSCCode(bankInfo.ifscPrefix, location)
    },
    bankType: bankInfo.type,
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Random date within last year
    updatedAt: new Date()
  };
};

// Generate all bank locations
export const generateMockBanks = (): BankLocation[] => {
  return BANK_LOCATIONS.map((location, index) => 
    generateBankLocation(`bank_${index.toString().padStart(3, '0')}`, location)
  );
};

// Pre-generated dataset
export const mockBanks = generateMockBanks();

// Helper functions
export const getBanksByCity = (banks: BankLocation[] = mockBanks, city: string) => {
  return banks.filter(bank => bank.location.city === city);
};

export const getBanksByType = (banks: BankLocation[] = mockBanks, type: BankType) => {
  return banks.filter(bank => bank.bankType === type);
};

export const getBanksByState = (banks: BankLocation[] = mockBanks, state: string) => {
  return banks.filter(bank => bank.location.state === state);
};

export const searchBanksByName = (banks: BankLocation[] = mockBanks, searchTerm: string) => {
  return banks.filter(bank => 
    bank.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
};