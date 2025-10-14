// Utility functions for heatmap data processing and optimization

import { FraudIncident, SeverityLevel } from '@/types/fraud';
import { HeatmapPoint } from '@/types/heatmap';

export interface HeatmapCluster {
  latitude: number;
  longitude: number;
  intensity: number;
  count: number;
  incidents: FraudIncident[];
}

/**
 * Clusters nearby incidents to improve heatmap performance
 * @param incidents Array of fraud incidents
 * @param clusterRadius Radius in degrees for clustering (default: 0.01 ≈ 1km)
 * @returns Array of clustered heatmap points
 */
export const clusterIncidents = (
  incidents: FraudIncident[], 
  clusterRadius: number = 0.01
): HeatmapCluster[] => {
  const clusters: HeatmapCluster[] = [];
  const processed = new Set<string>();

  incidents.forEach(incident => {
    if (processed.has(incident.id)) return;

    const cluster: HeatmapCluster = {
      latitude: incident.location.latitude,
      longitude: incident.location.longitude,
      intensity: getSeverityWeight(incident.severity),
      count: 1,
      incidents: [incident]
    };

    // Find nearby incidents to cluster
    incidents.forEach(otherIncident => {
      if (processed.has(otherIncident.id) || incident.id === otherIncident.id) return;

      const distance = calculateDistance(
        incident.location.latitude,
        incident.location.longitude,
        otherIncident.location.latitude,
        otherIncident.location.longitude
      );

      if (distance <= clusterRadius) {
        cluster.incidents.push(otherIncident);
        cluster.count++;
        cluster.intensity += getSeverityWeight(otherIncident.severity);
        processed.add(otherIncident.id);

        // Update cluster center (weighted average)
        const totalWeight = cluster.incidents.reduce((sum, inc) => sum + getSeverityWeight(inc.severity), 0);
        cluster.latitude = cluster.incidents.reduce((sum, inc) => 
          sum + inc.location.latitude * getSeverityWeight(inc.severity), 0) / totalWeight;
        cluster.longitude = cluster.incidents.reduce((sum, inc) => 
          sum + inc.location.longitude * getSeverityWeight(inc.severity), 0) / totalWeight;
      }
    });

    // Normalize intensity
    cluster.intensity = Math.min(cluster.intensity / cluster.count, 1.0);
    processed.add(incident.id);
    clusters.push(cluster);
  });

  return clusters;
};

/**
 * Calculate distance between two points in degrees
 */
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;
  return Math.sqrt(dLat * dLat + dLon * dLon);
};

/**
 * Get severity weight for calculations
 */
const getSeverityWeight = (severity: SeverityLevel): number => {
  switch (severity) {
    case SeverityLevel.CRITICAL: return 1.0;
    case SeverityLevel.HIGH: return 0.8;
    case SeverityLevel.MEDIUM: return 0.6;
    case SeverityLevel.LOW: return 0.4;
    default: return 0.4;
  }
};

/**
 * Aggregate incidents by location for better heatmap visualization
 * @param incidents Array of fraud incidents
 * @param precision Decimal precision for location grouping (default: 3)
 * @returns Array of aggregated heatmap points
 */
export const aggregateByLocation = (
  incidents: FraudIncident[], 
  precision: number = 3
): HeatmapPoint[] => {
  const locationMap = new Map<string, {
    incidents: FraudIncident[];
    totalAmount: number;
    maxSeverity: SeverityLevel;
  }>();

  // Group incidents by rounded location
  incidents.forEach(incident => {
    const lat = parseFloat(incident.location.latitude.toFixed(precision));
    const lon = parseFloat(incident.location.longitude.toFixed(precision));
    const key = `${lat},${lon}`;

    if (!locationMap.has(key)) {
      locationMap.set(key, {
        incidents: [],
        totalAmount: 0,
        maxSeverity: SeverityLevel.LOW
      });
    }

    const group = locationMap.get(key)!;
    group.incidents.push(incident);
    group.totalAmount += incident.amount;
    
    // Update max severity
    const severityOrder = [SeverityLevel.LOW, SeverityLevel.MEDIUM, SeverityLevel.HIGH, SeverityLevel.CRITICAL];
    if (severityOrder.indexOf(incident.severity) > severityOrder.indexOf(group.maxSeverity)) {
      group.maxSeverity = incident.severity;
    }
  });

  // Convert to heatmap points
  return Array.from(locationMap.entries()).map(([key, group]) => {
    const [lat, lon] = key.split(',').map(Number);
    return {
      latitude: lat,
      longitude: lon,
      intensity: Math.min(
        (group.incidents.length * getSeverityWeight(group.maxSeverity)) / 10, // Normalize by count and severity
        1.0
      )
    };
  });
};

/**
 * Filter incidents by time range for temporal heatmap analysis
 * @param incidents Array of fraud incidents
 * @param startDate Start date for filtering
 * @param endDate End date for filtering
 * @returns Filtered incidents
 */
export const filterByTimeRange = (
  incidents: FraudIncident[],
  startDate: Date,
  endDate: Date
): FraudIncident[] => {
  return incidents.filter(incident => {
    const incidentDate = new Date(incident.timestamp);
    return incidentDate >= startDate && incidentDate <= endDate;
  });
};

/**
 * Calculate heatmap statistics for performance monitoring
 * @param incidents Array of fraud incidents
 * @returns Statistics object
 */
export const calculateHeatmapStats = (incidents: FraudIncident[]) => {
  const validIncidents = incidents.filter(incident => 
    incident.location && 
    typeof incident.location.latitude === 'number' && 
    typeof incident.location.longitude === 'number'
  );

  const severityCounts = validIncidents.reduce((acc, incident) => {
    acc[incident.severity] = (acc[incident.severity] || 0) + 1;
    return acc;
  }, {} as Record<SeverityLevel, number>);

  const totalAmount = validIncidents.reduce((sum, incident) => sum + incident.amount, 0);
  const avgAmount = validIncidents.length > 0 ? totalAmount / validIncidents.length : 0;

  return {
    totalIncidents: incidents.length,
    validIncidents: validIncidents.length,
    invalidIncidents: incidents.length - validIncidents.length,
    severityCounts,
    totalAmount,
    avgAmount,
    dataQuality: validIncidents.length / incidents.length
  };
};