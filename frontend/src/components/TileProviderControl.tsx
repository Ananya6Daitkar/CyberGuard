'use client';

import { useState } from 'react';
import { TileProviderName } from '@/types/tileProvider';
import { TILE_PROVIDERS } from '@/lib/tileProviderConfig';

interface TileProviderControlProps {
  currentProvider: TileProviderName;
  failedProviders: TileProviderName[];
  onProviderChange: (provider: TileProviderName) => void;
  onResetFailed: () => void;
  className?: string;
}

export const TileProviderControl: React.FC<TileProviderControlProps> = ({
  currentProvider,
  failedProviders,
  onProviderChange,
  onResetFailed,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getProviderStatus = (provider: TileProviderName) => {
    if (provider === currentProvider) return 'current';
    if (failedProviders.includes(provider)) return 'failed';
    return 'available';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'current': return 'text-green-400 bg-green-500/20';
      case 'failed': return 'text-red-400 bg-red-500/20';
      case 'available': return 'text-gray-400 bg-gray-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'current': return '✓';
      case 'failed': return '✗';
      case 'available': return '○';
      default: return '○';
    }
  };

  return (
    <div className={`bg-slate-800/95 border border-cyan-500/30 rounded-lg backdrop-blur-sm shadow-lg shadow-cyan-500/20 ${className}`}>
      {/* Header - Always Visible */}
      <div 
        className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-700/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          <span className="text-cyan-400 font-semibold text-sm">Tile Provider</span>
          <span className="text-xs text-gray-400">({currentProvider})</span>
        </div>
        <div className="flex items-center space-x-2">
          {failedProviders.length > 0 && (
            <span className="text-red-400 text-xs">
              {failedProviders.length} failed
            </span>
          )}
          <svg 
            className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="border-t border-gray-700 p-3 space-y-2">
          {/* Provider list */}
          <div className="space-y-1">
            {Object.keys(TILE_PROVIDERS).map((provider) => {
              const providerKey = provider as TileProviderName;
              const config = TILE_PROVIDERS[providerKey];
              const status = getProviderStatus(providerKey);
              
              return (
                <div
                  key={provider}
                  className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                    status === 'current' 
                      ? 'bg-green-500/10 border border-green-500/30' 
                      : status === 'failed'
                      ? 'bg-red-500/10 border border-red-500/30 opacity-60'
                      : 'hover:bg-slate-700/50 border border-transparent'
                  }`}
                  onClick={() => {
                    if (status !== 'current') {
                      onProviderChange(providerKey);
                    }
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <span className={`text-xs px-2 py-1 rounded ${getStatusColor(status)}`}>
                      {getStatusIcon(status)}
                    </span>
                    <div>
                      <div className="text-sm text-gray-300">{config.name}</div>
                      <div className="text-xs text-gray-500">
                        Priority: {config.fallbackPriority}
                      </div>
                    </div>
                  </div>
                  
                  {status === 'current' && (
                    <span className="text-xs text-green-400 font-medium">Active</span>
                  )}
                  
                  {status === 'failed' && (
                    <span className="text-xs text-red-400">Failed</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex space-x-2 pt-2 border-t border-gray-700">
            {failedProviders.length > 0 && (
              <button
                onClick={onResetFailed}
                className="flex-1 px-3 py-2 text-xs bg-amber-600/20 text-amber-400 border border-amber-500/30 rounded hover:bg-amber-600/30 transition-colors"
              >
                Reset Failed
              </button>
            )}
            <button
              onClick={() => setIsExpanded(false)}
              className="px-3 py-2 text-xs text-gray-400 hover:text-gray-300 transition-colors"
            >
              Close
            </button>
          </div>

          {/* Help text */}
          <div className="text-xs text-gray-500 pt-2 border-t border-gray-700">
            Providers are tried in priority order when failures occur.
            {failedProviders.length > 0 && (
              <div className="mt-1 text-amber-400">
                Some providers have failed. Try "Reset Failed" to retry them.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};