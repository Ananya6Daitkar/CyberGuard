'use client';

import { useState } from 'react';
import { TileProviderName } from '@/types/tileProvider';
import { LayerControlState } from './LayerControlPanel';

interface FloatingMapControlsProps {
  // Layer controls
  layerState: LayerControlState;
  onLayerToggle: (layer: keyof LayerControlState, enabled: boolean) => void;
  
  // Tile provider controls
  currentProvider: TileProviderName;
  failedProviders: TileProviderName[];
  onProviderChange: (provider: TileProviderName) => void;
  
  // Position
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export const FloatingMapControls: React.FC<FloatingMapControlsProps> = ({
  layerState,
  onLayerToggle,
  currentProvider,
  failedProviders,
  onProviderChange,
  position = 'top-right'
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'layers' | 'tiles'>('layers');

  const getPositionClasses = () => {
    const baseClasses = 'fixed z-[1001]';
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

  const getActiveLayersCount = () => {
    return Object.values(layerState).filter(Boolean).length;
  };

  const layerConfig = {
    heatmap: { label: 'Heatmap', icon: '🔥', color: 'text-red-400' },
    fraudMarkers: { label: 'Markers', icon: '📍', color: 'text-amber-400' },
    hotspots: { label: 'Hotspots', icon: '⚠️', color: 'text-orange-400' },
    pythonHotspots: { label: 'AI Predictions', icon: '🤖', color: 'text-purple-400' },
    scatteredHotspots: { label: 'Scattered Points', icon: '💥', color: 'text-pink-400' },
    banks: { label: 'Banks', icon: '🏦', color: 'text-green-400' },
    policeStations: { label: 'Police', icon: '🚔', color: 'text-blue-400' },
    atms: { label: 'ATMs', icon: '🏧', color: 'text-cyan-400' }
  };

  const tileProviders = {
    'cartodb-dark': { name: 'CartoDB Dark', icon: '🌙' },
    'cartodb-dark-matter': { name: 'Dark Matter', icon: '🌑' },
    'stamen-toner': { name: 'Toner Dark', icon: '🖤' },
    'mapbox': { name: 'Mapbox Dark', icon: '📦' },
    'osm': { name: 'OpenStreetMap', icon: '🗺️' }
  };

  return (
    <div className={getPositionClasses()}>
      {/* Floating Action Button */}
      <div className="relative">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`
            w-16 h-16 rounded-full shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95
            ${isExpanded 
              ? 'bg-gradient-to-br from-cyan-500 to-cyan-600 shadow-cyan-500/60' 
              : 'bg-gradient-to-br from-slate-800 to-slate-700 border-2 border-cyan-500/60 shadow-cyan-500/30'
            }
            backdrop-blur-sm flex items-center justify-center group relative overflow-hidden
          `}
        >
          <div className="relative">
            {isExpanded ? (
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <>
                <svg className="w-6 h-6 text-cyan-400 group-hover:text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-cyan-500 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-white">{getActiveLayersCount()}</span>
                </div>
              </>
            )}
          </div>
        </button>

        {/* Expanded Panel */}
        {isExpanded && (
          <div className="absolute top-20 right-0 w-80 bg-slate-800/98 backdrop-blur-md border border-cyan-500/40 rounded-xl shadow-2xl shadow-cyan-500/25 animate-in slide-in-from-top-2 duration-300">
            {/* Tabs */}
            <div className="flex border-b border-gray-700">
              <button
                onClick={() => setActiveTab('layers')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'layers'
                    ? 'text-cyan-400 border-b-2 border-cyan-500 bg-cyan-500/10'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <span>🗂️</span>
                  <span>Layers</span>
                  <span className="px-1.5 py-0.5 text-xs bg-cyan-500/20 text-cyan-300 rounded">
                    {getActiveLayersCount()}
                  </span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('tiles')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'tiles'
                    ? 'text-cyan-400 border-b-2 border-cyan-500 bg-cyan-500/10'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <span>🗺️</span>
                  <span>Map Style</span>
                </div>
              </button>
            </div>

            {/* Content */}
            <div className="p-4 max-h-96 overflow-y-auto">
              {activeTab === 'layers' ? (
                <div className="space-y-3">
                  {/* Quick Actions */}
                  <div className="flex space-x-2 mb-4">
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

                  {/* Layer Toggles */}
                  {Object.entries(layerConfig).map(([key, config]) => {
                    const layer = key as keyof LayerControlState;
                    const isActive = layerState[layer];
                    
                    return (
                      <div
                        key={key}
                        onClick={() => onLayerToggle(layer, !isActive)}
                        className={`
                          flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200
                          ${isActive 
                            ? 'bg-slate-700/50 border-cyan-500/50 shadow-sm' 
                            : 'bg-slate-900/50 border-gray-600 hover:border-gray-500 hover:bg-slate-700/30'
                          }
                        `}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">{config.icon}</span>
                          <span className={`text-sm font-medium ${isActive ? config.color : 'text-gray-300'}`}>
                            {config.label}
                          </span>
                        </div>
                        
                        <div className={`
                          w-5 h-5 rounded border-2 flex items-center justify-center transition-all
                          ${isActive ? 'border-cyan-500 bg-cyan-500' : 'border-gray-500'}
                        `}>
                          {isActive && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-sm text-gray-400 mb-3">
                    Current: <span className="text-cyan-400 font-medium">{tileProviders[currentProvider]?.name}</span>
                  </div>
                  
                  {Object.entries(tileProviders).map(([key, provider]) => {
                    const providerKey = key as TileProviderName;
                    const isCurrent = providerKey === currentProvider;
                    const isFailed = failedProviders.includes(providerKey);
                    
                    return (
                      <div
                        key={key}
                        onClick={() => !isCurrent && onProviderChange(providerKey)}
                        className={`
                          flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200
                          ${isCurrent 
                            ? 'bg-cyan-500/20 border-cyan-500/50 cursor-default' 
                            : isFailed
                              ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20'
                              : 'bg-slate-900/50 border-gray-600 hover:border-gray-500 hover:bg-slate-700/30'
                          }
                        `}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">{provider.icon}</span>
                          <span className={`text-sm font-medium ${
                            isCurrent ? 'text-cyan-400' : isFailed ? 'text-red-400' : 'text-gray-300'
                          }`}>
                            {provider.name}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {isCurrent && (
                            <span className="text-green-400">✓</span>
                          )}
                          {isFailed && (
                            <span className="text-red-400">✗</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FloatingMapControls;