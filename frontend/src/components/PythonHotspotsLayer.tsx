/**
 * Hotspots layer component that integrates with Python backend ML predictions
 */

'use client';

import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { pythonApiClient, Hotspot as PythonHotspot, isPythonAPIError, shouldUseFallback } from '@/lib/pythonApiClient';
import { createSimpleHotspot, getRiskColor, SimpleHotspot } from '@/lib/hotspotUtils';
import { RiskLevel } from '@/types/fraud';

interface PythonHotspotsLayerProps {
  onHotspotClick?: (hotspot: SimpleHotspot) => void;
  refreshInterval?: number; // Auto-refresh interval in milliseconds
  showTooltips?: boolean;
}

export const PythonHotspotsLayer: React.FC<PythonHotspotsLayerProps> = ({
  onHotspotClick,
  refreshInterval = 30000, // 30 seconds default
  showTooltips = true
}) => {
  const map = useMap();
  const [hotspots, setHotspots] = useState<SimpleHotspot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);

  // Fetch hotspots from Python backend
  const fetchHotspots = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const pythonHotspots = await pythonApiClient.getHotspots();
      const simpleHotspots = pythonHotspots.map(createSimpleHotspot);
      
      setHotspots(simpleHotspots);
      setUseFallback(false);
      
      console.log(`Loaded ${simpleHotspots.length} ML-predicted hotspots from Python backend`);
      
    } catch (err) {
      console.error('Failed to fetch hotspots from Python backend:', err);
      
      if (isPythonAPIError(err) && shouldUseFallback(err)) {
        setUseFallback(true);
        setError(`Python backend unavailable: ${err.message}`);
        // Don't set hotspots to empty - keep existing ones if any
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setHotspots([]); // Clear hotspots on non-fallback errors
      }
    } finally {
      setLoading(false);
    }
  };

  // Initial load and refresh interval
  useEffect(() => {
    fetchHotspots();

    let intervalId: NodeJS.Timeout | null = null;
    
    if (refreshInterval > 0) {
      intervalId = setInterval(fetchHotspots, refreshInterval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [refreshInterval]);

  // Render hotspots on map
  useEffect(() => {
    const hotspotMarkers: L.Marker[] = [];

    hotspots.forEach(hotspot => {
      const color = getRiskColor(hotspot.riskLevel);
      
      // Create custom hotspot icon based on risk level
      const hotspotIcon = L.divIcon({
        html: `
          <div class="python-hotspot-marker" style="
            width: 28px;
            height: 28px;
            background-color: ${color};
            border: 2px solid ${color}dd;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
            color: white;
            box-shadow: 0 0 15px ${color}66;
            animation: pulse-ml-hotspot 2s infinite;
            cursor: pointer;
            position: relative;
          ">
            🤖
            <div style="
              position: absolute;
              top: -2px;
              right: -2px;
              width: 8px;
              height: 8px;
              background-color: #06b6d4;
              border-radius: 50%;
              border: 1px solid white;
            "></div>
          </div>
        `,
        className: 'python-hotspot-icon',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14]
      });

      const marker = L.marker([hotspot.lat, hotspot.lng], { icon: hotspotIcon });

      // Add click handler
      if (onHotspotClick) {
        marker.on('click', () => {
          onHotspotClick(hotspot);
        });
      }

      // Add tooltip if enabled
      if (showTooltips) {
        marker.bindTooltip(`
          <div class="text-center">
            <div class="font-semibold text-cyan-400">🤖 ${hotspot.name}</div>
            <div class="text-xs text-gray-300">ML Risk: ${(hotspot.risk * 100).toFixed(0)}%</div>
            <div class="text-xs text-gray-300">${hotspot.riskLevel} Priority</div>
            <div class="text-xs text-cyan-300">AI Predicted</div>
          </div>
        `, {
          permanent: false,
          direction: 'top',
          offset: [0, -10],
          className: 'python-hotspot-tooltip'
        });
      }

      hotspotMarkers.push(marker);
      marker.addTo(map);
    });

    // Cleanup function
    return () => {
      hotspotMarkers.forEach(marker => {
        map.removeLayer(marker);
      });
    };
  }, [map, hotspots, onHotspotClick, showTooltips]);

  // Add custom CSS for animations
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulse-ml-hotspot {
        0% {
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.4);
        }
        50% {
          box-shadow: 0 0 25px rgba(6, 182, 212, 0.8);
        }
        100% {
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.4);
        }
      }
      
      .python-hotspot-tooltip {
        background-color: rgba(15, 23, 42, 0.95) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
        border-radius: 6px !important;
        color: white !important;
      }
      
      .python-hotspot-tooltip .leaflet-tooltip-content {
        margin: 8px !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Return status information for parent components
  return null;
};

// Hook for using Python hotspots data
export const usePythonHotspots = (refreshInterval: number = 30000) => {
  const [hotspots, setHotspots] = useState<SimpleHotspot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);

  const fetchHotspots = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const pythonHotspots = await pythonApiClient.getHotspots();
      const simpleHotspots = pythonHotspots.map(createSimpleHotspot);
      
      setHotspots(simpleHotspots);
      setUseFallback(false);
      
    } catch (err) {
      console.error('Failed to fetch hotspots:', err);
      
      if (isPythonAPIError(err) && shouldUseFallback(err)) {
        setUseFallback(true);
        setError(`Python backend unavailable: ${err.message}`);
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setHotspots([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotspots();

    let intervalId: NodeJS.Timeout | null = null;
    
    if (refreshInterval > 0) {
      intervalId = setInterval(fetchHotspots, refreshInterval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [refreshInterval]);

  return {
    hotspots,
    loading,
    error,
    useFallback,
    refetch: fetchHotspots
  };
};

export default PythonHotspotsLayer;