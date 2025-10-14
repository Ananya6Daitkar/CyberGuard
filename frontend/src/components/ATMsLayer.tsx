'use client';

import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { ATMLocation } from '@/types/poi';
import { mockATMs } from '../../../data/mockATMs';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { useATMsData } from '@/hooks/usePOIData';

interface ATMsLayerProps {
  onATMClick?: (atm: ATMLocation) => void;
  showTooltips?: boolean;
  enableClustering?: boolean;
  atms?: ATMLocation[];
  filterByStatus?: 'active' | 'inactive' | 'maintenance' | 'all';
  filterByBank?: string | 'all';
  // API query parameters
  city?: string;
  state?: string;
  bankName?: string;
  atmType?: 'onsite' | 'offsite' | 'white_label';
  operationalStatus?: 'active' | 'inactive' | 'maintenance';
  accessibleOnly?: boolean;
  service?: string;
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

export const ATMsLayer: React.FC<ATMsLayerProps> = ({
  onATMClick,
  showTooltips = true,
  enableClustering = true,
  atms,
  filterByStatus = 'all',
  filterByBank = 'all',
  city,
  state,
  bankName,
  atmType,
  operationalStatus,
  accessibleOnly,
  service,
  bounds,
  userLocation,
  useAPI = true,
  refreshInterval
}) => {
  const map = useMap();
  const [markerClusterGroup, setMarkerClusterGroup] = useState<any>(null);
  const { isMobile, isTouchDevice } = useMobileDetection();

  // Use API data if enabled, otherwise fall back to provided ATMs or mock data
  const {
    data: apiATMs,
    loading,
    error,
    lastUpdated,
    cached,
    refetch
  } = useATMsData(
    useAPI ? {
      city,
      state,
      bankName: bankName || (filterByBank !== 'all' ? filterByBank : undefined),
      atmType,
      operationalStatus: operationalStatus || (filterByStatus !== 'all' ? filterByStatus : undefined),
      accessibleOnly,
      service,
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

  // Determine which ATMs data to use
  const baseATMs = useAPI ? apiATMs : (atms || mockATMs);
  
  // Apply local filters if not using API (for backward compatibility)
  const filteredATMs = useAPI ? baseATMs : baseATMs.filter(atm => {
    const statusMatch = filterByStatus === 'all' || atm.contactInfo.operationalStatus === filterByStatus;
    const bankMatch = filterByBank === 'all' || atm.bankName === filterByBank;
    return statusMatch && bankMatch;
  });
  
  // Loading state for API data
  const [showLoadingIndicator, setShowLoadingIndicator] = useState(false);

  // Initialize marker clustering
  useEffect(() => {
    const initializeClustering = async () => {
      if (!enableClustering) return;

      try {
        // Dynamically import leaflet.markercluster
        await import('leaflet.markercluster');
        
        // Create marker cluster group with ATM-specific styling
        const clusterGroup = (L as any).markerClusterGroup({
          chunkedLoading: true,
          maxClusterRadius: 50,
          iconCreateFunction: (cluster: any) => {
            const count = cluster.getChildCount();
            let className = 'atm-cluster atm-cluster-';
            
            if (count < 5) {
              className += 'small';
            } else if (count < 15) {
              className += 'medium';
            } else {
              className += 'large';
            }

            return L.divIcon({
              html: `
                <div class="atm-cluster-inner">
                  <span>🏧</span>
                  <span class="atm-count">${count}</span>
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
        console.warn('Failed to load marker clustering for ATMs:', error);
      }
    };

    initializeClustering();

    return () => {
      if (markerClusterGroup && map) {
        try {
          map.removeLayer(markerClusterGroup);
        } catch (error) {
          console.warn('Failed to remove ATM cluster group:', error);
        }
      }
    };
  }, [map, enableClustering]);

  // Show loading indicator for API requests
  useEffect(() => {
    if (useAPI && loading && filteredATMs.length === 0) {
      setShowLoadingIndicator(true);
      const timer = setTimeout(() => setShowLoadingIndicator(false), 10000); // Hide after 10s
      return () => clearTimeout(timer);
    } else {
      setShowLoadingIndicator(false);
    }
  }, [useAPI, loading, filteredATMs.length]);

  // Add error handling notification
  useEffect(() => {
    if (error && useAPI) {
      console.warn('ATMs Layer: API error, using fallback data:', error.message);
      // You could show a toast notification here
    }
  }, [error, useAPI]);

  // Render ATM markers
  useEffect(() => {
    const atmMarkers: L.Marker[] = [];

    // Show loading indicator on map if needed
    if (showLoadingIndicator) {
      const loadingMarker = L.marker([20.5937, 78.9629], { // Center of India
        icon: L.divIcon({
          html: `
            <div style="
              background: rgba(15, 23, 42, 0.9);
              border: 2px solid #22c55e;
              border-radius: 8px;
              padding: 8px 12px;
              color: #22c55e;
              font-size: 12px;
              white-space: nowrap;
              animation: pulse 2s infinite;
            ">
              🏧 Loading ATMs data...
            </div>
          `,
          className: 'loading-indicator',
          iconSize: [120, 30],
          iconAnchor: [60, 15]
        })
      });
      
      loadingMarker.addTo(map);
      atmMarkers.push(loadingMarker);
    }

    filteredATMs.forEach(atm => {
      // Create custom ATM icon based on operational status
      const getATMColor = (status: string) => {
        switch (status) {
          case 'active': return '#22c55e'; // green-500
          case 'maintenance': return '#f59e0b'; // amber-500
          case 'inactive': return '#ef4444'; // red-500
          default: return '#6b7280'; // gray-500
        }
      };

      const color = getATMColor(atm.contactInfo.operationalStatus);
      
      // Adjust marker size for mobile devices
      const markerSize = isMobile ? 32 : 28;
      const fontSize = isMobile ? 16 : 14;
      const badgeSize = isMobile ? 12 : 10;
      
      const atmIcon = L.divIcon({
        html: `
          <div class="atm-marker ${isTouchDevice ? 'touch-optimized' : ''}" style="
            width: ${markerSize}px;
            height: ${markerSize}px;
            background-color: ${color};
            border: 2px solid ${color}dd;
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${fontSize}px;
            color: white;
            box-shadow: 0 0 12px ${color}66;
            cursor: pointer;
            transition: all 0.3s ease;
            position: relative;
            ${isTouchDevice ? 'touch-action: manipulation;' : ''}
          ">
            🏧
            ${atm.contactInfo.accessibility ? `
              <div style="
                position: absolute;
                top: -3px;
                right: -3px;
                width: ${badgeSize}px;
                height: ${badgeSize}px;
                background-color: #06b6d4;
                border-radius: 50%;
                border: 1px solid white;
                font-size: ${isMobile ? '8px' : '6px'};
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
              ">♿</div>
            ` : ''}
            ${atm.contactInfo.operationalStatus !== 'active' ? `
              <div style="
                position: absolute;
                top: -3px;
                left: -3px;
                width: ${badgeSize}px;
                height: ${badgeSize}px;
                background-color: ${atm.contactInfo.operationalStatus === 'maintenance' ? '#f59e0b' : '#ef4444'};
                border-radius: 50%;
                border: 1px solid white;
                font-size: ${isMobile ? '10px' : '8px'};
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
              ">${atm.contactInfo.operationalStatus === 'maintenance' ? '⚠' : '✕'}</div>
            ` : ''}
          </div>
        `,
        className: 'atm-marker-icon',
        iconSize: [markerSize, markerSize],
        iconAnchor: [markerSize / 2, markerSize / 2],
        popupAnchor: [0, -markerSize / 2]
      });

      const marker = L.marker(
        [atm.location.latitude, atm.location.longitude],
        { icon: atmIcon }
      );

      // Add click handler
      if (onATMClick) {
        marker.on('click', () => {
          onATMClick(atm);
        });
      }

      // Add popup with ATM details
      const popupContent = `
        <div class="atm-popup p-4 min-w-[280px] max-w-[320px]">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-cyan-400 text-lg">🏧 ${atm.bankName}</h3>
            <div class="flex items-center space-x-1">
              <span class="px-2 py-1 text-xs rounded-full ${
                atm.contactInfo.operationalStatus === 'active' ? 'bg-green-500/20 text-green-400' :
                atm.contactInfo.operationalStatus === 'maintenance' ? 'bg-amber-500/20 text-amber-400' :
                'bg-red-500/20 text-red-400'
              }">
                ${atm.contactInfo.operationalStatus.toUpperCase()}
              </span>
              ${atm.contactInfo.accessibility ? 
                '<span class="px-1 py-1 text-xs bg-cyan-500/20 text-cyan-400 rounded">♿</span>' : ''
              }
            </div>
          </div>
          
          <div class="space-y-2 text-sm text-gray-300">
            <div class="flex items-start space-x-2">
              <span class="text-cyan-400 font-medium">📍</span>
              <span>${atm.contactInfo.address}</span>
            </div>
            
            <div class="flex items-center space-x-2">
              <span class="text-cyan-400 font-medium">🏷️</span>
              <span class="capitalize">${atm.atmType.replace('_', ' ')} ATM</span>
            </div>
            
            ${atm.contactInfo.accessibility ? `
              <div class="flex items-center space-x-2">
                <span class="text-cyan-400 font-medium">♿</span>
                <span class="text-cyan-300">Wheelchair Accessible</span>
              </div>
            ` : ''}
          </div>
          
          ${atm.contactInfo.operationalStatus === 'active' ? `
            <div class="mt-3 pt-3 border-t border-gray-600">
              <h4 class="text-xs font-medium text-gray-400 mb-2">Available Services:</h4>
              <div class="flex flex-wrap gap-1">
                ${atm.contactInfo.services.slice(0, 8).map(service => 
                  `<span class="px-2 py-1 text-xs bg-slate-700 text-gray-300 rounded">${service}</span>`
                ).join('')}
                ${atm.contactInfo.services.length > 8 ? 
                  `<span class="px-2 py-1 text-xs bg-slate-600 text-gray-400 rounded">+${atm.contactInfo.services.length - 8} more</span>` 
                  : ''
                }
              </div>
            </div>
          ` : atm.contactInfo.operationalStatus === 'maintenance' ? `
            <div class="mt-3 pt-3 border-t border-amber-600/30">
              <div class="flex items-center space-x-2 text-amber-400">
                <span>⚠️</span>
                <span class="text-sm">ATM under maintenance</span>
              </div>
              <p class="text-xs text-gray-400 mt-1">Limited services may be available</p>
            </div>
          ` : `
            <div class="mt-3 pt-3 border-t border-red-600/30">
              <div class="flex items-center space-x-2 text-red-400">
                <span>❌</span>
                <span class="text-sm">ATM currently out of service</span>
              </div>
              <p class="text-xs text-gray-400 mt-1">Please find nearest alternative ATM</p>
            </div>
          `}
          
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
        maxWidth: 320,
        className: 'atm-popup-container'
      });

      // Add tooltip if enabled
      if (showTooltips) {
        marker.bindTooltip(`
          <div class="text-center">
            <div class="font-semibold text-cyan-400">🏧 ${atm.bankName}</div>
            <div class="text-xs ${
              atm.contactInfo.operationalStatus === 'active' ? 'text-green-300' :
              atm.contactInfo.operationalStatus === 'maintenance' ? 'text-amber-300' :
              'text-red-300'
            }">${atm.contactInfo.operationalStatus.toUpperCase()}</div>
            <div class="text-xs text-gray-300">${atm.location.city}</div>
            ${atm.contactInfo.accessibility ? '<div class="text-xs text-cyan-300">♿ Accessible</div>' : ''}
          </div>
        `, {
          permanent: false,
          direction: 'top',
          offset: [0, -10],
          className: 'atm-tooltip'
        });
      }

      atmMarkers.push(marker);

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
        atmMarkers.forEach(marker => {
          if (map.hasLayer(marker)) {
            map.removeLayer(marker);
          }
        });
      }
    };
  }, [map, filteredATMs, onATMClick, showTooltips, markerClusterGroup, enableClustering, showLoadingIndicator, useAPI, cached, lastUpdated]);

  // Add custom CSS for ATM markers and clustering
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .atm-marker:hover {
        transform: scale(1.15) !important;
        box-shadow: 0 0 20px rgba(34, 197, 94, 0.8) !important;
      }
      
      .atm-marker.touch-optimized {
        min-width: 44px !important;
        min-height: 44px !important;
      }
      
      .atm-marker.touch-optimized:active {
        transform: scale(0.95) !important;
        transition: transform 0.1s ease !important;
      }
      
      .atm-cluster {
        background-color: rgba(34, 197, 94, 0.8);
        border: 3px solid rgba(34, 197, 94, 1);
        border-radius: 50%;
        color: white;
        font-weight: bold;
        text-align: center;
        box-shadow: 0 0 15px rgba(34, 197, 94, 0.6);
      }
      
      .atm-cluster-small {
        width: 30px;
        height: 30px;
        font-size: 12px;
      }
      
      .atm-cluster-medium {
        width: 40px;
        height: 40px;
        font-size: 14px;
      }
      
      .atm-cluster-large {
        width: 50px;
        height: 50px;
        font-size: 16px;
      }
      
      .atm-cluster-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        line-height: 1;
      }
      
      .atm-count {
        font-size: 10px;
        margin-top: -2px;
      }
      
      .atm-tooltip {
        background-color: rgba(15, 23, 42, 0.95) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
        border-radius: 6px !important;
        color: white !important;
      }
      
      .atm-tooltip .leaflet-tooltip-content {
        margin: 8px !important;
      }
      
      .atm-popup-container {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
        border-radius: 8px !important;
        color: white !important;
      }
      
      .atm-popup-container .leaflet-popup-content {
        margin: 0 !important;
        width: auto !important;
      }
      
      .atm-popup-container .leaflet-popup-content-wrapper {
        background-color: transparent !important;
        border-radius: 8px !important;
      }
      
      .atm-popup-container .leaflet-popup-tip {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
      }
      
      /* Status-specific marker animations */
      .atm-marker[style*="background-color: #f59e0b"] {
        animation: pulse-maintenance 2s infinite;
      }
      
      .atm-marker[style*="background-color: #ef4444"] {
        animation: pulse-inactive 2s infinite;
      }
      
      @keyframes pulse-maintenance {
        0%, 100% { box-shadow: 0 0 12px rgba(245, 158, 11, 0.4); }
        50% { box-shadow: 0 0 20px rgba(245, 158, 11, 0.8); }
      }
      
      @keyframes pulse-inactive {
        0%, 100% { box-shadow: 0 0 12px rgba(239, 68, 68, 0.4); }
        50% { box-shadow: 0 0 20px rgba(239, 68, 68, 0.8); }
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

export default ATMsLayer;