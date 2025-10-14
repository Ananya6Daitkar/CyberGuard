'use client';

import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { FraudIncident, SeverityLevel, FraudType } from '@/types/fraud';

interface ScatteredHotspotsLayerProps {
  incidents: FraudIncident[];
  onIncidentClick?: (incident: FraudIncident) => void;
  showTooltips?: boolean;
  enableClustering?: boolean;
  pointSize?: 'small' | 'medium' | 'large';
  showSeverityColors?: boolean;
  animatePoints?: boolean;
}

export const ScatteredHotspotsLayer: React.FC<ScatteredHotspotsLayerProps> = ({
  incidents,
  onIncidentClick,
  showTooltips = true,
  enableClustering = false,
  pointSize = 'medium',
  showSeverityColors = true,
  animatePoints = true
}) => {
  const map = useMap();
  const [markers, setMarkers] = useState<L.Marker[]>([]);
  const [markerClusterGroup, setMarkerClusterGroup] = useState<any>(null);

  // Initialize clustering if enabled
  useEffect(() => {
    const initializeClustering = async () => {
      if (!enableClustering) return;

      try {
        await import('leaflet.markercluster');
        
        const clusterGroup = (L as any).markerClusterGroup({
          chunkedLoading: true,
          maxClusterRadius: 40,
          iconCreateFunction: (cluster: any) => {
            const count = cluster.getChildCount();
            let className = 'hotspot-cluster hotspot-cluster-';
            
            if (count < 10) {
              className += 'small';
            } else if (count < 50) {
              className += 'medium';
            } else {
              className += 'large';
            }

            return L.divIcon({
              html: `
                <div class="hotspot-cluster-inner">
                  <span class="hotspot-icon">🔥</span>
                  <span class="hotspot-count">${count}</span>
                </div>
              `,
              className: className,
              iconSize: [50, 50]
            });
          }
        });

        setMarkerClusterGroup(clusterGroup);
        map.addLayer(clusterGroup);
      } catch (error) {
        console.warn('Failed to load marker clustering for scattered hotspots:', error);
      }
    };

    initializeClustering();

    return () => {
      if (markerClusterGroup && map) {
        try {
          map.removeLayer(markerClusterGroup);
        } catch (error) {
          console.warn('Failed to remove hotspot cluster group:', error);
        }
      }
    };
  }, [map, enableClustering]);

  // Create scattered hotspot markers
  useEffect(() => {
    console.log('ScatteredHotspotsLayer: Rendering with', incidents.length, 'incidents');
    
    // Clear existing markers
    markers.forEach(marker => {
      if (markerClusterGroup && enableClustering) {
        markerClusterGroup.removeLayer(marker);
      } else if (map.hasLayer(marker)) {
        map.removeLayer(marker);
      }
    });

    const newMarkers: L.Marker[] = [];

    incidents.forEach((incident, index) => {
      // Get colors based on severity
      const getSeverityColor = (severity: SeverityLevel) => {
        switch (severity) {
          case SeverityLevel.CRITICAL: return '#ef4444'; // red-500
          case SeverityLevel.HIGH: return '#f59e0b'; // amber-500
          case SeverityLevel.MEDIUM: return '#eab308'; // yellow-500
          case SeverityLevel.LOW: return '#22c55e'; // green-500
          default: return '#6b7280'; // gray-500
        }
      };

      // Get fraud type emoji
      const getFraudTypeEmoji = (type: FraudType) => {
        switch (type) {
          case FraudType.ATM: return '🏧';
          case FraudType.UPI: return '📱';
          case FraudType.CARD: return '💳';
          case FraudType.NET_BANKING: return '🌐';
          default: return '⚠️';
        }
      };

      const color = showSeverityColors ? getSeverityColor(incident.severity) : '#ef4444';
      const emoji = getFraudTypeEmoji(incident.type);
      
      // Get point size
      const getPointSize = () => {
        switch (pointSize) {
          case 'small': return { size: 20, fontSize: 12 };
          case 'medium': return { size: 28, fontSize: 16 };
          case 'large': return { size: 36, fontSize: 20 };
          default: return { size: 28, fontSize: 16 };
        }
      };

      const { size, fontSize } = getPointSize();

      // Create custom hotspot marker
      const hotspotIcon = L.divIcon({
        html: `
          <div class="scattered-hotspot-marker ${animatePoints ? 'animate-pulse-glow' : ''}" style="
            width: ${size}px;
            height: ${size}px;
            background: radial-gradient(circle, ${color}dd 0%, ${color}88 50%, ${color}44 100%);
            border: 2px solid ${color};
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${fontSize}px;
            color: white;
            text-shadow: 0 0 4px rgba(0,0,0,0.8);
            box-shadow: 
              0 0 20px ${color}66,
              inset 0 0 10px rgba(255,255,255,0.2);
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;
            z-index: ${incident.severity === SeverityLevel.CRITICAL ? 1000 : 
                     incident.severity === SeverityLevel.HIGH ? 900 : 
                     incident.severity === SeverityLevel.MEDIUM ? 800 : 700};
          " data-severity="${incident.severity}">
            ${emoji}
            <div class="ripple-effect" style="
              position: absolute;
              top: -2px;
              left: -2px;
              right: -2px;
              bottom: -2px;
              border: 2px solid ${color}44;
              border-radius: 50%;
              animation: ${animatePoints ? 'ripple 2s infinite' : 'none'};
            "></div>
          </div>
        `,
        className: 'scattered-hotspot-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2]
      });

      const marker = L.marker(
        [incident.location.latitude, incident.location.longitude],
        { icon: hotspotIcon }
      );

      // Add click handler
      if (onIncidentClick) {
        marker.on('click', () => {
          onIncidentClick(incident);
        });
      }

      // Create detailed popup
      const popupContent = `
        <div class="scattered-hotspot-popup p-4 min-w-[280px] max-w-[320px]">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-cyan-400 text-lg flex items-center space-x-2">
              <span>${emoji}</span>
              <span>${incident.type} Fraud</span>
            </h3>
            <span class="px-2 py-1 text-xs rounded-full ${
              incident.severity === SeverityLevel.CRITICAL ? 'bg-red-500/20 text-red-400' :
              incident.severity === SeverityLevel.HIGH ? 'bg-amber-500/20 text-amber-400' :
              incident.severity === SeverityLevel.MEDIUM ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-green-500/20 text-green-400'
            }">
              ${incident.severity}
            </span>
          </div>
          
          <div class="space-y-3 text-sm text-gray-300">
            <div class="bg-slate-900/50 rounded-lg p-3">
              <div class="flex items-center justify-between mb-2">
                <span class="text-gray-400">Amount Lost:</span>
                <span class="text-red-400 font-bold text-lg">₹${incident.amount.toLocaleString()}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-400">Status:</span>
                <span class="${
                  incident.status === 'RESOLVED' ? 'text-green-400' :
                  incident.status === 'INVESTIGATING' ? 'text-amber-400' :
                  'text-red-400'
                }">${incident.status.toUpperCase()}</span>
              </div>
            </div>
            
            <div class="space-y-2">
              <div class="flex items-start space-x-2">
                <span class="text-cyan-400 font-medium">📍</span>
                <span>${incident.location.city}, ${incident.location.state}</span>
              </div>
              
              <div class="flex items-start space-x-2">
                <span class="text-cyan-400 font-medium">🏦</span>
                <span>${incident.bankName || 'Unknown Bank'}</span>
              </div>
              
              <div class="flex items-start space-x-2">
                <span class="text-cyan-400 font-medium">📅</span>
                <span>${incident.timestamp.toLocaleDateString()} ${incident.timestamp.toLocaleTimeString()}</span>
              </div>
            </div>
            
            <div class="bg-slate-900/50 rounded-lg p-3">
              <h4 class="text-xs font-medium text-gray-400 mb-2">Description:</h4>
              <p class="text-gray-300 text-xs leading-relaxed">${incident.description}</p>
            </div>
          </div>
          
          <div class="mt-4 pt-3 border-t border-gray-600">
            <div class="flex space-x-2">
              <button class="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors">
                🚨 Report Similar
              </button>
              <button class="flex-1 px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition-colors">
                📋 View Details
              </button>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: 320,
        className: 'scattered-hotspot-popup-container',
        closeButton: true,
        autoPan: true,
        keepInView: true
      });

      // Add tooltip if enabled
      if (showTooltips) {
        marker.bindTooltip(`
          <div class="text-center">
            <div class="font-semibold text-cyan-400">${emoji} ${incident.type}</div>
            <div class="text-xs ${
              incident.severity === SeverityLevel.CRITICAL ? 'text-red-300' :
              incident.severity === SeverityLevel.HIGH ? 'text-amber-300' :
              incident.severity === SeverityLevel.MEDIUM ? 'text-yellow-300' :
              'text-green-300'
            }">${incident.severity} • ₹${incident.amount.toLocaleString()}</div>
            <div class="text-xs text-gray-300">${incident.location.city}</div>
          </div>
        `, {
          permanent: false,
          direction: 'top',
          offset: [0, -10],
          className: 'scattered-hotspot-tooltip'
        });
      }

      newMarkers.push(marker);

      // Add to cluster group or directly to map
      if (markerClusterGroup && enableClustering) {
        markerClusterGroup.addLayer(marker);
      } else {
        marker.addTo(map);
      }
    });

    setMarkers(newMarkers);

    // Cleanup function
    return () => {
      newMarkers.forEach(marker => {
        if (markerClusterGroup && enableClustering) {
          markerClusterGroup.removeLayer(marker);
        } else if (map.hasLayer(marker)) {
          map.removeLayer(marker);
        }
      });
    };
  }, [map, incidents, onIncidentClick, showTooltips, markerClusterGroup, enableClustering, pointSize, showSeverityColors, animatePoints]);

  // Add custom CSS for animations and styling
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .scattered-hotspot-marker:hover {
        transform: scale(1.2) !important;
        z-index: 10000 !important;
      }
      
      .animate-pulse-glow {
        animation: pulse-glow 3s ease-in-out infinite;
      }
      
      @keyframes pulse-glow {
        0%, 100% { 
          box-shadow: 
            0 0 20px currentColor,
            inset 0 0 10px rgba(255,255,255,0.2);
        }
        50% { 
          box-shadow: 
            0 0 40px currentColor,
            0 0 60px currentColor,
            inset 0 0 15px rgba(255,255,255,0.3);
        }
      }
      
      @keyframes ripple {
        0% {
          transform: scale(1);
          opacity: 1;
        }
        100% {
          transform: scale(2);
          opacity: 0;
        }
      }
      
      .hotspot-cluster {
        background: radial-gradient(circle, #ef4444dd 0%, #ef444488 50%, #ef444444 100%);
        border: 3px solid #ef4444;
        border-radius: 50%;
        color: white;
        font-weight: bold;
        text-align: center;
        box-shadow: 0 0 25px #ef444466;
        animation: pulse-glow 2s ease-in-out infinite;
      }
      
      .hotspot-cluster-small {
        width: 40px;
        height: 40px;
        font-size: 12px;
      }
      
      .hotspot-cluster-medium {
        width: 50px;
        height: 50px;
        font-size: 14px;
      }
      
      .hotspot-cluster-large {
        width: 60px;
        height: 60px;
        font-size: 16px;
      }
      
      .hotspot-cluster-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        line-height: 1;
      }
      
      .hotspot-icon {
        font-size: 16px;
        margin-bottom: -2px;
      }
      
      .hotspot-count {
        font-size: 10px;
        font-weight: bold;
      }
      
      .scattered-hotspot-tooltip {
        background-color: rgba(15, 23, 42, 0.95) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
        border-radius: 6px !important;
        color: white !important;
      }
      
      .scattered-hotspot-popup-container {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
        border-radius: 8px !important;
        color: white !important;
      }
      
      .scattered-hotspot-popup-container .leaflet-popup-content {
        margin: 0 !important;
        width: auto !important;
      }
      
      .scattered-hotspot-popup-container .leaflet-popup-content-wrapper {
        background-color: transparent !important;
        border-radius: 8px !important;
      }
      
      .scattered-hotspot-popup-container .leaflet-popup-tip {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  return null;
};

export default ScatteredHotspotsLayer;