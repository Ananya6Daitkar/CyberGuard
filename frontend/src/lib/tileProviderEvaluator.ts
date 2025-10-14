import { TileProviderName } from '@/types/tileProvider';
import { TILE_PROVIDERS } from './tileProviderConfig';

export interface TileProviderPerformance {
  provider: TileProviderName;
  loadTime: number;
  successRate: number;
  errorCount: number;
  totalRequests: number;
  lastUpdated: Date;
  score: number; // Calculated performance score
}

export interface ProviderEvaluationResult {
  recommendedProvider: TileProviderName;
  reason: string;
  performanceData: TileProviderPerformance[];
  shouldSwitch: boolean;
}

// Performance scoring weights
const PERFORMANCE_WEIGHTS = {
  successRate: 0.5,    // 50% weight on success rate
  loadTime: 0.3,       // 30% weight on load time
  reliability: 0.2     // 20% weight on overall reliability
};

// Performance thresholds
const PERFORMANCE_THRESHOLDS = {
  minSuccessRate: 85,     // Minimum 85% success rate
  maxLoadTime: 3000,      // Maximum 3 seconds average load time
  minRequests: 10,        // Minimum requests before evaluation
  switchThreshold: 20     // Switch if current provider scores 20+ points lower
};

/**
 * Calculate performance score for a tile provider
 */
export const calculatePerformanceScore = (metrics: TileProviderPerformance): number => {
  // Success rate score (0-100)
  const successScore = Math.min(metrics.successRate, 100);
  
  // Load time score (inverse relationship - lower is better)
  // Score decreases as load time increases beyond 1 second
  const loadTimeScore = Math.max(0, 100 - Math.max(0, (metrics.loadTime - 1000) / 50));
  
  // Reliability score based on error rate and total requests
  const errorRate = (metrics.errorCount / Math.max(metrics.totalRequests, 1)) * 100;
  const reliabilityScore = Math.max(0, 100 - errorRate);
  
  // Calculate weighted score
  const score = (
    successScore * PERFORMANCE_WEIGHTS.successRate +
    loadTimeScore * PERFORMANCE_WEIGHTS.loadTime +
    reliabilityScore * PERFORMANCE_WEIGHTS.reliability
  );
  
  return Math.round(score * 100) / 100; // Round to 2 decimal places
};

/**
 * Evaluate tile provider performance and recommend best option
 */
export const evaluateTileProviders = (
  performanceData: Record<TileProviderName, TileProviderPerformance>,
  currentProvider: TileProviderName,
  failedProviders: TileProviderName[] = []
): ProviderEvaluationResult => {
  
  // Filter out failed providers and calculate scores
  const availableProviders = Object.keys(TILE_PROVIDERS)
    .filter(provider => !failedProviders.includes(provider as TileProviderName))
    .map(provider => {
      const providerKey = provider as TileProviderName;
      const metrics = performanceData[providerKey];
      
      if (!metrics || metrics.totalRequests < PERFORMANCE_THRESHOLDS.minRequests) {
        // Not enough data - use fallback priority as score
        return {
          ...metrics,
          provider: providerKey,
          score: 100 - TILE_PROVIDERS[providerKey].fallbackPriority * 10
        } as TileProviderPerformance;
      }
      
      return {
        ...metrics,
        score: calculatePerformanceScore(metrics)
      };
    })
    .sort((a, b) => b.score - a.score); // Sort by score descending

  if (availableProviders.length === 0) {
    return {
      recommendedProvider: currentProvider,
      reason: 'No available providers',
      performanceData: [],
      shouldSwitch: false
    };
  }

  const bestProvider = availableProviders[0];
  const currentMetrics = performanceData[currentProvider];
  const currentScore = currentMetrics ? calculatePerformanceScore(currentMetrics) : 0;

  // Determine if we should switch
  let shouldSwitch = false;
  let reason = `${bestProvider.provider} has the best performance score (${bestProvider.score})`;

  // Check if current provider is performing poorly
  if (currentMetrics && currentMetrics.totalRequests >= PERFORMANCE_THRESHOLDS.minRequests) {
    const scoreDifference = bestProvider.score - currentScore;
    
    if (currentMetrics.successRate < PERFORMANCE_THRESHOLDS.minSuccessRate) {
      shouldSwitch = true;
      reason = `Current provider ${currentProvider} has low success rate (${currentMetrics.successRate.toFixed(1)}%)`;
    } else if (currentMetrics.loadTime > PERFORMANCE_THRESHOLDS.maxLoadTime) {
      shouldSwitch = true;
      reason = `Current provider ${currentProvider} has high load time (${currentMetrics.loadTime}ms)`;
    } else if (scoreDifference > PERFORMANCE_THRESHOLDS.switchThreshold) {
      shouldSwitch = true;
      reason = `${bestProvider.provider} performs significantly better (score difference: ${scoreDifference.toFixed(1)})`;
    }
  } else if (bestProvider.provider !== currentProvider) {
    // Not enough data for current provider, switch to best available
    shouldSwitch = true;
    reason = `Switching to ${bestProvider.provider} (insufficient data for current provider)`;
  }

  return {
    recommendedProvider: bestProvider.provider,
    reason,
    performanceData: availableProviders,
    shouldSwitch
  };
};

/**
 * Get provider quality assessment for dark theme compatibility
 */
export const assessDarkThemeCompatibility = (provider: TileProviderName): {
  score: number;
  description: string;
} => {
  const assessments = {
    'cartodb-dark': {
      score: 95,
      description: 'Excellent - Specifically designed for dark themes'
    },
    'cartodb-dark-matter': {
      score: 90,
      description: 'Excellent - Clean dark theme without labels'
    },
    'stamen-toner': {
      score: 80,
      description: 'Good - High contrast black and white design'
    },
    'mapbox': {
      score: 85,
      description: 'Very Good - Professional dark theme (requires token)'
    },
    'osm': {
      score: 30,
      description: 'Poor - Light theme, not suitable for cybersecurity dashboard'
    }
  };

  return assessments[provider] || {
    score: 50,
    description: 'Unknown compatibility'
  };
};

/**
 * Generate performance report for debugging
 */
export const generatePerformanceReport = (
  performanceData: Record<TileProviderName, TileProviderPerformance>,
  currentProvider: TileProviderName
): string => {
  const report = ['=== Tile Provider Performance Report ===\n'];
  
  report.push(`Current Provider: ${currentProvider}\n`);
  
  Object.entries(performanceData).forEach(([provider, metrics]) => {
    const darkTheme = assessDarkThemeCompatibility(provider as TileProviderName);
    report.push(`\n${provider.toUpperCase()}:`);
    report.push(`  Performance Score: ${metrics.score || 'N/A'}`);
    report.push(`  Success Rate: ${metrics.successRate.toFixed(1)}%`);
    report.push(`  Average Load Time: ${metrics.loadTime}ms`);
    report.push(`  Total Requests: ${metrics.totalRequests}`);
    report.push(`  Error Count: ${metrics.errorCount}`);
    report.push(`  Dark Theme Score: ${darkTheme.score}/100 - ${darkTheme.description}`);
    report.push(`  Last Updated: ${metrics.lastUpdated.toLocaleString()}`);
  });
  
  const evaluation = evaluateTileProviders(performanceData, currentProvider);
  report.push(`\n=== RECOMMENDATION ===`);
  report.push(`Recommended Provider: ${evaluation.recommendedProvider}`);
  report.push(`Should Switch: ${evaluation.shouldSwitch ? 'YES' : 'NO'}`);
  report.push(`Reason: ${evaluation.reason}`);
  
  return report.join('\n');
};