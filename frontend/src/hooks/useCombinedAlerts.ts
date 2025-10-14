/**
 * Hook that combines traditional alerts with Python backend intelligent alerts
 */

'use client';

import { useState, useEffect, useMemo } from 'react';
import { Alert, AlertStatus, SeverityLevel } from '@/types/fraud';
import { pythonApiClient, Alert as PythonAlert, isPythonAPIError, shouldUseFallback } from '@/lib/pythonApiClient';

// Convert Python alert to traditional Alert interface
const convertPythonAlert = (pythonAlert: PythonAlert): Alert => {
  // Convert criticality score to severity
  const getSeverity = (score: number): SeverityLevel => {
    if (score >= 80) return SeverityLevel.CRITICAL;
    if (score >= 60) return SeverityLevel.HIGH;
    if (score >= 40) return SeverityLevel.MEDIUM;
    return SeverityLevel.LOW;
  };

  return {
    id: `python-alert-${pythonAlert.zone_id}-${Date.now()}`,
    title: `High-Risk Zone Alert - Zone ${pythonAlert.zone_id}`,
    description: `ML algorithm detected elevated fraud risk in ${pythonAlert.human_readable_location} with ${pythonAlert.recent_complaints} recent complaints.`,
    severity: getSeverity(pythonAlert.criticality_score),
    status: AlertStatus.ACTIVE, // Python alerts are always active initially
    type: 'FRAUD_DETECTED' as const,
    timestamp: new Date(), // Current time since Python alerts are real-time
    location: {
      latitude: pythonAlert.lat,
      longitude: pythonAlert.lng,
      city: pythonAlert.human_readable_location.split(',')[0] || 'Unknown',
      state: pythonAlert.human_readable_location.split(',')[1]?.trim() || 'Unknown',
      country: 'India'
    },
    relatedIncidentIds: [], // No specific incidents linked
    priority: Math.min(10, Math.max(1, Math.round(pythonAlert.criticality_score / 10))), // Convert to 1-10 scale
    source: 'Python ML Backend',
    metadata: {
      zone_id: pythonAlert.zone_id,
      criticality_score: pythonAlert.criticality_score,
      recent_complaints: pythonAlert.recent_complaints,
      ml_generated: true
    },
    createdAt: new Date(),
    updatedAt: new Date()
  };
};

interface UseCombinedAlertsOptions {
  includePythonAlerts?: boolean;
  pythonRefreshInterval?: number;
  maxPythonAlerts?: number;
  traditionalAlertsEndpoint?: string;
}

export const useCombinedAlerts = (options: UseCombinedAlertsOptions = {}) => {
  const {
    includePythonAlerts = true,
    pythonRefreshInterval = 30000,
    maxPythonAlerts = 10,
    traditionalAlertsEndpoint = '/api/alerts'
  } = options;

  const [traditionalAlerts, setTraditionalAlerts] = useState<Alert[]>([]);
  const [pythonAlerts, setPythonAlerts] = useState<PythonAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pythonError, setPythonError] = useState<string | null>(null);
  const [pythonFallback, setPythonFallback] = useState(false);

  // Fetch traditional alerts
  const fetchTraditionalAlerts = async () => {
    try {
      const response = await fetch(traditionalAlertsEndpoint);
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const data = result.data;
          // Convert timestamp strings back to Date objects
          const alertsWithDates = data.map((alert: any) => ({
            ...alert,
            timestamp: new Date(alert.timestamp),
            acknowledgedAt: alert.acknowledgedAt ? new Date(alert.acknowledgedAt) : undefined,
            resolvedAt: alert.resolvedAt ? new Date(alert.resolvedAt) : undefined,
            createdAt: new Date(alert.createdAt),
            updatedAt: new Date(alert.updatedAt)
          }));
          setTraditionalAlerts(alertsWithDates);
        } else {
          console.error('Traditional alerts API error:', result.message);
        }
      } else {
        console.error('Failed to fetch traditional alerts:', response.status);
      }
    } catch (error) {
      console.error('Error fetching traditional alerts:', error);
    }
  };

  // Fetch Python alerts
  const fetchPythonAlerts = async () => {
    if (!includePythonAlerts) return;

    try {
      setPythonError(null);
      const alerts = await pythonApiClient.getAlerts({
        limit: maxPythonAlerts,
        lang: 'en'
      });
      setPythonAlerts(alerts);
      setPythonFallback(false);
    } catch (err) {
      console.error('Failed to fetch Python alerts:', err);
      
      if (isPythonAPIError(err) && shouldUseFallback(err)) {
        setPythonFallback(true);
        setPythonError(`Python backend unavailable: ${err.message}`);
        // Don't clear existing alerts on fallback
      } else {
        setPythonError(err instanceof Error ? err.message : 'Unknown error');
        setPythonAlerts([]); // Clear alerts on non-fallback errors
      }
    }
  };

  // Initial load
  useEffect(() => {
    const loadAlerts = async () => {
      setLoading(true);
      setError(null);
      
      try {
        await Promise.all([
          fetchTraditionalAlerts(),
          fetchPythonAlerts()
        ]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load alerts');
      } finally {
        setLoading(false);
      }
    };

    loadAlerts();
  }, [includePythonAlerts, maxPythonAlerts, traditionalAlertsEndpoint]);

  // Set up Python alerts refresh interval
  useEffect(() => {
    if (!includePythonAlerts || pythonRefreshInterval <= 0) return;

    const intervalId = setInterval(fetchPythonAlerts, pythonRefreshInterval);
    return () => clearInterval(intervalId);
  }, [includePythonAlerts, pythonRefreshInterval, maxPythonAlerts]);

  // Combine and sort alerts
  const combinedAlerts = useMemo(() => {
    const converted = pythonAlerts.map(convertPythonAlert);
    const all = [...traditionalAlerts, ...converted];
    
    // Sort by timestamp (newest first) and then by priority (highest first)
    return all.sort((a, b) => {
      const timeCompare = b.timestamp.getTime() - a.timestamp.getTime();
      if (timeCompare !== 0) return timeCompare;
      return b.priority - a.priority;
    });
  }, [traditionalAlerts, pythonAlerts]);

  // Get alerts by type
  const alertsByType = useMemo(() => {
    const traditional = traditionalAlerts;
    const intelligent = pythonAlerts.map(convertPythonAlert);
    
    return {
      traditional,
      intelligent,
      combined: combinedAlerts
    };
  }, [traditionalAlerts, pythonAlerts, combinedAlerts]);

  // Statistics
  const stats = useMemo(() => {
    const activeAlerts = combinedAlerts.filter(alert => alert.status === AlertStatus.ACTIVE);
    const criticalAlerts = combinedAlerts.filter(alert => alert.severity === SeverityLevel.CRITICAL);
    const pythonActiveCount = pythonAlerts.length; // Python alerts are always active
    
    return {
      total: combinedAlerts.length,
      active: activeAlerts.length,
      critical: criticalAlerts.length,
      traditional: traditionalAlerts.length,
      intelligent: pythonAlerts.length,
      pythonActive: pythonActiveCount
    };
  }, [combinedAlerts, traditionalAlerts, pythonAlerts]);

  return {
    // Data
    alerts: combinedAlerts,
    alertsByType,
    stats,
    
    // Loading states
    loading,
    error,
    pythonError,
    pythonFallback,
    
    // Refresh functions
    refetch: () => {
      fetchTraditionalAlerts();
      fetchPythonAlerts();
    },
    refetchTraditional: fetchTraditionalAlerts,
    refetchPython: fetchPythonAlerts
  };
};