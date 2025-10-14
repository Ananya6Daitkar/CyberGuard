'use client';

import React, { useMemo, useEffect } from 'react';
import { LegalBoundary, JurisdictionStatistics, JurisdictionType } from '@/types/legal';
import { Hotspot, RiskLevel, FraudType } from '@/types/fraud';
import { jurisdictionService } from '@/lib/jurisdictionService';

interface JurisdictionDetailsModalProps {
  jurisdiction: LegalBoundary;
  hotspots: Hotspot[];
  onClose: () => void;
  className?: string;
}

/**
 * Modal component for displaying detailed jurisdiction information
 * Shows jurisdiction details, hotspot statistics, and crime analytics
 */
const JurisdictionDetailsModal: React.FC<JurisdictionDetailsModalProps> = ({
  jurisdiction,
  hotspots,
  onClose,
  className = ''
}) => {
  // Calculate jurisdiction statistics
  const jurisdictionStats = useMemo(() => {
    return jurisdictionService.calculateJurisdictionStatistics(
      jurisdiction.id,
      jurisdiction.name,
      jurisdiction.type,
      hotspots,
      jurisdiction.properties.area,
      jurisdiction.properties.population
    );
  }, [jurisdiction, hotspots]);

  // Get hotspots in this jurisdiction
  const jurisdictionHotspots = useMemo(() => {
    return jurisdictionService.getHotspotsInJurisdiction(
      hotspots,
      jurisdiction.name,
      jurisdiction.type
    );
  }, [hotspots, jurisdiction]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const getRiskLevelColor = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case RiskLevel.CRITICAL:
        return 'text-red-400 bg-red-500/20';
      case RiskLevel.HIGH:
        return 'text-orange-400 bg-orange-500/20';
      case RiskLevel.MEDIUM:
        return 'text-yellow-400 bg-yellow-500/20';
      case RiskLevel.LOW:
        return 'text-green-400 bg-green-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getJurisdictionTypeIcon = (type: JurisdictionType) => {
    switch (type) {
      case JurisdictionType.STATE:
        return '🏛️';
      case JurisdictionType.DISTRICT:
        return '🏢';
      case JurisdictionType.COURT_JURISDICTION:
        return '⚖️';
      default:
        return '📍';
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 10000000) return `${(num / 10000000).toFixed(1)}Cr`;
    if (num >= 100000) return `${(num / 100000).toFixed(1)}L`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className={`fixed inset-0 z-[9999] ${className}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close modal"
      />
      
      {/* Modal Content */}
      <div className="absolute inset-4 md:inset-8 lg:inset-16 bg-slate-800 rounded-lg shadow-2xl border border-cyan-500/30 overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{getJurisdictionTypeIcon(jurisdiction.type)}</span>
              <div>
                <h2 className="text-xl font-bold text-cyan-400">
                  {jurisdiction.name}
                </h2>
                <p className="text-sm text-gray-400 capitalize">
                  {jurisdiction.type.replace('_', ' ')} • {jurisdiction.properties.level.replace('_', ' ')}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
              aria-label="Close jurisdiction details"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-3">Basic Information</h3>
                
                <div className="bg-slate-900/50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Code:</span>
                    <span className="text-white font-mono">{jurisdiction.properties.code}</span>
                  </div>
                  
                  {jurisdiction.properties.headquarters && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Headquarters:</span>
                      <span className="text-white">{jurisdiction.properties.headquarters}</span>
                    </div>
                  )}
                  
                  {jurisdiction.properties.population && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Population:</span>
                      <span className="text-white">{formatNumber(jurisdiction.properties.population)}</span>
                    </div>
                  )}
                  
                  {jurisdiction.properties.area && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Area:</span>
                      <span className="text-white">{formatNumber(jurisdiction.properties.area)} km²</span>
                    </div>
                  )}
                  
                  {jurisdiction.properties.parentJurisdiction && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Parent:</span>
                      <span className="text-white">{jurisdiction.properties.parentJurisdiction}</span>
                    </div>
                  )}
                </div>

                {/* Contact Information */}
                {jurisdiction.properties.contactInfo && (
                  <div>
                    <h4 className="text-md font-semibold text-white mb-2">Contact Information</h4>
                    <div className="bg-slate-900/50 rounded-lg p-4 space-y-2">
                      <div className="text-sm text-gray-300">
                        {jurisdiction.properties.contactInfo.address}
                      </div>
                      
                      {jurisdiction.properties.contactInfo.phone && (
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">📞</span>
                          <span className="text-white font-mono text-sm">
                            {jurisdiction.properties.contactInfo.phone}
                          </span>
                        </div>
                      )}
                      
                      {jurisdiction.properties.contactInfo.email && (
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">📧</span>
                          <span className="text-white text-sm">
                            {jurisdiction.properties.contactInfo.email}
                          </span>
                        </div>
                      )}
                      
                      {jurisdiction.properties.contactInfo.website && (
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">🌐</span>
                          <a 
                            href={jurisdiction.properties.contactInfo.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyan-400 hover:text-cyan-300 text-sm underline"
                          >
                            Official Website
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Legal Services Statistics */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-3">Legal Services Statistics</h3>
                
                {/* Overview Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-cyan-400">
                      {jurisdictionStats.hotspotCount}
                    </div>
                    <div className="text-xs text-gray-400">Service Centers</div>
                  </div>
                  
                  <div className="bg-slate-900/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-orange-400">
                      {jurisdictionStats.totalIncidents}
                    </div>
                    <div className="text-xs text-gray-400">Cases Handled</div>
                  </div>
                  
                  <div className="bg-slate-900/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-400">
                      {formatNumber(jurisdictionStats.totalAmount)}
                    </div>
                    <div className="text-xs text-gray-400">Service Capacity</div>
                  </div>
                  
                  <div className="bg-slate-900/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-400">
                      {jurisdictionStats.densityMetrics.incidentsPerSqKm.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-400">Services/km²</div>
                  </div>
                </div>

                {/* Service Level Distribution */}
                <div>
                  <h4 className="text-md font-semibold text-white mb-2">Service Level Distribution</h4>
                  <div className="space-y-2">
                    {Object.entries(jurisdictionStats.riskDistribution).map(([level, count]) => (
                      <div key={level} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getRiskLevelColor(level as RiskLevel)}`}>
                            {level === 'CRITICAL' ? 'SPECIALIZED' : level === 'HIGH' ? 'COMPREHENSIVE' : level === 'MEDIUM' ? 'INTERMEDIATE' : 'BASIC'}
                          </span>
                        </div>
                        <span className="text-white font-semibold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Legal Service Types Distribution */}
                <div>
                  <h4 className="text-md font-semibold text-white mb-2">Legal Service Types</h4>
                  <div className="space-y-2">
                    {Object.entries(jurisdictionStats.fraudTypeDistribution).map(([type, count]) => (
                      <div key={type} className="flex items-center justify-between">
                        <span className="text-gray-300 text-sm">
                          {type === 'ATM' ? 'Courts' : 
                           type === 'UPI' ? 'Legal Aid Centers' : 
                           type === 'CARD' ? 'Police Stations' : 
                           type === 'NET_BANKING' ? 'Legal Documentation' : 
                           type.replace('_', ' ')}
                        </span>
                        <span className="text-white font-semibold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Service Demand Analysis */}
                <div>
                  <h4 className="text-md font-semibold text-white mb-2">Service Demand Analysis</h4>
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400">Demand Trend:</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        jurisdictionStats.trendAnalysis.direction === 'INCREASING' ? 'text-green-400 bg-green-500/20' :
                        jurisdictionStats.trendAnalysis.direction === 'DECREASING' ? 'text-yellow-400 bg-yellow-500/20' :
                        'text-blue-400 bg-blue-500/20'
                      }`}>
                        {jurisdictionStats.trendAnalysis.direction === 'INCREASING' ? 'GROWING' :
                         jurisdictionStats.trendAnalysis.direction === 'DECREASING' ? 'DECLINING' : 'STABLE'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Change:</span>
                      <span className="text-white">
                        {jurisdictionStats.trendAnalysis.changePercentage > 0 ? '+' : ''}
                        {jurisdictionStats.trendAnalysis.changePercentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Over {jurisdictionStats.trendAnalysis.timeframe}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Legal Service Centers List */}
            {jurisdictionHotspots.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-white mb-3">
                  Active Legal Service Centers ({jurisdictionHotspots.length})
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-64 overflow-y-auto">
                  {jurisdictionHotspots.slice(0, 12).map((hotspot) => (
                    <div key={hotspot.id} className="bg-slate-900/50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-white truncate">
                          {hotspot.name}
                        </h4>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getRiskLevelColor(hotspot.riskLevel)}`}>
                          {hotspot.riskLevel === 'CRITICAL' ? 'SPECIALIZED' : 
                           hotspot.riskLevel === 'HIGH' ? 'COMPREHENSIVE' : 
                           hotspot.riskLevel === 'MEDIUM' ? 'INTERMEDIATE' : 'BASIC'}
                        </span>
                      </div>
                      
                      <div className="space-y-1 text-xs text-gray-400">
                        <div>Cases Handled: {hotspot.incidentCount}</div>
                        <div>Capacity: {formatNumber(hotspot.totalAmount)}</div>
                        <div>Service Type: {
                          hotspot.dominantFraudType === 'ATM' ? 'Court Services' :
                          hotspot.dominantFraudType === 'UPI' ? 'Legal Aid' :
                          hotspot.dominantFraudType === 'CARD' ? 'Police Services' :
                          hotspot.dominantFraudType === 'NET_BANKING' ? 'Documentation' :
                          hotspot.dominantFraudType
                        }</div>
                        <div className="mt-2 pt-1 border-t border-gray-600">
                          <div>📞 Contact: Available</div>
                          <div>🕒 Hours: 9 AM - 5 PM</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {jurisdictionHotspots.length > 12 && (
                  <div className="text-center mt-4">
                    <span className="text-gray-400 text-sm">
                      And {jurisdictionHotspots.length - 12} more service centers...
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-700 p-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                Data as of {new Date().toLocaleDateString()}
              </div>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JurisdictionDetailsModal;