'use client';

import { useState, useEffect, useMemo } from 'react';
import { JurisdictionType, BoundaryDisplayMode, LegalMapConfig, JurisdictionStatistics } from '@/types/legal';

export interface JurisdictionControlState {
  stateBoundaries: boolean;
  districtBoundaries: boolean;
  courtJurisdictions: boolean;
  hotspotMarkers: boolean;
  hotspotClusters: boolean;
  hotspotHeatmap: boolean;
}

interface JurisdictionControlPanelProps {
  config: LegalMapConfig;
  onConfigChange: (config: Partial<LegalMapConfig>) => void;
  jurisdictionStats: JurisdictionStatistics[];
  selectedJurisdiction?: string;
  onJurisdictionFilter: (jurisdictionId: string | null) => void;
  className?: string;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

const boundaryLayerConfig = {
  stateBoundaries: {
    label: 'State Boundaries',
    icon: '🗺️',
    description: 'State-level administrative boundaries',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/30'
  },
  districtBoundaries: {
    label: 'District Boundaries',
    icon: '📍',
    description: 'District-level administrative boundaries',
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30'
  },
  courtJurisdictions: {
    label: 'Court Jurisdictions',
    icon: '⚖️',
    description: 'Legal court jurisdiction boundaries',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500/30'
  }
};

const hotspotDisplayConfig = {
  hotspotMarkers: {
    label: 'Hotspot Markers',
    icon: '📌',
    description: 'Individual hotspot point markers',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30'
  },
  hotspotClusters: {
    label: 'Hotspot Clusters',
    icon: '🔗',
    description: 'Clustered hotspot groups',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
    borderColor: 'border-orange-500/30'
  },
  hotspotHeatmap: {
    label: 'Hotspot Heatmap',
    icon: '🔥',
    description: 'Heat intensity map of hotspots',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500/30'
  }
};

export const JurisdictionControlPanel: React.FC<JurisdictionControlPanelProps> = ({
  config,
  onConfigChange,
  jurisdictionStats,
  selectedJurisdiction,
  onJurisdictionFilter,
  className = '',
  position = 'top-right',
  collapsible = true,
  defaultCollapsed = false
}) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [isMobile, setIsMobile] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'layers' | 'jurisdictions' | 'stats'>('layers');

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Auto-collapse on mobile
  useEffect(() => {
    if (isMobile && !isCollapsed) {
      setIsCollapsed(true);
    }
  }, [isMobile]);

