'use client';

import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { BankLocation } from '@/types/poi';
import { mockBanks } from '../../../data/mockBanks';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { useBanksData } from '@/hooks/usePOIData';
import { POIErrorNotification } from './POIErrorNotification';
import { POIFallbackDisplay } from './POIFallbackDisplay';
import { validatePOIData, shouldUseFallbackDisplay, getPOIErrorMessage } from '@/lib/poiDataValidation';

interface BanksLayerProps {
  onBankClick?: (bank: BankLocation) => void;
  showTooltips?: boolean;
  enableClustering?: boolean;
  banks?: BankLocation[];
  // API query parameters
  city?: string;
  state?: string;
  bankType?: 'public' | 'private' | 'cooperative';
  search?: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  // Data fetching options
  useAPI?: boolean;
  refreshInterval?: number;
  // Error handling options
  showErrorNotifications?: boolean;
  onDataError?: (error: Error) => void;
  enableFallbackDisplay?: boolean;
}

export const BanksLayer: React.FC<BanksLayerProps> = ({
  onBankClick,
  showTooltips = true,
  enableClustering = true,
  banks,
  city,
  state,
  bankType,
  search,
  bounds,
  useAPI = true,
  refreshInterval,
  showErrorNotifications = true,
  onDataError,
  enableFallbackDisplay = true
}) => {
  const map = useMap();
  const [markerClusterGroup, setMarkerClusterGroup] = useState<any>(null);
  const { isMobile, isTouchDevice } = useMobileDetection();

  // Use API data if enabled, otherwise fall back to provided banks or mock data
  const {
    data: apiBanks,
    loading,
    error,
    lastUpdated,
    cached,
    refetch
  } = useBanksData(
    useAPI ? {
      city,
      state,
      bankType,
      search,
      bounds,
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

  // Determine which banks data to use
  const banksData = useAPI ? apiBanks : (banks || mockBanks);
  
  // Loading state for API data
  const [showLoadingIndicator, setShowLoadingIndicator] = useState(false);

  // Initialize marker clustering
  useEffect(() => {
    const initializeClustering = async () => {
      if (!enableClustering) return;

      try {
        // Dynamically import leaflet.markercluster
        await import('leaflet.markercluster');
        
        // Create marker cluster group with bank-specific styling
        const clusterGroup = (L as any).markerClusterGroup({
          chunkedLoading: true,
          maxClusterRadius: 60,
          iconCreateFunction: (cluster: any) => {
            const count = cluster.getChildCount();
            let className = 'bank-cluster bank-cluster-';
            
            if (count < 5) {
              className += 'small';
            } else if (count < 15) {
              className += 'medium';
            } else {
              className += 'large';
            }

            return L.divIcon({
              html: `
                <div class="bank-cluster-inner">
                  <span>🏦</span>
                  <span class="bank-count">${count}</span>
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
        console.warn('Failed to load marker clustering for banks:', error);
      }
    };

    initializeClustering();

    return () => {
      if (markerClusterGroup && map) {
        try {
          map.removeLayer(markerClusterGroup);
        } catch (error) {
          console.warn('Failed to remove bank cluster group:', error);
        }
      }
    };
  }, [map, enableClustering]);

  // Show loading indicator for API requests
  useEffect(() => {
    if (useAPI && loading && banksData.length === 0) {
      setShowLoadingIndicator(true);
      const timer = setTimeout(() => setShowLoadingIndicator(false), 10000); // Hide after 10s
      return () => clearTimeout(timer);
    } else {
      setShowLoadingIndicator(false);
    }
  }, [useAPI, loading, banksData.length]);

  // Add error handling notification
  useEffect(() => {
    if (error && useAPI) {
      console.warn('Banks Layer: API error, using fallback data:', error.message);
      onDataError?.(error);
    }
  }, [error, useAPI, onDataError]);

  // Render bank markers
  useEffect(() => {
    const bankMarkers: L.Marker[] = [];

    // Show loading indicator on map if needed
    if (showLoadingIndicator) {
      const loadingMarker = L.marker([20.5937, 78.9629], { // Center of India
        icon: L.divIcon({
          html: `
            <div style="
              background: rgba(15, 23, 42, 0.9);
              border: 2px solid #06b6d4;
              border-radius: 8px;
              padding: 8px 12px;
              color: #06b6d4;
              font-size: 12px;
              white-space: nowrap;
              animation: pulse 2s infinite;
            ">
              🏦 Loading banks data...
            </div>
          `,
          className: 'loading-indicator',
          iconSize: [120, 30],
          iconAnchor: [60, 15]
        })
      });
      
      loadingMarker.addTo(map);
      bankMarkers.push(loadingMarker);
    }

    banksData.forEach(bank => {
      // Create custom bank icon based on bank type
      const getBankColor = (bankType: string) => {
        switch (bankType) {
          case 'public': return '#22c55e'; // green-500
          case 'private': return '#3b82f6'; // blue-500
          case 'cooperative': return '#f59e0b'; // amber-500
          default: return '#6b7280'; // gray-500
        }
      };

      const color = getBankColor(bank.bankType);
      
      // Adjust marker size for mobile devices
      const markerSize = isMobile ? 36 : 32;
      const fontSize = isMobile ? 18 : 16;
      
      const bankIcon = L.divIcon({
        html: `
          <div class="bank-marker ${isTouchDevice ? 'touch-optimized' : ''}" style="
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
            ${isTouchDevice ? 'touch-action: manipulation;' : ''}
          ">
            🏦
          </div>
        `,
        className: 'bank-marker-icon',
        iconSize: [markerSize, markerSize],
        iconAnchor: [markerSize / 2, markerSize / 2],
        popupAnchor: [0, -markerSize / 2]
      });

      const marker = L.marker(
        [bank.location.latitude, bank.location.longitude],
        { icon: bankIcon }
      );

      // Add click handler
      if (onBankClick) {
        marker.on('click', () => {
          onBankClick(bank);
        });
      }

      // Check if bank data needs fallback display
      const validation = validatePOIData(bank, 'bank');
      const needsFallback = enableFallbackDisplay && shouldUseFallbackDisplay(bank, 'bank');
      const errorMessage = getPOIErrorMessage(bank, 'bank');

      // Mobile-optimized popup content
      const popupWidth = isMobile ? Math.min(window.innerWidth - 40, 300) : 320;
      
      // Use fallback display for incomplete data
      if (needsFallback) {
        const fallbackContainer = document.createElement('div');
        fallbackContainer.style.minWidth = isMobile ? '260px' : '280px';
        fallbackContainer.style.maxWidth = `${popupWidth}px`;
        
        // This would need to be rendered using React, but for now we'll show a simplified version
        const popupContent = `
          <div class="bank-popup p-4 ${isMobile ? 'mobile-optimized' : ''}" style="min-width: ${isMobile ? '260px' : '280px'}; max-width: ${popupWidth}px;">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-bold text-amber-400 ${isMobile ? 'text-base' : 'text-lg'}">🏦 ${bank.name}</h3>
              <div class="flex items-center space-x-1 text-amber-400">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <span class="text-xs">Limited Info</span>
              </div>
            </div>
            
            ${errorMessage ? `
              <div class="bg-amber-500/10 border border-amber-500/20 rounded p-2 mb-3">
                <p class="text-xs text-amber-300">${errorMessage}</p>
              </div>
            ` : ''}
            
            <div class="space-y-2 ${isMobile ? 'text-sm' : 'text-sm'} text-gray-300">
              ${bank.contactInfo?.address ? `
                <div class="flex items-start space-x-2">
                  <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">📍</span>
                  <span class="${isMobile ? 'text-sm' : ''}">${bank.contactInfo.address}</span>
                </div>
              ` : `
                <div class="flex items-start space-x-2">
                  <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">📍</span>
                  <span class="${isMobile ? 'text-sm' : ''} text-gray-400">Address not available</span>
                </div>
              `}
              
              ${bank.contactInfo?.phone ? `
                <div class="flex items-center space-x-2">
                  <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">📞</span>
                  <a href="tel:${bank.contactInfo.phone}" 
                     class="text-cyan-300 hover:text-cyan-200 underline ${isMobile ? 'text-base font-medium' : ''}"
                     style="${isTouchDevice ? 'touch-action: manipulation; min-height: 44px; display: flex; align-items: center;' : ''}">
                    ${bank.contactInfo.phone}
                  </a>
                </div>
              ` : `
                <div class="flex items-center space-x-2">
                  <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">📞</span>
                  <span class="text-gray-400 ${isMobile ? 'text-base' : ''}">Phone not available</span>
                </div>
              `}
              
              <div class="flex items-start space-x-2">
                <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">🕒</span>
                <span class="${isMobile ? 'text-sm' : ''}">${bank.contactInfo?.operatingHours || 'Hours not available'}</span>
              </div>
            </div>
            
            <div class="mt-3 pt-3 border-t border-gray-600">
              <p class="text-xs text-gray-500 text-center">
                Some information may be incomplete due to data limitations
              </p>
            </div>
            
            ${bank.contactInfo?.phone ? `
              ${isMobile ? `
                <div class="mt-4 pt-3 border-t border-gray-600">
                  <button onclick="window.location.href='tel:${bank.contactInfo.phone}'" 
                          class="w-full px-4 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium transition-colors"
                          style="touch-action: manipulation; min-height: 44px;">
                    📞 Call Bank
                  </button>
                </div>
              ` : ''}
            ` : ''}
          </div>
        `;
        
        marker.bindPopup(popupContent, {
          maxWidth: popupWidth,
          className: `bank-popup-container fallback-popup ${isMobile ? 'mobile-popup' : ''}`,
          closeButton: true,
          autoPan: true,
          autoPanPadding: isMobile ? [20, 20] : [5, 5],
          keepInView: true
        });
      } else {
        // Use normal popup content
        const popupContent = `
        <div class="bank-popup p-4 ${isMobile ? 'mobile-optimized' : ''}" style="min-width: ${isMobile ? '260px' : '280px'}; max-width: ${popupWidth}px;">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-cyan-400 ${isMobile ? 'text-base' : 'text-lg'}">🏦 ${bank.name}</h3>
            <span class="px-2 py-1 text-xs rounded-full ${
              bank.bankType === 'public' ? 'bg-green-500/20 text-green-400' :
              bank.bankType === 'private' ? 'bg-blue-500/20 text-blue-400' :
              'bg-amber-500/20 text-amber-400'
            }">
              ${bank.bankType.toUpperCase()}
            </span>
          </div>
          
          <div class="space-y-2 ${isMobile ? 'text-sm' : 'text-sm'} text-gray-300">
            <div class="flex items-start space-x-2">
              <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">📍</span>
              <span class="${isMobile ? 'text-sm' : ''}">${bank.contactInfo.address}</span>
            </div>
            
            <div class="flex items-center space-x-2">
              <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">📞</span>
              <a href="tel:${bank.contactInfo.phone}" 
                 class="text-cyan-300 hover:text-cyan-200 underline ${isMobile ? 'text-base font-medium' : ''}"
                 style="${isTouchDevice ? 'touch-action: manipulation; min-height: 44px; display: flex; align-items: center;' : ''}">
                ${bank.contactInfo.phone}
              </a>
            </div>
            
            <div class="flex items-start space-x-2">
              <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">🕒</span>
              <span class="${isMobile ? 'text-sm' : ''}">${bank.contactInfo.operatingHours}</span>
            </div>
            
            ${bank.contactInfo.ifscCode ? `
              <div class="flex items-center space-x-2">
                <span class="text-cyan-400 font-medium ${isMobile ? 'text-base' : ''}">🏛️</span>
                <span class="font-mono text-cyan-300 ${isMobile ? 'text-sm' : ''}">${bank.contactInfo.ifscCode}</span>
              </div>
            ` : ''}
          </div>
          
          <div class="mt-3 pt-3 border-t border-gray-600">
            <h4 class="text-xs font-medium text-gray-400 mb-2">Services Available:</h4>
            <div class="flex flex-wrap gap-1">
              ${bank.contactInfo.services.slice(0, isMobile ? 4 : 6).map(service => 
                `<span class="px-2 py-1 text-xs bg-slate-700 text-gray-300 rounded">${service}</span>`
              ).join('')}
              ${bank.contactInfo.services.length > (isMobile ? 4 : 6) ? 
                `<span class="px-2 py-1 text-xs bg-slate-600 text-gray-400 rounded">+${bank.contactInfo.services.length - (isMobile ? 4 : 6)} more</span>` 
                : ''
              }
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
          
          ${isMobile ? `
            <div class="mt-4 pt-3 border-t border-gray-600">
              <button onclick="window.location.href='tel:${bank.contactInfo.phone}'" 
                      class="w-full px-4 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium transition-colors"
                      style="touch-action: manipulation; min-height: 44px;">
                📞 Call Bank
              </button>
            </div>
          ` : ''}
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: popupWidth,
        className: `bank-popup-container ${isMobile ? 'mobile-popup' : ''}`,
        closeButton: true,
        autoPan: true,
        autoPanPadding: isMobile ? [20, 20] : [5, 5],
        keepInView: true
      });

      // Add tooltip if enabled
      if (showTooltips) {
        marker.bindTooltip(`
          <div class="text-center">
            <div class="font-semibold text-cyan-400">🏦 ${bank.name}</div>
            <div class="text-xs text-gray-300">${bank.bankType.toUpperCase()} Bank</div>
            <div class="text-xs text-gray-300">${bank.location.city}</div>
          </div>
        `, {
          permanent: false,
          direction: 'top',
          offset: [0, -10],
          className: 'bank-tooltip'
        });
      }
      } // Close the else block

      bankMarkers.push(marker);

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
        bankMarkers.forEach(marker => {
          if (map.hasLayer(marker)) {
            map.removeLayer(marker);
          }
        });
      }
    };
  }, [map, banksData, onBankClick, showTooltips, markerClusterGroup, enableClustering, showLoadingIndicator, useAPI, cached, lastUpdated]);

  // Add custom CSS for bank markers and clustering
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .bank-marker:hover {
        transform: scale(1.1) !important;
        box-shadow: 0 0 25px rgba(34, 197, 94, 0.8) !important;
      }
      
      .bank-marker.touch-optimized {
        min-width: 44px !important;
        min-height: 44px !important;
      }
      
      .bank-marker.touch-optimized:active {
        transform: scale(0.95) !important;
        transition: transform 0.1s ease !important;
      }
      
      .bank-cluster {
        background-color: rgba(34, 197, 94, 0.8);
        border: 3px solid rgba(34, 197, 94, 1);
        border-radius: 50%;
        color: white;
        font-weight: bold;
        text-align: center;
        box-shadow: 0 0 15px rgba(34, 197, 94, 0.6);
      }
      
      .bank-cluster-small {
        width: 30px;
        height: 30px;
        font-size: 12px;
      }
      
      .bank-cluster-medium {
        width: 40px;
        height: 40px;
        font-size: 14px;
      }
      
      .bank-cluster-large {
        width: 50px;
        height: 50px;
        font-size: 16px;
      }
      
      .bank-cluster-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        line-height: 1;
      }
      
      .bank-count {
        font-size: 10px;
        margin-top: -2px;
      }
      
      .bank-tooltip {
        background-color: rgba(15, 23, 42, 0.95) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
        border-radius: 6px !important;
        color: white !important;
      }
      
      .bank-tooltip .leaflet-tooltip-content {
        margin: 8px !important;
      }
      
      .bank-popup-container {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
        border-radius: 8px !important;
        color: white !important;
      }
      
      .bank-popup-container .leaflet-popup-content {
        margin: 0 !important;
        width: auto !important;
      }
      
      .bank-popup-container .leaflet-popup-content-wrapper {
        background-color: transparent !important;
        border-radius: 8px !important;
      }
      
      .bank-popup-container .leaflet-popup-tip {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(6, 182, 212, 0.3) !important;
      }
      
      .bank-popup-container.mobile-popup {
        max-width: calc(100vw - 40px) !important;
      }
      
      .bank-popup-container.mobile-popup .leaflet-popup-content {
        font-size: 14px !important;
        line-height: 1.4 !important;
      }
      
      .bank-popup.mobile-optimized {
        touch-action: manipulation;
      }
      
      .bank-popup.mobile-optimized a,
      .bank-popup.mobile-optimized button {
        min-height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        touch-action: manipulation;
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
      
      .loading-indicator {
        z-index: 1000;
      }
    `;
    document.head.appendChild(style);

    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  return (
    <>
      {showErrorNotifications && (
        <POIErrorNotification
          error={error}
          poiType="banks"
          isLoading={loading}
          cached={cached || false}
          onRetry={refetch}
          position="bottom-left"
        />
      )}
    </>
  );
};

export default BanksLayer;