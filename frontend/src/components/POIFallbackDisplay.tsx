'use client';

import { BankLocation, PoliceStation, ATMLocation } from '@/types/poi';

interface POIFallbackDisplayProps {
  poi: BankLocation | PoliceStation | ATMLocation;
  poiType: 'bank' | 'police' | 'atm';
  missingFields: string[];
  onContactSupport?: () => void;
}

export const POIFallbackDisplay: React.FC<POIFallbackDisplayProps> = ({
  poi,
  poiType,
  missingFields,
  onContactSupport
}) => {
  const getPoiIcon = (type: string) => {
    switch (type) {
      case 'bank': return '🏦';
      case 'police': return '🚔';
      case 'atm': return '🏧';
      default: return '📍';
    }
  };

  const getPoiName = (poi: any, type: string) => {
    switch (type) {
      case 'bank': return poi.name;
      case 'police': return poi.name;
      case 'atm': return poi.bankName;
      default: return 'Unknown';
    }
  };

  const getAvailableInfo = (poi: any, type: string) => {
    const info: Array<{ label: string; value: string; icon: string }> = [];
    
    // Location is usually available
    if (poi.location?.city || poi.location?.state) {
      info.push({
        label: 'Location',
        value: `${poi.location.city || 'Unknown City'}, ${poi.location.state || 'Unknown State'}`,
        icon: '📍'
      });
    }

    // Address if available
    if (poi.contactInfo?.address && !missingFields.includes('address')) {
      info.push({
        label: 'Address',
        value: poi.contactInfo.address,
        icon: '🏠'
      });
    }

    // Phone if available
    if (poi.contactInfo?.phone && !missingFields.includes('phone')) {
      info.push({
        label: 'Phone',
        value: poi.contactInfo.phone,
        icon: '📞'
      });
    }

    // Type-specific information
    if (type === 'bank' && poi.bankType && !missingFields.includes('bankType')) {
      info.push({
        label: 'Bank Type',
        value: poi.bankType.toUpperCase(),
        icon: '🏛️'
      });
    }

    if (type === 'police') {
      if (poi.contactInfo?.emergencyNumber && !missingFields.includes('emergencyNumber')) {
        info.push({
          label: 'Emergency',
          value: poi.contactInfo.emergencyNumber,
          icon: '🚨'
        });
      }
      if (poi.stationType && !missingFields.includes('stationType')) {
        info.push({
          label: 'Station Type',
          value: poi.stationType.toUpperCase(),
          icon: '🏢'
        });
      }
    }

    if (type === 'atm') {
      if (poi.contactInfo?.operationalStatus && !missingFields.includes('operationalStatus')) {
        const status = poi.contactInfo.operationalStatus;
        info.push({
          label: 'Status',
          value: status.toUpperCase(),
          icon: status === 'active' ? '✅' : status === 'maintenance' ? '⚠️' : '❌'
        });
      }
      if (poi.atmType && !missingFields.includes('atmType')) {
        info.push({
          label: 'ATM Type',
          value: poi.atmType.replace('_', ' ').toUpperCase(),
          icon: '🏧'
        });
      }
    }

    return info;
  };

  const getMissingFieldsDisplay = (fields: string[]) => {
    const fieldLabels: Record<string, string> = {
      'phone': 'Phone Number',
      'address': 'Address',
      'operatingHours': 'Operating Hours',
      'services': 'Services',
      'emergencyNumber': 'Emergency Contact',
      'operationalStatus': 'Operational Status',
      'accessibility': 'Accessibility Info',
      'bankType': 'Bank Type',
      'stationType': 'Station Type',
      'atmType': 'ATM Type',
      'jurisdiction': 'Jurisdiction',
      'officerInCharge': 'Officer in Charge',
      'ifscCode': 'IFSC Code'
    };

    return fields.map(field => fieldLabels[field] || field).join(', ');
  };

  const availableInfo = getAvailableInfo(poi, poiType);

  return (
    <div className="bg-slate-800/50 border border-amber-500/30 rounded-lg p-4">
      {/* Header with warning */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-lg">{getPoiIcon(poiType)}</span>
          <h3 className="font-semibold text-amber-400">
            {getPoiName(poi, poiType)}
          </h3>
        </div>
        <div className="flex items-center space-x-1 text-amber-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <span className="text-xs">Limited Info</span>
        </div>
      </div>

      {/* Available Information */}
      {availableInfo.length > 0 && (
        <div className="space-y-2 mb-4">
          {availableInfo.map((info, index) => (
            <div key={index} className="flex items-start space-x-2">
              <span className="text-cyan-400 font-medium">{info.icon}</span>
              <div className="flex-1">
                <span className="text-xs text-gray-400">{info.label}:</span>
                <span className="text-sm text-gray-300 ml-2">{info.value}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Missing Information Warning */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded p-3 mb-3">
        <div className="flex items-start space-x-2">
          <svg className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="flex-1">
            <p className="text-xs text-amber-300 font-medium mb-1">
              Some information is currently unavailable:
            </p>
            <p className="text-xs text-amber-200">
              {getMissingFieldsDisplay(missingFields)}
            </p>
          </div>
        </div>
      </div>

      {/* Fallback Actions */}
      <div className="flex flex-col space-y-2">
        {/* Basic contact action if phone is available */}
        {(poi.contactInfo as any)?.phone && !missingFields.includes('phone') && (
          <button
            onClick={() => window.location.href = `tel:${(poi.contactInfo as any).phone}`}
            className="w-full px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded text-sm font-medium transition-colors"
          >
            📞 Call {getPoiName(poi, poiType)}
          </button>
        )}

        {/* Emergency contact for police stations */}
        {poiType === 'police' && (poi.contactInfo as any)?.emergencyNumber && !missingFields.includes('emergencyNumber') && (
          <button
            onClick={() => window.location.href = `tel:${(poi.contactInfo as any).emergencyNumber}`}
            className="w-full px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium transition-colors"
          >
            🚨 Emergency Call
          </button>
        )}

        {/* Report missing information */}
        <div className="flex space-x-2">
          <button
            onClick={onContactSupport}
            className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-gray-300 rounded text-xs transition-colors"
          >
            📝 Report Missing Info
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-gray-300 rounded text-xs transition-colors"
          >
            🔄 Refresh Data
          </button>
        </div>
      </div>

      {/* Data source disclaimer */}
      <div className="mt-3 pt-2 border-t border-gray-700">
        <p className="text-xs text-gray-500 text-center">
          Data may be incomplete due to connectivity issues or source limitations
        </p>
      </div>
    </div>
  );
};