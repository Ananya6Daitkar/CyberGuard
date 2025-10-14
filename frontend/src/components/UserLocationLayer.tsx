'use client';

import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useMobileDetection } from '@/hooks/useMobileDetection';

interface UserLocationLayerProps {
  enabled?: boolean;
  showAccuracyCircle?: boolean;
  followUser?: boolean;
  onLocationFound?: (position: { latitude: number; longitude: number; accuracy: number }) => void;
  onLocationError?: (error: { code: number; message: string }) => void;
  watchPosition?: boolean;
  zoomToLocation?: boolean;
  maxZoom?: number;
}

export const UserLocationLayer: React.FC<UserLocationLayerProps> = ({
  enabled = true,
  showAccuracyCircle = true,
  followUser = false,
  onLocationFound,
  onLocationError,
  watchPosition = false,
  zoomToLocation = true,
  maxZoom = 16
}) => {
  const map = useMap();
  const { isMobile } = useMobileDetection();
  const [locationMarker, setLocationMarker] = useState<L.Marker | null>(null);
  const [accuracyCircle, setAccuracyCircle] = useState<L.Circle | null>(null);
  const [isFirstLocation, setIsFirstLocation] = useState(true);

  const {
    position,
    error,
    loading,
    supported,
    permissionState,
    getCurrentPosition,
    startWatching,
    stopWatching,
    isWatching
  } = useGeolocation({
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 60000,
    watch: watchPosition,
    autoStart: false
  });

  // Create user location icon
  const createLocationIcon = (accuracy: number) => {
    const size = isMobile ? 20 : 16;
    const pulseSize = Math.min(accuracy / 10, 50); // Scale pulse based on accuracy
    
    return L.divIcon({
      html: `
        <div class="user-location-marker" style="
          width: ${size}px;
          height: ${size}px;
          background-color: #3b82f6;
          border: 3px solid #ffffff;
          border-radius: 50%;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
          position: relative;
          z-index: 1000;
        ">
          <div class="location-pulse" style="
            position: absolute;
            top: 50%;
            left: 50%;
            width: ${pulseSize}px;
            height: ${pulseSize}px;
            background-color: rgba(59, 130, 246, 0.2);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            animation: location-pulse 2s infinite;
            z-index: -1;
          "></div>
        </div>
      `,
      className: 'user-location-icon',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });
  };

  // Handle location updates
  useEffect(() => {
    if (!enabled || !position) return;

    const { latitude, longitude, accuracy } = position;

    // Create or update location marker
    if (locationMarker) {
      locationMarker.setLatLng([latitude, longitude]);
      locationMarker.setIcon(createLocationIcon(accuracy));
    } else {
      const marker = L.marker([latitude, longitude], {
        icon: createLocationIcon(accuracy),
        zIndexOffset: 1000
      });

      // Add popup with location info
      marker.bindPopup(`
        <div class="user-location-popup p-3">
          <h3 class="font-semibold text-blue-400 mb-2">📍 Your Location</h3>
          <div class="space-y-1 text-sm text-gray-300">
            <p><strong>Coordinates:</strong> ${latitude.toFixed(6)}, ${longitude.toFixed(6)}</p>
            <p><strong>Accuracy:</strong> ±${Math.round(accuracy)}m</p>
            <p class="text-xs text-gray-400 mt-2">
              ${accuracy < 10 ? '🎯 High accuracy' : 
                accuracy < 50 ? '📍 Good accuracy' : 
                '📡 Approximate location'}
            </p>
          </div>
        </div>
      `, {
        className: 'user-location-popup-container'
      });

      marker.addTo(map);
      setLocationMarker(marker);
    }

    // Create or update accuracy circle
    if (showAccuracyCircle) {
      if (accuracyCircle) {
        accuracyCircle.setLatLng([latitude, longitude]);
        accuracyCircle.setRadius(accuracy);
      } else {
        const circle = L.circle([latitude, longitude], {
          radius: accuracy,
          fillColor: '#3b82f6',
          fillOpacity: 0.1,
          color: '#3b82f6',
          weight: 1,
          opacity: 0.3
        });

        circle.addTo(map);
        setAccuracyCircle(circle);
      }
    }

    // Zoom to location on first fix or if followUser is enabled
    if ((isFirstLocation && zoomToLocation) || followUser) {
      const zoom = Math.min(
        maxZoom,
        accuracy < 10 ? 18 : 
        accuracy < 50 ? 16 : 
        accuracy < 200 ? 14 : 12
      );
      
      map.setView([latitude, longitude], zoom);
      setIsFirstLocation(false);
    }

    // Notify parent component
    if (onLocationFound) {
      onLocationFound({ latitude, longitude, accuracy });
    }
  }, [enabled, position, locationMarker, accuracyCircle, showAccuracyCircle, followUser, isFirstLocation, zoomToLocation, maxZoom, map, onLocationFound, isMobile]);

  // Handle location errors
  useEffect(() => {
    if (error && onLocationError) {
      onLocationError(error);
    }
  }, [error, onLocationError]);

  // Start/stop location tracking based on enabled state
  useEffect(() => {
    if (!enabled || !supported) return;

    if (watchPosition) {
      if (!isWatching) {
        startWatching();
      }
    } else {
      getCurrentPosition();
    }

    return () => {
      if (isWatching) {
        stopWatching();
      }
    };
  }, [enabled, supported, watchPosition, isWatching, startWatching, stopWatching, getCurrentPosition]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (locationMarker) {
        map.removeLayer(locationMarker);
      }
      if (accuracyCircle) {
        map.removeLayer(accuracyCircle);
      }
      if (isWatching) {
        stopWatching();
      }
    };
  }, []);

  // Add custom CSS for location marker animation
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes location-pulse {
        0% {
          transform: translate(-50%, -50%) scale(0.8);
          opacity: 1;
        }
        100% {
          transform: translate(-50%, -50%) scale(2);
          opacity: 0;
        }
      }
      
      .user-location-marker {
        cursor: pointer;
        transition: all 0.3s ease;
      }
      
      .user-location-marker:hover {
        transform: scale(1.1);
        box-shadow: 0 0 0 5px rgba(59, 130, 246, 0.4);
      }
      
      .user-location-popup-container {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(59, 130, 246, 0.3) !important;
        border-radius: 8px !important;
        color: white !important;
      }
      
      .user-location-popup-container .leaflet-popup-content {
        margin: 0 !important;
        width: auto !important;
      }
      
      .user-location-popup-container .leaflet-popup-content-wrapper {
        background-color: transparent !important;
        border-radius: 8px !important;
      }
      
      .user-location-popup-container .leaflet-popup-tip {
        background-color: rgba(15, 23, 42, 0.98) !important;
        border: 1px solid rgba(59, 130, 246, 0.3) !important;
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

export default UserLocationLayer;