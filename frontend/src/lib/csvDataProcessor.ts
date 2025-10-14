/**
 * CSV Data Processing utilities for cybercrime analytics
 */

export interface CybercrimeRecord {
  timestamp: string;
  city: string;
  crime_type: string;
  amount_stolen: number;
  complainant_lat: number;
  complainant_lon: number;
  withdrawal_lat: number;
  withdrawal_lon: number;
}

export interface ProcessedAnalytics {
  totalIncidents: number;
  totalAmount: number;
  avgAmount: number;
  maxAmount: number;
  crimeTypeData: Array<{ name: string; value: number; color: string }>;
  cityData: Array<{ name: string; value: number }>;
  trendData: Array<{ month: string; incidents: number; amount: number }>;
  filteredData: CybercrimeRecord[];
}

const COLORS = {
  'UPI Fraud': '#ef4444',
  'Phishing': '#f97316', 
  'Card Skimming': '#eab308',
  'Loan App Fraud': '#8b5cf6'
};

/**
 * Parse CSV text into structured data
 */
export function parseCsvData(csvText: string): CybercrimeRecord[] {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',');
  
  return lines.slice(1).map(line => {
    const values = line.split(',');
    return {
      timestamp: values[0],
      city: values[1],
      crime_type: values[2],
      amount_stolen: parseInt(values[3]) || 0,
      complainant_lat: parseFloat(values[4]) || 0,
      complainant_lon: parseFloat(values[5]) || 0,
      withdrawal_lat: parseFloat(values[6]) || 0,
      withdrawal_lon: parseFloat(values[7]) || 0
    };
  }).filter(record => record.timestamp && record.city); // Filter out invalid records
}

/**
 * Process cybercrime data for analytics
 */
export function processAnalytics(
  data: CybercrimeRecord[], 
  timeRange: string = 'all', 
  selectedCity: string = 'all'
): ProcessedAnalytics {
  let filteredData = [...data];

  // Filter by city
  if (selectedCity !== 'all') {
    filteredData = filteredData.filter(item => item.city === selectedCity);
  }

  // Filter by time range
  if (timeRange !== 'all') {
    const now = new Date();
    const cutoffDate = new Date();
    
    switch (timeRange) {
      case '7d':
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        cutoffDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        cutoffDate.setDate(now.getDate() - 90);
        break;
    }
    
    filteredData = filteredData.filter(item => 
      new Date(item.timestamp) >= cutoffDate
    );
  }

  // Crime type distribution
  const crimeTypeData = Object.entries(
    filteredData.reduce((acc, item) => {
      acc[item.crime_type] = (acc[item.crime_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ 
    name, 
    value, 
    color: COLORS[name as keyof typeof COLORS] || '#6b7280' 
  }));

  // City distribution
  const cityData = Object.entries(
    filteredData.reduce((acc, item) => {
      acc[item.city] = (acc[item.city] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Amount analysis
  const totalAmount = filteredData.reduce((sum, item) => sum + item.amount_stolen, 0);
  const avgAmount = totalAmount / filteredData.length || 0;
  const maxAmount = Math.max(...filteredData.map(item => item.amount_stolen));

  // Monthly trend
  const monthlyData = filteredData.reduce((acc, item) => {
    const date = new Date(item.timestamp);
    const month = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    if (!acc[month]) {
      acc[month] = { month, incidents: 0, amount: 0 };
    }
    acc[month].incidents += 1;
    acc[month].amount += item.amount_stolen;
    return acc;
  }, {} as Record<string, { month: string; incidents: number; amount: number }>);

  const trendData = Object.values(monthlyData).sort((a, b) => {
    const dateA = new Date(a.month + ' 01');
    const dateB = new Date(b.month + ' 01');
    return dateA.getTime() - dateB.getTime();
  });

  return {
    totalIncidents: filteredData.length,
    totalAmount,
    avgAmount,
    maxAmount,
    crimeTypeData,
    cityData,
    trendData,
    filteredData
  };
}

/**
 * Load CSV data from the public directory
 */
export async function loadCsvData(): Promise<CybercrimeRecord[]> {
  try {
    // Try to load the complex CSV first
    const response = await fetch('/data/cybercrime_complaints_complex.csv');
    if (response.ok) {
      const csvText = await response.text();
      return parseCsvData(csvText);
    }
    
    // Fallback to simple CSV
    const fallbackResponse = await fetch('/data/cybercrime_complaints.csv');
    if (fallbackResponse.ok) {
      const csvText = await fallbackResponse.text();
      return parseCsvData(csvText);
    }
    
    throw new Error('No CSV data available');
  } catch (error) {
    console.error('Failed to load CSV data:', error);
    return [];
  }
}

/**
 * Generate mock data for development/demo purposes
 */
export function generateMockData(): CybercrimeRecord[] {
  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Kolkata'];
  const crimeTypes = ['UPI Fraud', 'Phishing', 'Card Skimming', 'Loan App Fraud'];
  const mockData: CybercrimeRecord[] = [];
  
  // Generate more realistic data with patterns
  for (let i = 0; i < 500; i++) {
    const city = cities[Math.floor(Math.random() * cities.length)];
    const crimeType = crimeTypes[Math.floor(Math.random() * crimeTypes.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 365));
    
    // Make UPI Fraud more common (40% of cases)
    let selectedCrimeType = crimeType;
    if (Math.random() < 0.4) {
      selectedCrimeType = 'UPI Fraud';
    }
    
    // Vary amounts based on crime type
    let amount = 1000;
    switch (selectedCrimeType) {
      case 'UPI Fraud':
        amount = Math.floor(Math.random() * 30000) + 2000;
        break;
      case 'Phishing':
        amount = Math.floor(Math.random() * 50000) + 5000;
        break;
      case 'Card Skimming':
        amount = Math.floor(Math.random() * 20000) + 1000;
        break;
      case 'Loan App Fraud':
        amount = Math.floor(Math.random() * 80000) + 10000;
        break;
    }
    
    // City-specific coordinates
    let lat = 20, lon = 70;
    switch (city) {
      case 'Mumbai':
        lat = 19.0760 + (Math.random() - 0.5) * 0.2;
        lon = 72.8777 + (Math.random() - 0.5) * 0.2;
        break;
      case 'Delhi':
        lat = 28.7041 + (Math.random() - 0.5) * 0.2;
        lon = 77.1025 + (Math.random() - 0.5) * 0.2;
        break;
      case 'Bangalore':
        lat = 12.9716 + (Math.random() - 0.5) * 0.2;
        lon = 77.5946 + (Math.random() - 0.5) * 0.2;
        break;
      case 'Hyderabad':
        lat = 17.3850 + (Math.random() - 0.5) * 0.2;
        lon = 78.4867 + (Math.random() - 0.5) * 0.2;
        break;
      case 'Kolkata':
        lat = 22.5726 + (Math.random() - 0.5) * 0.2;
        lon = 88.3639 + (Math.random() - 0.5) * 0.2;
        break;
    }
    
    mockData.push({
      timestamp: date.toISOString(),
      city,
      crime_type: selectedCrimeType,
      amount_stolen: amount,
      complainant_lat: lat,
      complainant_lon: lon,
      withdrawal_lat: lat + (Math.random() - 0.5) * 0.05,
      withdrawal_lon: lon + (Math.random() - 0.5) * 0.05
    });
  }
  
  return mockData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}