// Export all data models and mock datasets

// Type definitions
export * from '../types/fraud';

// Mock datasets
export * from './mockFraudIncidents';
export * from './mockAlerts';
export * from './mockHotspots';
export * from './mockBanks';
export * from './mockPoliceStations';
export * from './mockATMs';
export * from './indiaGeoJSON';

// Summary statistics for dashboard
export const getDashboardSummary = () => {
  const { mockFraudIncidents, getFraudIncidentsByType, getFraudIncidentsBySeverity } = require('./mockFraudIncidents');
  const { mockAlerts, getActiveAlerts, getAlertsBySeverity } = require('./mockAlerts');
  const { mockHotspots, getActiveHotspots, getCriticalHotspots } = require('./mockHotspots');
  
  const totalIncidents = mockFraudIncidents.length;
  const totalAmount = mockFraudIncidents.reduce((sum: number, incident: any) => sum + incident.amount, 0);
  const activeAlerts = getActiveAlerts().length;
  const activeHotspots = getActiveHotspots().length;
  const criticalHotspots = getCriticalHotspots().length;
  
  // Recent incidents (last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentIncidents = mockFraudIncidents.filter((incident: any) => 
    new Date(incident.timestamp) > sevenDaysAgo
  ).length;
  
  // Trend calculation (comparing last 7 days vs previous 7 days)
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const previousWeekIncidents = mockFraudIncidents.filter((incident: any) => {
    const incidentDate = new Date(incident.timestamp);
    return incidentDate > fourteenDaysAgo && incidentDate <= sevenDaysAgo;
  }).length;
  
  const trendPercentage = previousWeekIncidents > 0 
    ? ((recentIncidents - previousWeekIncidents) / previousWeekIncidents * 100)
    : 0;
  
  return {
    totalIncidents,
    totalAmount,
    averageAmount: Math.round(totalAmount / totalIncidents),
    activeAlerts,
    activeHotspots,
    criticalHotspots,
    recentIncidents,
    trendPercentage: Math.round(trendPercentage * 100) / 100,
    fraudTypeDistribution: getFraudIncidentsByType(),
    severityDistribution: getFraudIncidentsBySeverity(),
    alertSeverityDistribution: getAlertsBySeverity()
  };
};