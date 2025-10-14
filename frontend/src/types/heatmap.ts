// Heatmap configuration and types for enhanced map features

export interface HeatmapConfig {
  radius: number;
  blur: number;
  maxZoom: number;
  gradient: Record<number, string>;
  intensityCalculation: 'count' | 'amount' | 'severity';
  minOpacity?: number;
  maxOpacity?: number;
}

export interface HeatmapPoint {
  latitude: number;
  longitude: number;
  intensity: number;
}

export interface HeatmapData {
  points: HeatmapPoint[];
  config: HeatmapConfig;
  lastUpdated: Date;
}

export const DEFAULT_HEATMAP_CONFIG: HeatmapConfig = {
  radius: 25,
  blur: 15,
  maxZoom: 18,
  intensityCalculation: 'severity',
  minOpacity: 0.1,
  maxOpacity: 0.8,
  gradient: {
    0.0: '#22c55e', // green-500 - low risk
    0.3: '#eab308', // yellow-500 - medium-low risk
    0.6: '#f59e0b', // amber-500 - medium-high risk
    0.8: '#f97316', // orange-500 - high risk
    1.0: '#ef4444'  // red-500 - critical risk
  }
};

export const CYBERSECURITY_HEATMAP_CONFIG: HeatmapConfig = {
  radius: 30,
  blur: 20,
  maxZoom: 18,
  intensityCalculation: 'severity',
  minOpacity: 0.2,
  maxOpacity: 0.9,
  gradient: {
    0.0: '#10b981', // emerald-500 - safe
    0.2: '#22c55e', // green-500 - low risk
    0.4: '#eab308', // yellow-500 - medium risk
    0.6: '#f59e0b', // amber-500 - elevated risk
    0.8: '#f97316', // orange-500 - high risk
    1.0: '#dc2626'  // red-600 - critical risk
  }
};