'use client';

import React, { useState } from 'react';
import { MapPin, Navigation, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useMobileDetection } from '@/hooks/useMobileDetection';

interface LocationControlProps {
  onLocationFound?: (position: { latitude: number; longitude: number; accuracy: number }) => void;
  onLocationError?: (error: { code: number; message: string }) => void;
  onToggleLocation?: (enabled: boolean) => void;
  className?: string;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  showAccuracyToggle?: boolean;
  showFollowToggle?: boolean;
}

export const LocationControl: React.FC<LocationControlProps> = ({
  onLocationFound,
  onLocationError,
  onToggleLocation,
  className = '',
  position = 'top-right',
  showAccuracyToggle = true,
  showFollowToggle = true
}) => {
  const { isMobile, isTouchDevice } = useMobileDetection();
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [showAccuracy, setShowAccuracy] = useState(true);
  const [followUser, setFollowUser] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    position: geoPosition,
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
    watch: followUser,
    autoStart: false
  });

  // Handle location toggle
  const handleLocationToggle = () => {
    const newEnabled = !locationEnabled;
    setLocationEnabled(newEnabled);

    if (newEnabled) {
      if (followUser) {
        startWatching();
      } else {
        getCurrentPosition();
      }
    } else {
      if (isWatching) {
        stopWatching();
      }
    }

    if (onToggleLocation) {
      onToggleLocation(newEnabled);
    }
  };

  // Handle follow user toggle
  const handleFollowToggle = () => {
    const newFollow = !followUser;
    setFollowUser(newFollow);

    if (locationEnabled) {
      if (newFollow) {
        startWatching();
      } else {
        stopWatching();
        getCurrentPosition();
      }
    }
  };

  // Handle accuracy toggle
  const handleAccuracyToggle = () => {
    setShowAccuracy(!showAccuracy);
  };

  // Get position classes
  const getPositionClasses = () => {
    const base = 'fixed z-[1000]';
    switch (position) {
      case 'top-left':
        return `${base} top-4 left-4`;
      case 'top-right':
        return `${base} top-4 right-4`;
      case 'bottom-left':
        return `${base} bottom-4 left-4`;
      case 'bottom-right':
        return `${base} bottom-4 right-4`;
      default:
        return `${base} top-4 right-4`;
    }
  };

  // Get status color and icon
  const getStatusInfo = () => {
    if (!supported) {
      return {
        color: 'text-gray-400',
        bgColor: 'bg-gray-600',
        icon: AlertCircle,
        message: 'Not supported'
      };
    }

    if (loading) {
      return {
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-600',
        icon: Loader2,
        message: 'Locating...'
      };
    }

    if (error) {
      return {
        color: 'text-red-400',
        bgColor: 'bg-red-600',
        icon: AlertCircle,
        message: error.message
      };
    }

    if (geoPosition && locationEnabled) {
      return {
        color: 'text-green-400',
        bgColor: 'bg-green-600',
        icon: followUser ? Navigation : MapPin,
        message: `±${Math.round(geoPosition.accuracy)}m`
      };
    }

    return {
      color: 'text-gray-400',
      bgColor: 'bg-gray-600',
      icon: MapPin,
      message: 'Location off'
    };
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  if (!supported) {
    return null;
  }

  return (
    <div className={`${getPositionClasses()} ${className}`}>
      <div className={`bg-slate-800/90 backdrop-blur-sm border border-cyan-500/30 rounded-lg shadow-lg ${isExpanded ? 'p-3' : 'p-2'}`}>
        {/* Main location button */}
        <button
          onClick={handleLocationToggle}
          onMouseEnter={() => !isMobile && setIsExpanded(true)}
          onMouseLeave={() => !isMobile && setIsExpanded(false)}
          className={`flex items-center justify-center ${isMobile ? 'w-12 h-12' : 'w-10 h-10'} ${statusInfo.bgColor} hover:opacity-80 rounded-lg transition-all duration-200 ${isTouchDevice ? 'touch-manipulation' : ''}`}
          style={isTouchDevice ? { touchAction: 'manipulation' } : {}}
          title={statusInfo.message}
        >
          <StatusIcon 
            className={`${isMobile ? 'w-6 h-6' : 'w-5 h-5'} ${statusInfo.color} ${loading ? 'animate-spin' : ''}`} 
          />
        </button>

        {/* Expanded controls */}
        {(isExpanded || isMobile) && (
          <div className={`${isMobile ? 'mt-2' : 'mt-3'} space-y-2`}>
            {/* Status text */}
            <div className="text-xs text-gray-300 text-center">
              {statusInfo.message}
            </div>

            {/* Permission status */}
            {permissionState !== 'unknown' && (
              <div className={`text-xs text-center px-2 py-1 rounded ${
                permissionState === 'granted' ? 'text-green-400 bg-green-500/20' :
                permissionState === 'denied' ? 'text-red-400 bg-red-500/20' :
                'text-yellow-400 bg-yellow-500/20'
              }`}>
                {permissionState === 'granted' ? '✓ Allowed' :
                 permissionState === 'denied' ? '✗ Denied' :
                 '? Prompt'}
              </div>
            )}

            {/* Additional controls */}
            {locationEnabled && !error && (
              <div className="flex flex-col space-y-1">
                {/* Follow user toggle */}
                {showFollowToggle && (
                  <button
                    onClick={handleFollowToggle}
                    className={`flex items-center justify-center px-2 py-1 text-xs rounded transition-colors ${
                      followUser 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    } ${isTouchDevice ? 'min-h-[32px]' : ''}`}
                    style={isTouchDevice ? { touchAction: 'manipulation' } : {}}
                  >
                    <Navigation className="w-3 h-3 mr-1" />
                    {followUser ? 'Following' : 'Follow'}
                  </button>
                )}

                {/* Accuracy circle toggle */}
                {showAccuracyToggle && (
                  <button
                    onClick={handleAccuracyToggle}
                    className={`flex items-center justify-center px-2 py-1 text-xs rounded transition-colors ${
                      showAccuracy 
                        ? 'bg-cyan-600 text-white' 
                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    } ${isTouchDevice ? 'min-h-[32px]' : ''}`}
                    style={isTouchDevice ? { touchAction: 'manipulation' } : {}}
                  >
                    {showAccuracy ? <Eye className="w-3 h-3 mr-1" /> : <EyeOff className="w-3 h-3 mr-1" />}
                    Accuracy
                  </button>
                )}
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="text-xs text-red-400 text-center p-2 bg-red-500/10 rounded">
                {error.message}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationControl;