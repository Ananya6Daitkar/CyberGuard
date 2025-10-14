'use client';

import React from 'react';
import { X, Phone, MapPin, Clock, Shield, CreditCard, Users, Building, AlertCircle, CheckCircle, XCircle, Wrench } from 'lucide-react';
import { BankLocation, PoliceStation, ATMLocation, formatPhoneNumber } from '../types/poi';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { useSwipeGestures } from '@/hooks/useSwipeGestures';

// Union type for all POI types
export type POIItem = BankLocation | PoliceStation | ATMLocation;

// Type guards to determine POI type
const isBankLocation = (poi: POIItem): poi is BankLocation => {
  return 'bankType' in poi && 'contactInfo' in poi && 'operatingHours' in poi.contactInfo;
};

const isPoliceStation = (poi: POIItem): poi is PoliceStation => {
  return 'stationType' in poi && 'contactInfo' in poi && 'emergencyNumber' in poi.contactInfo;
};

const isATMLocation = (poi: POIItem): poi is ATMLocation => {
  return 'bankName' in poi && 'atmType' in poi && 'contactInfo' in poi && 'operationalStatus' in poi.contactInfo;
};

interface POIDetailsModalProps {
  poi: POIItem | null;
  isOpen: boolean;
  onClose: () => void;
}

const POIDetailsModal: React.FC<POIDetailsModalProps> = ({ poi, isOpen, onClose }) => {
  const { isMobile, isTouchDevice } = useMobileDetection();
  const modalRef = React.useRef<HTMLDivElement>(null);

  // Setup swipe gestures for mobile
  const { attachListeners, detachListeners } = useSwipeGestures({
    onSwipeDown: () => {
      if (isMobile) {
        onClose();
      }
    },
    threshold: 100,
    restraint: 100,
    allowedTime: 300
  });

  // Handle escape key press and setup swipe gestures
  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
      
      // Attach swipe listeners for mobile
      if (isMobile && modalRef.current) {
        attachListeners(modalRef.current);
      }
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
      detachListeners();
    };
  }, [isOpen, onClose, isMobile, attachListeners, detachListeners]);

  // Handle click-to-call functionality
  const handlePhoneCall = (phoneNumber: string) => {
    const cleanedNumber = phoneNumber.replace(/\D/g, '');
    window.location.href = `tel:+91${cleanedNumber}`;
  };

  // Handle emergency call
  const handleEmergencyCall = (emergencyNumber: string) => {
    window.location.href = `tel:${emergencyNumber}`;
  };

  // Get status icon and color for ATM operational status
  const getStatusIcon = (status: 'active' | 'inactive' | 'maintenance') => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'inactive':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'maintenance':
        return <Wrench className="w-4 h-4 text-yellow-400" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  // Get status color class
  const getStatusColor = (status: 'active' | 'inactive' | 'maintenance') => {
    switch (status) {
      case 'active':
        return 'text-green-400';
      case 'inactive':
        return 'text-red-400';
      case 'maintenance':
        return 'text-yellow-400';
      default:
        return 'text-gray-400';
    }
  };

  if (!isOpen || !poi) return null;

  return (
    <div className={`fixed inset-0 z-50 flex ${isMobile ? 'items-end' : 'items-center justify-center'} ${isMobile ? 'p-0' : 'p-4'} bg-black bg-opacity-50`}>
      <div 
        ref={modalRef}
        className={`relative w-full ${isMobile ? 'max-w-none' : 'max-w-md mx-auto'} bg-gray-900 border border-gray-700 ${isMobile ? 'rounded-t-lg' : 'rounded-lg'} shadow-xl ${isMobile ? 'max-h-[85vh]' : 'max-h-[90vh]'} overflow-y-auto ${isMobile ? 'animate-slide-up' : ''}`}
        style={isMobile ? { touchAction: 'pan-y' } : {}}
      >
        {/* Header */}
        <div className={`flex items-center justify-between ${isMobile ? 'p-4 pb-2' : 'p-4'} border-b border-gray-700`}>
          {isMobile && (
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-gray-600 rounded-full"></div>
          )}
          <div className="flex items-center space-x-2">
            {isBankLocation(poi) && <Building className={`${isMobile ? 'w-6 h-6' : 'w-5 h-5'} text-blue-400`} />}
            {isPoliceStation(poi) && <Shield className={`${isMobile ? 'w-6 h-6' : 'w-5 h-5'} text-red-400`} />}
            {isATMLocation(poi) && <CreditCard className={`${isMobile ? 'w-6 h-6' : 'w-5 h-5'} text-green-400`} />}
            <h2 className={`${isMobile ? 'text-xl' : 'text-lg'} font-semibold text-white truncate`}>
              {isBankLocation(poi) ? poi.name : isPoliceStation(poi) ? poi.name : `${poi.bankName} ATM`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className={`${isMobile ? 'p-2' : 'p-1'} text-gray-400 hover:text-white transition-colors ${isTouchDevice ? 'min-w-[44px] min-h-[44px] flex items-center justify-center' : ''}`}
            aria-label="Close modal"
            style={isTouchDevice ? { touchAction: 'manipulation' } : {}}
          >
            <X className={`${isMobile ? 'w-6 h-6' : 'w-5 h-5'}`} />
          </button>
        </div>

        {/* Content */}
        <div className={`${isMobile ? 'p-4 pb-6' : 'p-4'} space-y-4`}>
          {/* Location */}
          <div className="flex items-start space-x-3">
            <MapPin className={`${isMobile ? 'w-6 h-6' : 'w-5 h-5'} text-gray-400 mt-0.5 flex-shrink-0`} />
            <div>
              <p className={`${isMobile ? 'text-base' : 'text-sm'} font-medium text-gray-300`}>Address</p>
              <p className={`${isMobile ? 'text-base' : 'text-sm'} text-white`}>{poi.contactInfo.address}</p>
              <p className={`${isMobile ? 'text-sm' : 'text-xs'} text-gray-400 mt-1`}>
                {poi.location.city}, {poi.location.state} - {poi.location.pincode}
              </p>
            </div>
          </div>

          {/* Bank-specific content */}
          {isBankLocation(poi) && (
            <>
              {/* Phone */}
              <div className="flex items-start space-x-3">
                <Phone className={`${isMobile ? 'w-6 h-6' : 'w-5 h-5'} text-gray-400 mt-0.5 flex-shrink-0`} />
                <div className="flex-1">
                  <p className={`${isMobile ? 'text-base' : 'text-sm'} font-medium text-gray-300`}>Phone</p>
                  <button
                    onClick={() => handlePhoneCall(poi.contactInfo.phone)}
                    className={`${isMobile ? 'text-lg' : 'text-sm'} text-blue-400 hover:text-blue-300 transition-colors underline ${isTouchDevice ? 'min-h-[44px] flex items-center' : ''}`}
                    style={isTouchDevice ? { touchAction: 'manipulation' } : {}}
                  >
                    {formatPhoneNumber(poi.contactInfo.phone)}
                  </button>
                </div>
              </div>

              {/* Operating Hours */}
              <div className="flex items-start space-x-3">
                <Clock className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-300">Operating Hours</p>
                  <p className="text-sm text-white">{poi.contactInfo.operatingHours}</p>
                </div>
              </div>

              {/* IFSC Code */}
              {poi.contactInfo.ifscCode && (
                <div className="flex items-start space-x-3">
                  <Building className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-300">IFSC Code</p>
                    <p className="text-sm text-white font-mono">{poi.contactInfo.ifscCode}</p>
                  </div>
                </div>
              )}

              {/* Bank Type */}
              <div className="flex items-start space-x-3">
                <Users className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-300">Bank Type</p>
                  <p className="text-sm text-white capitalize">{poi.bankType}</p>
                </div>
              </div>

              {/* Services */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-300">Services</p>
                <div className="flex flex-wrap gap-1">
                  {poi.contactInfo.services.map((service, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded border border-gray-600"
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Police Station-specific content */}
          {isPoliceStation(poi) && (
            <>
              {/* Emergency Number */}
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-300">Emergency Number</p>
                  <button
                    onClick={() => handleEmergencyCall(poi.contactInfo.emergencyNumber)}
                    className="text-sm text-red-400 hover:text-red-300 transition-colors underline font-semibold"
                  >
                    {poi.contactInfo.emergencyNumber}
                  </button>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start space-x-3">
                <Phone className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-300">Phone</p>
                  <button
                    onClick={() => handlePhoneCall(poi.contactInfo.phone)}
                    className="text-sm text-blue-400 hover:text-blue-300 transition-colors underline"
                  >
                    {formatPhoneNumber(poi.contactInfo.phone)}
                  </button>
                </div>
              </div>

              {/* Jurisdiction */}
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-300">Jurisdiction</p>
                  <p className="text-sm text-white">{poi.contactInfo.jurisdiction}</p>
                </div>
              </div>

              {/* Officer in Charge */}
              {poi.contactInfo.officerInCharge && (
                <div className="flex items-start space-x-3">
                  <Users className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-300">Officer in Charge</p>
                    <p className="text-sm text-white">{poi.contactInfo.officerInCharge}</p>
                  </div>
                </div>
              )}

              {/* Station Type */}
              <div className="flex items-start space-x-3">
                <Building className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-300">Station Type</p>
                  <p className="text-sm text-white capitalize">{poi.stationType.replace('_', ' ')}</p>
                </div>
              </div>
            </>
          )}

          {/* ATM-specific content */}
          {isATMLocation(poi) && (
            <>
              {/* Operational Status */}
              <div className="flex items-start space-x-3">
                {getStatusIcon(poi.contactInfo.operationalStatus)}
                <div>
                  <p className="text-sm font-medium text-gray-300">Status</p>
                  <p className={`text-sm font-semibold capitalize ${getStatusColor(poi.contactInfo.operationalStatus)}`}>
                    {poi.contactInfo.operationalStatus}
                  </p>
                </div>
              </div>

              {/* ATM Type */}
              <div className="flex items-start space-x-3">
                <Building className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-300">ATM Type</p>
                  <p className="text-sm text-white capitalize">{poi.atmType.replace('_', ' ')}</p>
                </div>
              </div>

              {/* Accessibility */}
              <div className="flex items-start space-x-3">
                <Users className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-300">Accessibility</p>
                  <p className={`text-sm ${poi.contactInfo.accessibility ? 'text-green-400' : 'text-red-400'}`}>
                    {poi.contactInfo.accessibility ? 'Wheelchair Accessible' : 'Not Accessible'}
                  </p>
                </div>
              </div>

              {/* Services */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-300">Services</p>
                <div className="flex flex-wrap gap-1">
                  {poi.contactInfo.services.map((service, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded border border-gray-600"
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className={`${isMobile ? 'p-4 pb-6' : 'p-4'} border-t border-gray-700`}>
          {isMobile && (
            <p className="text-xs text-gray-400 text-center mb-3">
              Swipe down to close
            </p>
          )}
          <button
            onClick={onClose}
            className={`w-full px-4 ${isMobile ? 'py-3' : 'py-2'} ${isMobile ? 'text-base' : 'text-sm'} font-medium text-white bg-gray-700 hover:bg-gray-600 rounded-md transition-colors ${isTouchDevice ? 'min-h-[44px]' : ''}`}
            style={isTouchDevice ? { touchAction: 'manipulation' } : {}}
          >
            Close
          </button>
        </div>
      </div>
      
      {/* Mobile-specific styles */}
      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        
        @media (max-width: 768px) {
          .modal-content {
            border-radius: 16px 16px 0 0;
          }
        }
      `}</style>
    </div>
  );
};

export default POIDetailsModal;