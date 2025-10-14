import React, { useState, useCallback } from 'react';
import { HeatmapConfig, DEFAULT_HEATMAP_CONFIG, CYBERSECURITY_HEATMAP_CONFIG } from '@/types/heatmap';

interface HeatmapControllerProps {
  config: HeatmapConfig;
  onConfigChange: (config: HeatmapConfig) => void;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  className?: string;
}

export const HeatmapController: React.FC<HeatmapControllerProps> = ({
  config,
  onConfigChange,
  enabled,
  onToggle,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleConfigUpdate = useCallback((updates: Partial<HeatmapConfig>) => {
    onConfigChange({ ...config, ...updates });
  }, [config, onConfigChange]);

  const handlePresetChange = useCallback((preset: 'default' | 'cybersecurity') => {
    const presetConfig = preset === 'cybersecurity' ? CYBERSECURITY_HEATMAP_CONFIG : DEFAULT_HEATMAP_CONFIG;
    onConfigChange(presetConfig);
  }, [onConfigChange]);

  return (
    <div className={`bg-slate-800/90 backdrop-blur-sm rounded-lg border border-slate-700 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-slate-700">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full"></div>
          <span className="text-sm font-medium text-white">Heatmap</span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-slate-400 hover:text-white transition-colors"
            title="Configure heatmap"
          >
            <svg className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <button
            onClick={() => onToggle(!enabled)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
              enabled ? 'bg-blue-600' : 'bg-slate-600'
            }`}
            title={enabled ? 'Disable heatmap' : 'Enable heatmap'}
          >
            <span
              className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                enabled ? 'translate-x-5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Expanded Controls */}
      {isExpanded && (
        <div className="p-3 space-y-3">
          {/* Preset Selection */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Preset
            </label>
            <select
              value={config === CYBERSECURITY_HEATMAP_CONFIG ? 'cybersecurity' : 'default'}
              onChange={(e) => handlePresetChange(e.target.value as 'default' | 'cybersecurity')}
              className="w-full px-2 py-1 text-xs bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500"
            >
              <option value="default">Default</option>
              <option value="cybersecurity">Cybersecurity</option>
            </select>
          </div>

          {/* Intensity Calculation */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Intensity Based On
            </label>
            <select
              value={config.intensityCalculation}
              onChange={(e) => handleConfigUpdate({ intensityCalculation: e.target.value as 'count' | 'amount' | 'severity' })}
              className="w-full px-2 py-1 text-xs bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500"
            >
              <option value="severity">Severity Level</option>
              <option value="amount">Fraud Amount</option>
              <option value="count">Incident Count</option>
            </select>
          </div>

          {/* Radius Control */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Radius: {config.radius}px
            </label>
            <input
              type="range"
              min="10"
              max="50"
              value={config.radius}
              onChange={(e) => handleConfigUpdate({ radius: parseInt(e.target.value) })}
              className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Blur Control */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Blur: {config.blur}px
            </label>
            <input
              type="range"
              min="5"
              max="30"
              value={config.blur}
              onChange={(e) => handleConfigUpdate({ blur: parseInt(e.target.value) })}
              className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Opacity Controls */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Min Opacity: {Math.round((config.minOpacity || 0.1) * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={config.minOpacity || 0.1}
                onChange={(e) => handleConfigUpdate({ minOpacity: parseFloat(e.target.value) })}
                className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer slider"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Max Opacity: {Math.round((config.maxOpacity || 0.8) * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={config.maxOpacity || 0.8}
                onChange={(e) => handleConfigUpdate({ maxOpacity: parseFloat(e.target.value) })}
                className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer slider"
              />
            </div>
          </div>

          {/* Gradient Preview */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Color Gradient
            </label>
            <div 
              className="w-full h-4 rounded"
              style={{
                background: `linear-gradient(to right, ${Object.values(config.gradient).join(', ')})`
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default HeatmapController;