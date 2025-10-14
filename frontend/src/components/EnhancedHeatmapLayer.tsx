import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { FraudIncident, SeverityLevel } from '@/types/fraud';
import { HeatmapConfig, HeatmapPoint, DEFAULT_HEATMAP_CONFIG, CYBERSECURITY_HEATMAP_CONFIG } from '@/types/heatmap';
import { clusterIncidents, aggregateByLocation, calculateHeatmapStats } from '@/lib/heatmapUtils';

interface EnhancedHeatmapLayerProps {
  incidents: FraudIncident[];
  config?: Partial<HeatmapConfig>;
  theme?: 'default' | 'cybersecurity';
  enabled?: boolean;
  onError?: (error: Error) => void;
  maxDataPoints?: number; // Limit for performance optimization
  updateThrottleMs?: number; // Throttle updates for real-time data
  enableClustering?: boolean; // Enable incident clustering for performance
  clusterRadius?: number; // Clustering radius in degrees
}

export const EnhancedHeatmapLayer: React.FC<EnhancedHeatmapLayerProps> = ({
  incidents,
  config: customConfig,
  theme = 'cybersecurity',
  enabled = true,
  onError,
  maxDataPoints = 10000, // Default limit for performance
  updateThrottleMs = 500, // Default throttle for updates
  enableClustering = true, // Enable clustering by default
  clusterRadius = 0.01 // Default cluster radius (~1km)
}) => {
  const map = useMap();
  const heatmapLayerRef = useRef<any>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [dataPointsCount, setDataPointsCount] = useState(0);

  // Merge default config with custom config
  const config: HeatmapConfig = {
    ...(theme === 'cybersecurity' ? CYBERSECURITY_HEATMAP_CONFIG : DEFAULT_HEATMAP_CONFIG),
    ...customConfig
  };

  // Calculate intensity based on configuration with memoization
  const calculateIntensity = useCallback((incident: FraudIncident): number => {
    switch (config.intensityCalculation) {
      case 'count':
        return 1.0;
      
      case 'amount':
        // Dynamic normalization based on dataset
        const maxAmount = Math.max(...incidents.map(i => i.amount), 1000000);
        return Math.min(incident.amount / maxAmount, 1.0);
      
      case 'severity':
      default:
        switch (incident.severity) {
          case SeverityLevel.CRITICAL:
            return 1.0;
          case SeverityLevel.HIGH:
            return 0.8;
          case SeverityLevel.MEDIUM:
            return 0.6;
          case SeverityLevel.LOW:
            return 0.4;
          default:
            return 0.4;
        }
    }
  }, [config.intensityCalculation, incidents]);

  // Optimized data preparation with clustering and performance considerations
  const prepareHeatmapData = useMemo((): number[][] => {
    // Filter valid incidents
    const validIncidents = incidents.filter(incident => 
      incident.location && 
      typeof incident.location.latitude === 'number' && 
      typeof incident.location.longitude === 'number' &&
      !isNaN(incident.location.latitude) &&
      !isNaN(incident.location.longitude) &&
      incident.location.latitude >= -90 && incident.location.latitude <= 90 &&
      incident.location.longitude >= -180 && incident.location.longitude <= 180
    );

    if (validIncidents.length === 0) {
      setDataPointsCount(0);
      return [];
    }

    // Use clustering for better performance if enabled
    if (enableClustering && validIncidents.length > 1000) {
      const clusters = clusterIncidents(validIncidents, clusterRadius);
      const limitedClusters = clusters.length > maxDataPoints 
        ? clusters
            .sort((a, b) => b.intensity - a.intensity) // Sort by intensity
            .slice(0, maxDataPoints)
        : clusters;

      setDataPointsCount(limitedClusters.length);
      return limitedClusters.map(cluster => [
        cluster.latitude,
        cluster.longitude,
        cluster.intensity
      ]);
    }

    // Apply performance limit without clustering
    const limitedIncidents = validIncidents.length > maxDataPoints 
      ? validIncidents
          .sort((a, b) => {
            // Prioritize by severity and recency for sampling
            const severityWeight = {
              [SeverityLevel.CRITICAL]: 4,
              [SeverityLevel.HIGH]: 3,
              [SeverityLevel.MEDIUM]: 2,
              [SeverityLevel.LOW]: 1
            };
            const aWeight = severityWeight[a.severity] + (new Date(a.timestamp).getTime() / 1000000000);
            const bWeight = severityWeight[b.severity] + (new Date(b.timestamp).getTime() / 1000000000);
            return bWeight - aWeight;
          })
          .slice(0, maxDataPoints)
      : validIncidents;

    setDataPointsCount(limitedIncidents.length);

    return limitedIncidents.map(incident => [
      incident.location.latitude,
      incident.location.longitude,
      calculateIntensity(incident)
    ]);
  }, [incidents, maxDataPoints, calculateIntensity, enableClustering, clusterRadius]);

  // Dynamic radius adjustment based on zoom level
  const getRadiusForZoom = (zoomLevel: number): number => {
    const baseRadius = config.radius;
    if (zoomLevel <= 6) return baseRadius * 0.5;
    if (zoomLevel <= 10) return baseRadius * 0.8;
    if (zoomLevel <= 14) return baseRadius;
    return baseRadius * 1.2;
  };

  // Throttled heatmap update function
  const updateHeatmap = useCallback(async () => {
    if (typeof window === 'undefined') return;

    try {
      // Dynamically import leaflet.heat
      await import('leaflet.heat');
      
      // Verify L.heatLayer is available
      if (!(L as any).heatLayer) {
        throw new Error('leaflet.heat plugin not loaded correctly');
      }

      // Remove existing layer
      if (heatmapLayerRef.current && map) {
        map.removeLayer(heatmapLayerRef.current);
      }

      // Prepare heatmap data
      const heatmapData = prepareHeatmapData;
      
      if (heatmapData.length === 0) {
        console.warn('No valid heatmap data points found');
        setIsLoaded(false);
        return;
      }

      // Get current zoom level for dynamic radius
      const currentZoom = map.getZoom();
      const dynamicRadius = getRadiusForZoom(currentZoom);

      // Create heatmap layer with enhanced configuration
      heatmapLayerRef.current = (L as any).heatLayer(heatmapData, {
        radius: dynamicRadius,
        blur: config.blur,
        maxZoom: config.maxZoom,
        minOpacity: config.minOpacity || 0.1,
        maxOpacity: config.maxOpacity || 0.8,
        gradient: config.gradient
      });

      // Add to map
      heatmapLayerRef.current.addTo(map);
      setIsLoaded(true);
      setError(null);

    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load heatmap');
      console.error('Heatmap loading error:', error);
      setError(error);
      setIsLoaded(false);
      
      if (onError) {
        onError(error);
      }
    }
  }, [map, prepareHeatmapData, config, getRadiusForZoom, onError]);

  // Load and initialize heatmap with throttling for real-time updates
  useEffect(() => {
    if (!enabled || !incidents.length) {
      // Remove existing heatmap if disabled or no data
      if (heatmapLayerRef.current && map) {
        try {
          map.removeLayer(heatmapLayerRef.current);
          heatmapLayerRef.current = null;
        } catch (err) {
          console.warn('Failed to remove heatmap layer:', err);
        }
      }
      return;
    }

    // Clear existing timeout
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }

    // Throttle updates for performance
    updateTimeoutRef.current = setTimeout(() => {
      updateHeatmap();
    }, updateThrottleMs);

    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, [enabled, incidents, updateHeatmap, updateThrottleMs]);

  // Handle zoom changes for dynamic radius adjustment
  useEffect(() => {
    if (!map || !heatmapLayerRef.current || !enabled) return;

    const handleZoomEnd = () => {
      try {
        const currentZoom = map.getZoom();
        const newRadius = getRadiusForZoom(currentZoom);
        
        // Update heatmap radius
        if (heatmapLayerRef.current && heatmapLayerRef.current.setOptions) {
          heatmapLayerRef.current.setOptions({ radius: newRadius });
        }
      } catch (err) {
        console.warn('Failed to update heatmap radius on zoom:', err);
      }
    };

    map.on('zoomend', handleZoomEnd);

    return () => {
      map.off('zoomend', handleZoomEnd);
    };
  }, [map, enabled, config.radius]);

  // Performance monitoring
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && dataPointsCount > 0) {
      console.log(`Heatmap rendered with ${dataPointsCount} data points`);
      if (dataPointsCount >= maxDataPoints) {
        console.warn(`Heatmap data limited to ${maxDataPoints} points for performance. Consider filtering data.`);
      }
    }
  }, [dataPointsCount, maxDataPoints]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
      if (heatmapLayerRef.current && map) {
        try {
          map.removeLayer(heatmapLayerRef.current);
        } catch (err) {
          console.warn('Failed to remove heatmap layer on cleanup:', err);
        }
      }
    };
  }, [map]);

  // This component doesn't render anything visible
  return null;
};

export default EnhancedHeatmapLayer;