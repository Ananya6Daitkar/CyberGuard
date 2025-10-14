/**
 * Utility functions for handling hotspot data from different sources
 */

import { Hotspot as PythonHotspot } from './pythonApiClient';
import { Hotspot, RiskLevel, FraudType, Location } from '@/types/fraud';

/**
 * Convert Python backend hotspot to frontend Hotspot interface
 */
export const convertPythonHotspot = (pythonHotspot: PythonHotspot): Hotspot => {
  // Convert risk score (0.0-1.0) to risk level
  const getRiskLevel = (risk: number): RiskLevel => {
    if (risk >= 0.8) return RiskLevel.CRITICAL;
    if (risk >= 0.6) return RiskLevel.HIGH;
    if (risk >= 0.4) return RiskLevel.MEDIUM;
    return RiskLevel.LOW;
  };

  // Create a basic location from lat/lng
  const location: Location = {
    latitude: pythonHotspot.lat,
    longitude: pythonHotspot.lng,
    city: 'Unknown City', // Will be updated by reverse geocoding if needed
    state: 'Unknown State',
    country: 'India'
  };

  // Create a simplified hotspot with reasonable defaults
  const hotspot: Hotspot = {
    id: `python-hotspot-${pythonHotspot.id}`,
    name: `Hotspot Zone ${pythonHotspot.id}`,
    location,
    riskLevel: getRiskLevel(pythonHotspot.risk),
    incidentCount: Math.floor(pythonHotspot.risk * 50), // Estimate based on risk
    totalAmount: Math.floor(pythonHotspot.risk * 1000000), // Estimate in rupees
    averageAmount: Math.floor(pythonHotspot.risk * 50000), // Estimate
    dominantFraudType: FraudType.UPI, // Default to most common type
    fraudTypes: {
      [FraudType.UPI]: Math.floor(pythonHotspot.risk * 20),
      [FraudType.ATM]: Math.floor(pythonHotspot.risk * 15),
      [FraudType.CARD]: Math.floor(pythonHotspot.risk * 10),
      [FraudType.NET_BANKING]: Math.floor(pythonHotspot.risk * 5)
    },
    timeRange: {
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      endDate: new Date()
    },
    radius: 2.5, // Default 2.5km radius
    confidence: pythonHotspot.risk, // Use risk as confidence
    trendDirection: pythonHotspot.risk > 0.7 ? 'INCREASING' : 
                   pythonHotspot.risk < 0.3 ? 'DECREASING' : 'STABLE',
    lastIncidentDate: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)), // Random within last week
    alertsGenerated: Math.floor(pythonHotspot.risk * 10),
    isActive: pythonHotspot.risk > 0.3,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    updatedAt: new Date()
  };

  return hotspot;
};

/**
 * Create a simplified hotspot marker for Python backend data
 */
export interface SimpleHotspot {
  id: number;
  lat: number;
  lng: number;
  risk: number;
  name?: string;
  riskLevel: RiskLevel;
}

export const createSimpleHotspot = (pythonHotspot: PythonHotspot): SimpleHotspot => {
  const getRiskLevel = (risk: number): RiskLevel => {
    if (risk >= 0.8) return RiskLevel.CRITICAL;
    if (risk >= 0.6) return RiskLevel.HIGH;
    if (risk >= 0.4) return RiskLevel.MEDIUM;
    return RiskLevel.LOW;
  };

  return {
    id: pythonHotspot.id,
    lat: pythonHotspot.lat,
    lng: pythonHotspot.lng,
    risk: pythonHotspot.risk,
    name: `Zone ${pythonHotspot.id}`,
    riskLevel: getRiskLevel(pythonHotspot.risk)
  };
};

/**
 * Get risk level color for visualization
 */
export const getRiskColor = (riskLevel: RiskLevel): string => {
  const colors = {
    [RiskLevel.CRITICAL]: '#ef4444', // red-500
    [RiskLevel.HIGH]: '#f59e0b', // amber-500
    [RiskLevel.MEDIUM]: '#eab308', // yellow-500
    [RiskLevel.LOW]: '#22c55e', // green-500
  };
  return colors[riskLevel];
};

/**
 * Get risk level from numeric score
 */
export const getRiskLevelFromScore = (score: number): RiskLevel => {
  if (score >= 0.8) return RiskLevel.CRITICAL;
  if (score >= 0.6) return RiskLevel.HIGH;
  if (score >= 0.4) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
};