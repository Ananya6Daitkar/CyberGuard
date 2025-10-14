'use client';

import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { PoliceStation } from '@/types/poi';
import { mockPoliceStations } from '../../../data/mockPoliceStations';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { usePoliceStationsData } from '@/hooks/usePOIData';

interface PoliceStationsLayerProps {
  onPoliceStationClick?: (station: PoliceStation) => void;
  showTooltips?: boolean;
  enableClustering?: boolean;
  policeStations?: PoliceStation[];
  // API query parameters
  city?: string;
  state?: string;
  stationType?: 'main' | 'sub' | 'outpost';
  jurisdiction?: string;
  search?: string;
  emergencyOnly?: boolean;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  // Location-based search
  userLocation?: { lat: number; lng: number; radius?: number };
  // Data fetching options
  useAPI?: boolean;
  refreshInterval?: number;
}

export const PoliceStationsLayer: React.FC<PoliceStationsLayerProps> = ({
  onPoliceStationClick,
  showTooltips = true,
  enableClustering = true,
  policeStations,
  city,
  state,
  stationType,
  jurisdiction,
  search,
  emergencyOnly,
  bounds,
  userLocation,
  useAPI = true,
  refreshInterval
}) => {
  const map = useMap();
  const [markerClusterGroup, setMarkerClusterGroup] = useState<any>(null);
  const { isMobile, isTouchDevice } = useMobileDetection();

  // Use API data if enabled, otherwise fall back to provided stations or mock data
  const {
    data: apiPoliceStations,
    loading,
    error,
    lastUpdated,
    cached,
    refetch
  } = usePoliceStationsData(
    useAPI ? {
      city,
      state,
      stationType,
      jurisdiction,
      search,
      emergencyOnly,
      bounds,
      lat: userLocation?.lat,
      lng: userLocation?.lng,
      radius: userLocation?.radius,
      limit: 100 // Get more data for map display
    } : {},
    {
      immediate: useAPI,
      refreshInterval,
      retryOptions: {
        maxAttempts: 3,
        delay: 1000,
        backoff: true
      }
    }
  );

  // Determine which police stations data to use
  const policeStationsData = useAPI ? apiPoliceStations : (policeStations || mockPoliceStations);
  
  // Loading state for API data
  const [showLoadingIndicator, setShowLoadingIndicator] = useState(false);

  // Initialize marker clustering
  useEffect(() => {
    const initializeClustering = async () => {
      if (!enableClustering) return;

      try {
        // Dynamically import leaflet.markercluster
        await import('leaflet.markercluster');
        
        // Create marker cluster group with police-specific styling
        const clusterGroup = (L as any).markerClusterGroup({
          chunkedLoading: true,
          maxClusterRadius: 60,
          iconCreateFunction: (cluster: any) => {
            const count = cluster.getChildCount();
            let className = 'police-cluster police-cluster-';
            
            if (count < 5) {
              className += 'small';
            } else if (count < 15) {
              className += 'medium';
            } else {
              className += 'large';
            }

            return L.divIcon({
              html: `
                <div class="police-cluster-inner">
                  <span>🚔</span>
                  <span class="police-count">${count}</span>
                </div>
              `,
              className: className,
              iconSize: [40, 40]
            });
          }
        });

        setMarkerClusterGroup(clusterGroup);
        map.addLayer(clusterGroup);
      } catch (error) {
        console.warn('Failed to load marker clustering for police stations:', error);
      }
    };

    initializeClustering();

    return () => {
      if (markerClusterGroup && map) {
        try {
          map.removeLayer(markerClusterGroup);
        } catch (error) {
          console.warn('Failed to remove police cluster group:', error);
        }
      }
    };
  }, [map, enableClustering]);

  // Show loading indicator for API requests
  useEffect(() => {
    if (useAPI && loading && policeStationsData.length === 0) {
      setShowLoadingIndicator(true);
      const timer = setTimeout(() => setShowLoadingIndicator(false), 10000); // Hide after 10s
      return () => clearTimeout(timer);
    } else {
      setShowLoadingIndicator(false);
    }
  }, [useAPI, loading, policeStationsData.length]);

  // Add error handling notification
  useEffect(() => {
    if (error && useAPI) {
      console.warn('Police Stations Layer: API error, using fallback data:', error.message);
      // You could show a toast notification here
    }
  }, [error, useAPI]);

  // Render police station markers
  useEffect(() => {
    const policeMarkers: L.Marker[] = [];

    // Show loading indicator on map if needed
    if (showLoadingIndicator) {
      const loadingMarker = L.marker([20.5937, 78.9629], { // Center of India
        icon: L.divIcon({
          html: `
            <div style="
              background: rgba(15, 23, 42, 0.9);
              border: 2px solid #ef4444;
              border-radius: 8px;
              padding: 8px 12px;
              color: #ef4444;
              font-size: 12px;
              white-space: nowrap;
              animation: pulse 2s infinite;
            ">
              🚔 Loading police stations...
            </div>
          `,
          className: 'loading-indicator',
          iconSize: [140, 30],
          iconAnchor: [70, 15]
        })
      });
      
      loadingMarker.addTo(map);
      policeMarkers.push(loadingMarker);
    }

    policeStationsData.forEach(station => {
      // Create custom police station icon based on station type
      const getPoliceColor = (stationType: string) => {
        switch (stationType) {
          case 'main': return '#ef4444'; // red-500 - main stations
          case 'sub': return '#f59e0b'; // amber-500 - sub stations
          case 'outpost': return '#22c55e'; // green-500 - outposts
          default: return '#6b7280'; // gray-500
        }
      };

      const color = getPoliceColor(station.stationType);
      
      // Adjust marker size for mobile devices
      const markerSize = isMobile ? 36 : 32;
      const fontSize = isMobile ? 18 : 16;
      const badgeSize = isMobile ? 14 : 12;
      
      const policeIcon = L.divIcon({
        html: `
          <div class="police-marker ${isTouchDevice ? 'touch-optimized' : ''}" style="
            width: ${markerSize}px;
            height: ${markerSize}px;
            background-color: ${color};
            border: 3px solid ${color}dd;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${fontSize}px;
            color: white;
            box-shadow: 0 0 15px ${color}66;
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;
            ${isTouchDevice ? 'touch-action: manipulation;' : ''}
          ">
            🚔
            ${station.contactInfo.emergencyNumber === '100' ? `
              <div style="
                position: absolute;
                top: -4px;
                right: -4px;
                width: ${badgeSize}px;
                height: ${badgeSize}px;
                background-color: #dc2626;
                border-radius: 50%;
                border: 2px solid white;
                font-size: ${isMobile ? '10px' : '8px'};
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
              ">!</div>
            ` : ''}
          </div>
        `,
        className: 'police-marker-icon',
        iconSize: [markerSize, markerSize],
        iconAnchor: [markerSize / 2, markerSize / 2],
        popupAnchor: [0, -markerSize / 2]
      });

      const marker = L.marker(
        [station.location.latitude, station.location.longitude],
        { icon: policeIcon }
      );

      // Add click handler
      if (onPoliceStationClick) {
        marker.on('click', () => {
          onPoliceStationClick(station);
        });
      }

      // Mobile-optimized popup content
      const popupWidth = isMobile ? Math.min(window.innerWidth - 40, 320) : 350;
      const popupContent = `
        <div class="police-popup p-4 ${isMobile ? 'mobile-optimized' : ''}" style="min-width: ${isMobile ? '280px' : '300px'}; max-width: ${popupWidth}px;">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-red-400 ${isMobile ? 'text-base' : 'text-lg'}">🚔 ${station.name}</h3>
            <span class="px-2 py-1 text-xs rounded-full ${
              station.stationType === 'main' ? 'bg-red-500/20 text-red-400' :
              station.stationType === 'sub' ? 'bg-amber-500/20 text-amber-400' :
              'bg-green-500/20 text-green-400'
            }">
              ${station.stationType.toUpperCase()}
            </span>
          </div>
          
          <div class="space-y-3 ${isMobile ? 'text-sm' : 'text-sm'} text-gray-300">
            <!-- Emergency Contact - Highlighted -->
            <div class="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              <div class="flex items-center space-x-2 mb-2">
                <span class="text-red-400 font-bold ${isMobile ? 'text-sm' : ''}">🚨 EMERGENCY</span>
              </div>
              <div class="flex items-center space-x-2">
                <a href="tel:${station.contactInfo.emergencyNumber}" 
                   class="text-red-300 hover:text-red-200 underline font-bold ${isMobile ? 'text-xl' : 'text-lg'}"
                   style="${isTouchDevice ? 'touch-action: manipulation; min-height: 44px; display: flex; align-items: center;' : ''}">
                  ${station.contactInfo.emergencyNumber}
                </a>
              </div>
            </div>
            
            <!-- Regular Contact Info -->
            <div class="space-y-2">
              <div class="flex items-start space-x-2">
                <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">📍</span>
                <span class="${isMobile ? 'text-sm' : ''}">${station.contactInfo.address}</span>
              </div>
              
              <div class="flex items-center space-x-2">
                <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">📞</span>
                <a href="tel:${station.contactInfo.phone}" 
                   class="text-cyan-300 hover:text-cyan-200 underline ${isMobile ? 'text-base font-medium' : ''}"
                   style="${isTouchDevice ? 'touch-action: manipulation; min-height: 44px; display: flex; align-items: center;' : ''}">
                  ${station.contactInfo.phone}
                </a>
              </div>
              
              <div class="flex items-start space-x-2">
                <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">🏛️</span>
                <span class="${isMobile ? 'text-sm' : ''}">${station.contactInfo.jurisdiction}</span>
              </div>
              
              ${station.contactInfo.officerInCharge ? `
                <div class="flex items-start space-x-2">
                  <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">👮</span>
                  <span class="${isMobile ? 'text-sm' : ''}">${station.contactInfo.officerInCharge}</span>
                </div>
              ` : ''}
            </div>
          </div>
          
          <div class="mt-4 pt-3 border-t border-gray-600">
            <div class="${isMobile ? 'space-y-2' : 'flex space-x-2'}">
              <button onclick="window.location.href='tel:${station.contactInfo.emergencyNumber}'" 
                      class="${isMobile ? 'w-full' : 'flex-1'} px-3 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg ${isMobile ? 'text-base' : 'text-sm'} font-medium transition-colors"
                      style="touch-action: manipulation; min-height: 44px;">
                🚨 Emergency Call
              </button>
              <button onclick="window.location.href='tel:${station.contactInfo.phone}'" 
                      class="${isMobile ? 'w-full' : 'flex-1'} px-3 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg ${isMobile ? 'text-base' : 'text-sm'} font-medium transition-colors"
                      style="touch-action: manipulation; min-height: 44px;">
                📞 Regular Call
              </button>
            </div>
          </div>
          
          ${useAPI && (cached || lastUpdated) ? `
            <div class="mt-2 pt-2 border-t border-gray-700">
              <div class="flex items-center justify-between text-xs text-gray-500">
                <span>${cached ? '📱 Cached' : '🌐 Live'}</span>
                ${lastUpdated ? `<span>Updated: ${new Date(lastUpdated).toLocaleTimeString()}</span>` : ''}
              </div>
            </div>
          ` : ''}
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: popupWidth,
        className: `police-popup-container ${isMobile ? 'mobile-popup' : ''}`,
        closeButton: true,
        autoPan: true,
        autoPanPadding: isMobile ? [20, 20] : [5, 5],
        keepInView: true
      });

      // Add tooltip if enabled
      if (showTooltips) {
        marker.bindTooltip(`
          <div class="text-center">
            <div class="font-semibold text-red-400">🚔 ${station.name}</div>
            <div class="text-xs text-gray-300">${station.stationType.toUpperCase()} Station</div>
            <div class="text-xs text-red-300">Emergency: ${station.contactInfo.emergencyNumber}</div>
            <div class="text-xs text-gray-300">${station.location.city}</div>
          </div>
        `, {
          permanent: false,
          direction: 'top',
          offset: [0, -10],
          className: 'police-tooltip'
        });
      }

      policeMarkers.push(marker);

      // Add to cluster group or directly to map
      if (markerClusterGroup && enableClustering) {
        markerClusterGroup.addLayer(marker);
      } else {
        marker.addTo(map);
      }
    });

    // Cleanup function
    return () => {
      if (markerClusterGroup && enableClustering) {
        markerClusterGroup.clearLayers();
      } else {
        policeMarkers.forEach(marker => {
          if (map.hasLayer(marker)) {
            map.removeLayer(marker);
          }
        });
      }
    };
  }, [map, policeStationsData, onPoliceStationClick, showTooltips, markerClusterGroup, enableClustering, showLoadingIndicator, useAPI, cached, lastUpdated]);

  // Add custom CSS for police markers and clustering
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .police-marker:hover {
        transform: scale(1.1) !important;
        box-shadow: 0 0 25px rgba(239, 68, 68, 0.8) !important;
      }
      
      .police-marker.touch-optimized {
        min-width: 44px !important;
        min-height: 44px !important;
      }
      
      .police-marker.touch-optimized:active {
        transform: scale(0.95) !important;
        transition: transform 0.1s ease !important;
      }
      
      .police-cluster {
        background-color: rgba(239, 68, 68, 0.8);
        border: 3px solid rgba(239, 68, 68, 1);
        border-radius: 50%;
        color: white;
        font-weight: bold;
        text-align: center;
        box-shadow: 0 0 15px rgba(239, 68, 68, 0.6);
      }
      
      .police-cluster-small {
        width: 30px;
        height: 30px;
        font-size: 12px;
      }
      
      .police-cluster-medium {
        width: 40px;
        height: 40px;
        font-size: 14px;
      }
      
      .police-cluster-large {
        width: 50px;
        height: 50px;
        font-size: 16px;
      }
      
      .police-cluster-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        line-height: 1;
      }
      
      .police-count {
        font-size: 10px;
        margin-top: -2px;
      }
      
      .police-tooltip {
        background-color: rgba(15, 23, 42, 0.95) !important;
        border: 1px solid rgba(239, 68, 68, 0.3) !important;
        border-radius: 6px !important;
        color: white !important;
      }
      
      .police-tooltip .leaflet-tooltip-content {
        margin: 8px !important;
      }
      
      .police-popup-container {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(239, 68, 68, 0.3) !important;
        border-radius: 8px !important;
        color: white !important;
      }
      
      .police-popup-container .leaflet-popup-content {
        margin: 0 !important;
        width: auto !important;
      }
      
      .police-popup-container .leaflet-popup-content-wrapper {
        background-color: transparent !important;
        border-radius: 8px !important;
      }
      
      .police-popup-container .leaflet-popup-tip {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(239, 68, 68, 0.3) !important;
      }
      
      /* Emergency button hover effects */
      .police-popup button:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
      }
      
      .police-popup-container.mobile-popup {
        max-width: calc(100vw - 40px) !important;
      }
      
      .police-popup-container.mobile-popup .leaflet-popup-content {
        font-size: 14px !important;
        line-height: 1.4 !important;
      }
      
      .police-popup.mobile-optimized {
        touch-action: manipulation;
      }
      
      .police-popup.mobile-optimized a,
      .police-popup.mobile-optimized button {
        min-height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        touch-action: manipulation;
      }
      
      .police-popup.mobile-optimized button:active {
        transform: scale(0.98);
        transition: transform 0.1s ease;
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

export default PoliceStationsLayer;