  // Filter jurisdictions based on search term
  const filteredJurisdictions = useMemo(() => {
    if (!searchTerm) return jurisdictionStats;
    
    return jurisdictionStats.filter(jurisdiction =>
      jurisdiction.jurisdictionName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      jurisdiction.jurisdictionType.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [jurisdictionStats, searchTerm]);

  const getPositionClasses = () => {
    const baseClasses = 'fixed z-[1000]';
    switch (position) {
      case 'top-left':
        return `${baseClasses} top-4 left-4`;
      case 'top-right':
        return `${baseClasses} top-4 right-4`;
      case 'bottom-left':
        return `${baseClasses} bottom-4 left-4`;
      case 'bottom-right':
        return `${baseClasses} bottom-4 right-4`;
      default:
        return `${baseClasses} top-4 right-4`;
    }
  };

  const handleLayerToggle = (layer: keyof JurisdictionControlState) => {
    const newEnabledLayers = {
      ...config.enabledLayers,
      [layer]: !config.enabledLayers[layer]
    };
    onConfigChange({ enabledLayers: newEnabledLayers });
  };

  const handleBoundaryTypeChange = (boundaryType: JurisdictionType) => {
    onConfigChange({ defaultBoundaryType: boundaryType });
  };

  const getActiveLayersCount = () => {
    return Object.values(config.enabledLayers).filter(Boolean).length;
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

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
      case 'low':
        return 'text-green-400 bg-green-500/20';
      case 'medium':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'high':
        return 'text-orange-400 bg-orange-500/20';
      case 'critical':
        return 'text-red-400 bg-red-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  return (
    <div className={`${getPositionClasses()} ${className}`}>
      <div className="bg-slate-800/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg shadow-lg shadow-cyan-500/20 min-w-[320px] max-w-[380px]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse"></div>
            <h3 className="text-sm font-semibold text-cyan-400">Jurisdiction Control</h3>
            <span className="px-2 py-1 text-xs bg-cyan-500/20 text-cyan-300 rounded-full">
              {getActiveLayersCount()}/{Object.keys(config.enabledLayers).length}
            </span>
          </div>
          
          {collapsible && (
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="text-gray-400 hover:text-cyan-400 transition-colors p-1 rounded hover:bg-slate-700/50"
              aria-label={isCollapsed ? 'Expand jurisdiction controls' : 'Collapse jurisdiction controls'}
            >
              {isCollapsed ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              )}
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        {!isCollapsed && (
          <div className="flex border-b border-gray-700">
            {[
              { key: 'layers', label: 'Layers', icon: '🗂️' },
              { key: 'jurisdictions', label: 'Filter', icon: '🔍' },
              { key: 'stats', label: 'Stats', icon: '📊' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-xs font-medium transition-colors ${
                  activeTab === tab.key
                    ? 'text-cyan-400 bg-cyan-500/10 border-b-2 border-cyan-500'
                    : 'text-gray-400 hover:text-gray-300 hover:bg-slate-700/30'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Content */}
        {!isCollapsed && (
          <div className="p-3 space-y-3 max-h-[60vh] overflow-y-auto">
            {/* Layers Tab */}
            {activeTab === 'layers' && (
              <div className="space-y-3">
                {/* Boundary Type Selector */}
                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide px-1">
                    Default Boundary Type
                  </h4>
                  <div className="grid grid-cols-3 gap-1">
                    {Object.values(JurisdictionType).map((type) => (
                      <button
                        key={type}
                        onClick={() => handleBoundaryTypeChange(type)}
                        className={`px-2 py-1 text-xs rounded-lg border transition-all ${
                          config.defaultBoundaryType === type
                            ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                            : 'bg-slate-700/50 border-gray-600 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Boundary Layers */}
                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide px-1">
                    Boundary Layers
                  </h4>
                  
                  {(['stateBoundaries', 'districtBoundaries', 'courtJurisdictions'] as const).map((layer) => {
                    const layerConfig = boundaryLayerConfig[layer];
                    const isActive = config.enabledLayers[layer];
                    
                    return (
                      <div
                        key={layer}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:bg-slate-700/30 ${
                          isActive 
                            ? `${layerConfig.bgColor} ${layerConfig.borderColor} shadow-sm` 
                            : 'bg-slate-900/50 border-gray-600 hover:border-gray-500'
                        }`}
                        onClick={() => handleLayerToggle(layer)}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">{layerConfig.icon}</span>
                          <div>
                            <div className={`text-sm font-medium ${isActive ? layerConfig.color : 'text-gray-300'}`}>
                              {layerConfig.label}
                            </div>
                            <div className="text-xs text-gray-400">
                              {layerConfig.description}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <div
                            className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                              isActive
                                ? `${layerConfig.borderColor.replace('/30', '')} bg-current`
                                : 'border-gray-500'
                            }`}
                          >
                            {isActive && (
                              <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Hotspot Display Modes */}
                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide px-1">
                    Hotspot Display
                  </h4>
                  
                  {(['hotspotMarkers', 'hotspotClusters', 'hotspotHeatmap'] as const).map((layer) => {
                    const displayConfig = hotspotDisplayConfig[layer];
                    const isActive = config.enabledLayers[layer];
                    
                    return (
                      <div
                        key={layer}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:bg-slate-700/30 ${
                          isActive 
                            ? `${displayConfig.bgColor} ${displayConfig.borderColor} shadow-sm` 
                            : 'bg-slate-900/50 border-gray-600 hover:border-gray-500'
                        }`}
                        onClick={() => handleLayerToggle(layer)}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">{displayConfig.icon}</span>
                          <div>
                            <div className={`text-sm font-medium ${isActive ? displayConfig.color : 'text-gray-300'}`}>
                              {displayConfig.label}
                            </div>
                            <div className="text-xs text-gray-400">
                              {displayConfig.description}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <div
                            className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${        
                      isActive
                                ? `${displayConfig.borderColor.replace('/30', '')} bg-current`
                                : 'border-gray-500'
                            }`}
                          >
                            {isActive && (
                              <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};