// Points of Interest (POI) data models for the Enhanced Map Features

import { Location } from './fraud';

// Bank-related types and interfaces
export enum BankType {
  PUBLIC = 'public',
  PRIVATE = 'private',
  COOPERATIVE = 'cooperative'
}

export interface BankContactInfo {
  phone: string;
  address: string;
  operatingHours: string;
  services: string[];
  ifscCode?: string;
}

export interface BankLocation {
  id: string;
  name: string;
  location: Location;
  contactInfo: BankContactInfo;
  bankType: BankType;
  createdAt: Date;
  updatedAt: Date;
}

// Police Station-related types and interfaces
export enum PoliceStationType {
  MAIN = 'main',
  SUB = 'sub',
  OUTPOST = 'outpost'
}

export interface PoliceContactInfo {
  emergencyNumber: string;
  phone: string;
  address: string;
  jurisdiction: string;
  officerInCharge?: string;
}

export interface PoliceStation {
  id: string;
  name: string;
  location: Location;
  contactInfo: PoliceContactInfo;
  stationType: PoliceStationType;
  createdAt: Date;
  updatedAt: Date;
}

// ATM-related types and interfaces
export enum ATMType {
  ONSITE = 'onsite',
  OFFSITE = 'offsite',
  WHITE_LABEL = 'white_label'
}

export enum OperationalStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance'
}

export interface ATMContactInfo {
  address: string;
  operationalStatus: OperationalStatus;
  services: string[];
  accessibility: boolean;
}

export interface ATMLocation {
  id: string;
  bankName: string;
  location: Location;
  contactInfo: ATMContactInfo;
  atmType: ATMType;
  createdAt: Date;
  updatedAt: Date;
}

// Unified POI data structure
export interface POIData {
  banks: BankLocation[];
  policeStations: PoliceStation[];
  atms: ATMLocation[];
  lastUpdated: Date;
  dataSource: string;
}

// Validation functions for POI data
export const validateBankLocation = (bank: Partial<BankLocation>): string[] => {
  const errors: string[] = [];
  
  if (!bank.id) errors.push('Bank ID is required');
  if (!bank.name) errors.push('Bank name is required');
  if (!bank.location) errors.push('Bank location is required');
  if (!bank.contactInfo) errors.push('Bank contact information is required');
  if (!bank.bankType || !Object.values(BankType).includes(bank.bankType)) {
    errors.push('Valid bank type is required');
  }
  
  // Validate contact info if present
  if (bank.contactInfo) {
    if (!bank.contactInfo.phone) errors.push('Bank phone number is required');
    if (!bank.contactInfo.address) errors.push('Bank address is required');
    if (!bank.contactInfo.operatingHours) errors.push('Bank operating hours are required');
    if (!bank.contactInfo.services || !Array.isArray(bank.contactInfo.services)) {
      errors.push('Bank services must be an array');
    }
  }
  
  return errors;
};

export const validatePoliceStation = (station: Partial<PoliceStation>): string[] => {
  const errors: string[] = [];
  
  if (!station.id) errors.push('Police station ID is required');
  if (!station.name) errors.push('Police station name is required');
  if (!station.location) errors.push('Police station location is required');
  if (!station.contactInfo) errors.push('Police station contact information is required');
  if (!station.stationType || !Object.values(PoliceStationType).includes(station.stationType)) {
    errors.push('Valid police station type is required');
  }
  
  // Validate contact info if present
  if (station.contactInfo) {
    if (!station.contactInfo.emergencyNumber) errors.push('Emergency number is required');
    if (!station.contactInfo.phone) errors.push('Police station phone number is required');
    if (!station.contactInfo.address) errors.push('Police station address is required');
    if (!station.contactInfo.jurisdiction) errors.push('Police station jurisdiction is required');
  }
  
  return errors;
};

export const validateATMLocation = (atm: Partial<ATMLocation>): string[] => {
  const errors: string[] = [];
  
  if (!atm.id) errors.push('ATM ID is required');
  if (!atm.bankName) errors.push('ATM bank name is required');
  if (!atm.location) errors.push('ATM location is required');
  if (!atm.contactInfo) errors.push('ATM contact information is required');
  if (!atm.atmType || !Object.values(ATMType).includes(atm.atmType)) {
    errors.push('Valid ATM type is required');
  }
  
  // Validate contact info if present
  if (atm.contactInfo) {
    if (!atm.contactInfo.address) errors.push('ATM address is required');
    if (!atm.contactInfo.operationalStatus || !Object.values(OperationalStatus).includes(atm.contactInfo.operationalStatus)) {
      errors.push('Valid operational status is required');
    }
    if (!atm.contactInfo.services || !Array.isArray(atm.contactInfo.services)) {
      errors.push('ATM services must be an array');
    }
    if (atm.contactInfo.accessibility === undefined) {
      errors.push('ATM accessibility information is required');
    }
  }
  
  return errors;
};

export const validatePOIData = (poiData: Partial<POIData>): string[] => {
  const errors: string[] = [];
  
  if (!poiData.banks || !Array.isArray(poiData.banks)) {
    errors.push('Banks data must be an array');
  }
  if (!poiData.policeStations || !Array.isArray(poiData.policeStations)) {
    errors.push('Police stations data must be an array');
  }
  if (!poiData.atms || !Array.isArray(poiData.atms)) {
    errors.push('ATMs data must be an array');
  }
  if (!poiData.lastUpdated) errors.push('Last updated timestamp is required');
  if (!poiData.dataSource) errors.push('Data source is required');
  
  return errors;
};

// Utility functions for POI data processing
export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format Indian phone numbers
  if (cleaned.length === 10) {
    return `+91-${cleaned.slice(0, 5)}-${cleaned.slice(5)}`;
  } else if (cleaned.length === 11 && cleaned.startsWith('0')) {
    return `+91-${cleaned.slice(1, 6)}-${cleaned.slice(6)}`;
  } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+${cleaned.slice(0, 2)}-${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone; // Return original if format doesn't match
};

export const formatAddress = (address: string): string => {
  return address.trim().replace(/\s+/g, ' ');
};

export const isOperational = (status: OperationalStatus): boolean => {
  return status === OperationalStatus.ACTIVE;
};

export const getContactDisplayText = (contactInfo: BankContactInfo | PoliceContactInfo | ATMContactInfo): string => {
  if ('emergencyNumber' in contactInfo) {
    // Police station
    return `Emergency: ${contactInfo.emergencyNumber}, Phone: ${contactInfo.phone}`;
  } else if ('operationalStatus' in contactInfo) {
    // ATM
    return `Status: ${contactInfo.operationalStatus.toUpperCase()}, Address: ${contactInfo.address}`;
  } else {
    // Bank
    return `Phone: ${contactInfo.phone}, Hours: ${contactInfo.operatingHours}`;
  }
};