'use client';

import { useState, useEffect } from 'react';

export interface LayerControlState {
  heatmap: boolean;
  legalServiceMarkers: boolean;
  hotspots: boolean;
  pythonHotspots: boolean;
  scatteredHotspots: boolean;
  banks: boolean;
  policeStations: boolean;
  atms: boolean;
  userLocation?: boolean;
}

interface LayerControlPanelProps {
  layerState: LayerControlState;
  onLayerToggle: (layer: keyof LayerControlState, enabled: boolean) => void;
  className?: string;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

const layerConfig = {
  heatmap: {
    label: 'Legal Services Heatmap',
    icon: '🔥',
    description: 'Heat intensity map of legal service density',
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30'
  },
  legalServiceMarkers: {
    label: 'Legal Service Markers',
    icon: '⚖️',
    description: 'Individual legal service locations',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/20',
    borderColor: 'border-amber-500/30'
  },
  hotspots: {
    label: 'Service Hotspots',
    icon: '⚠️',
    description: 'High-density legal service areas',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
    borderColor: 'border-orange-500/30'
  },
  pythonHotspots: {
    label: 'ML Predictions',
    icon: '🤖',
    description: 'AI-predicted legal service demand areas',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500/30'
  },
  scatteredHotspots: {
    label: 'Scattered Points',
    icon: '💥',
    description: 'Individual legal service points',
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/20',
    borderColor: 'border-pink-500/30'
  },
  banks: {
    label: 'Banks',
    icon: '🏦',
    description: 'Bank locations with contact info',
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30'
  },
  policeStations: {
    label: 'Police Stations',
    icon: '🚔',
    description: 'Police stations with emergency contacts',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/30'
  },
  atms: {
    label: 'ATMs',
    icon: '🏧',
    description: 'ATM locations with operational status',
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/20',
    borderColor: 'border-cyan-500/30'
  }
};

export const LayerControlPanel: React.FC<LayerControlPanelProps> = ({
  layerState,
  onLayerToggle,
  className = '',
  position = 'top-right',
  collapsible = true,
  defaultCollapsed = false
}) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [isMobile, setIsMobile] = useState(false);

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

  const handleToggle = (layer: keyof LayerControlState) => {
    onLayerToggle(layer, !layerState[layer]);
  };

  const getActiveLayersCount = () => {
    return Object.values(layerState).filter(Boolean).length;
  };

  return (
    <div className={`${getPositionClasses()} ${className}`}>
      <div className="bg-slate-800/95 backdrop-blur-sm border border-cyan-500/30 rounded-lg shadow-lg shadow-cyan-500/20 min-w-[280px] max-w-[320px]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse"></div>
            <h3 className="text-sm font-semibold text-cyan-400">Map Layers</h3>
            <span className="px-2 py-1 text-xs bg-cyan-500/20 text-cyan-300 rounded-full">
              {getActiveLayersCount()}/{Object.keys(layerState).length}
            </span>
          </div>
          
          {collapsible && (
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="text-gray-400 hover:text-cyan-400 transition-colors p-1 rounded hover:bg-slate-700/50"
              aria-label={isCollapsed ? 'Expand layer controls' : 'Collapse layer controls'}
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

        {/* Layer Controls */}
        {!isCollapsed && (
          <div className="p-3 space-y-2 max-h-[60vh] overflow-y-auto">
            {/* Legal Services Data Layers */}
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide px-1">
                Legal Services Data
              </h4>
              
              {(['heatmap', 'legalServiceMarkers', 'hotspots', 'pythonHotspots', 'scatteredHotspots'] as const).map((layer) => {
                const config = layerConfig[layer];
                const isActive = layerState[layer];
                
                return (
                  <div
                    key={layer}
                    className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:bg-slate-700/30 ${
                      isActive 
                        ? `${config.bgColor} ${config.borderColor} shadow-sm` 
                        : 'bg-slate-900/50 border-gray-600 hover:border-gray-500'
                    }`}
                    onClick={() => handleToggle(layer)}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{config.icon}</span>
                      <div>
                        <div className={`text-sm font-medium ${isActive ? config.color : 'text-gray-300'}`}>
                          {config.label}
                        </div>
                        <div className="text-xs text-gray-400">
                          {config.description}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                          isActive
                            ? `${config.borderColor.replace('/30', '')} bg-current`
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

            {/* POI Layers */}
            <div className="space-y-2 pt-2 border-t border-gray-700">
              <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide px-1">
                Points of Interest
              </h4>
              
              {(['banks', 'policeStations', 'atms'] as const).map((layer) => {
                const config = layerConfig[layer];
                const isActive = layerState[layer];
                
                return (
                  <div
                    key={layer}
                    className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:bg-slate-700/30 ${
                      isActive 
                        ? `${config.bgColor} ${config.borderColor} shadow-sm` 
                        : 'bg-slate-900/50 border-gray-600 hover:border-gray-500'
                    }`}
                    onClick={() => handleToggle(layer)}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{config.icon}</span>
                      <div>
                        <div className={`text-sm font-medium ${isActive ? config.color : 'text-gray-300'}`}>
                          {config.label}
                        </div>
                        <div className="text-xs text-gray-400">
                          {config.description}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                          isActive
                            ? `${config.borderColor.replace('/30', '')} bg-current`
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

            {/* Quick Actions */}
            <div className="pt-3 border-t border-gray-700">
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    Object.keys(layerState).forEach(layer => {
                      onLayerToggle(layer as keyof LayerControlState, true);
                    });
                  }}
                  className="flex-1 px-3 py-2 text-xs bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors font-medium"
                >
                  Show All
                </button>
                <button
                  onClick={() => {
                    Object.keys(layerState).forEach(layer => {
                      onLayerToggle(layer as keyof LayerControlState, false);
                    });
                  }}
                  className="flex-1 px-3 py-2 text-xs bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium"
                >
                  Hide All
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Collapsed State */}
        {isCollapsed && (
          <div className="p-3">
            <div className="flex items-center justify-center space-x-2 text-gray-400">
              <span className="text-sm">Layers</span>
              <span className="px-2 py-1 text-xs bg-cyan-500/20 text-cyan-300 rounded-full">
                {getActiveLayersCount()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LayerControlPanel;