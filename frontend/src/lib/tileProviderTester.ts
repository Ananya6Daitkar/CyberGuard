import { TileProviderName } from '@/types/tileProvider';
import { TILE_PROVIDERS, getProviderUrl } from './tileProviderConfig';

export interface TileTestResult {
  provider: TileProviderName;
  success: boolean;
  loadTime: number;
  error?: string;
  visualQuality: 'excellent' | 'good' | 'fair' | 'poor';
  darkThemeCompatibility: number; // 0-100
}

export interface TileProviderTestSuite {
  results: TileTestResult[];
  recommendedProvider: TileProviderName;
  summary: string;
}

/**
 * Test a single tile provider by loading a sample tile
 */
export const testTileProvider = async (
  provider: TileProviderName,
  mapboxAccessToken?: string,
  testCoords = { x: 5, y: 3, z: 3 } // Sample tile coordinates for India region
): Promise<TileTestResult> => {
  const startTime = Date.now();
  
  try {
    const config = TILE_PROVIDERS[provider];
    let url = getProviderUrl(provider, mapboxAccessToken);
    
    // Replace tile coordinates in URL
    url = url
      .replace('{z}', testCoords.z.toString())
      .replace('{x}', testCoords.x.toString())
      .replace('{y}', testCoords.y.toString())
      .replace('{r}', '') // Remove retina suffix for testing
      .replace('{s}', config.subdomains ? config.subdomains[0] : 'a');

    // Create a promise that resolves when image loads or rejects on error/timeout
    const loadPromise = new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      const timeout = setTimeout(() => {
        reject(new Error(`Timeout after ${config.timeout || 10000}ms`));
      }, config.timeout || 10000);
      
      img.onload = () => {
        clearTimeout(timeout);
        resolve();
      };
      
      img.onerror = () => {
        clearTimeout(timeout);
        reject(new Error('Failed to load tile image'));
      };
      
      img.src = url;
    });

    await loadPromise;
    const loadTime = Date.now() - startTime;

    // Assess visual quality and dark theme compatibility
    const { visualQuality, darkThemeCompatibility } = assessProviderQuality(provider);

    return {
      provider,
      success: true,
      loadTime,
      visualQuality,
      darkThemeCompatibility
    };

  } catch (error) {
    const loadTime = Date.now() - startTime;
    const { visualQuality, darkThemeCompatibility } = assessProviderQuality(provider);

    return {
      provider,
      success: false,
      loadTime,
      error: error instanceof Error ? error.message : 'Unknown error',
      visualQuality,
      darkThemeCompatibility
    };
  }
};

/**
 * Assess provider quality based on known characteristics
 */
const assessProviderQuality = (provider: TileProviderName): {
  visualQuality: 'excellent' | 'good' | 'fair' | 'poor';
  darkThemeCompatibility: number;
} => {
  const assessments = {
    'cartodb-dark': {
      visualQuality: 'excellent' as const,
      darkThemeCompatibility: 95
    },
    'cartodb-dark-matter': {
      visualQuality: 'excellent' as const,
      darkThemeCompatibility: 90
    },
    'stamen-toner': {
      visualQuality: 'good' as const,
      darkThemeCompatibility: 80
    },
    'mapbox': {
      visualQuality: 'excellent' as const,
      darkThemeCompatibility: 85
    },
    'osm': {
      visualQuality: 'good' as const,
      darkThemeCompatibility: 30
    }
  };

  return assessments[provider] || {
    visualQuality: 'fair' as const,
    darkThemeCompatibility: 50
  };
};

/**
 * Test all available tile providers
 */
export const testAllTileProviders = async (
  mapboxAccessToken?: string
): Promise<TileProviderTestSuite> => {
  const providers = Object.keys(TILE_PROVIDERS) as TileProviderName[];
  const results: TileTestResult[] = [];

  console.log('🧪 Testing tile providers for performance and compatibility...');

  // Test providers in parallel with some delay to avoid overwhelming servers
  for (const provider of providers) {
    try {
      console.log(`Testing ${provider}...`);
      const result = await testTileProvider(provider, mapboxAccessToken);
      results.push(result);
      
      // Small delay between tests
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Failed to test ${provider}:`, error);
      results.push({
        provider,
        success: false,
        loadTime: 0,
        error: 'Test failed',
        visualQuality: 'poor',
        darkThemeCompatibility: 0
      });
    }
  }

  // Analyze results and recommend best provider
  const workingProviders = results.filter(r => r.success);
  
  if (workingProviders.length === 0) {
    return {
      results,
      recommendedProvider: 'cartodb-dark', // Fallback
      summary: '❌ All tile providers failed. Check internet connection.'
    };
  }

  // Score providers based on performance, dark theme compatibility, and visual quality
  const scoredProviders = workingProviders.map(result => {
    const loadTimeScore = Math.max(0, 100 - (result.loadTime / 50)); // Penalize slow loading
    const qualityScore = {
      excellent: 100,
      good: 80,
      fair: 60,
      poor: 40
    }[result.visualQuality];
    
    const totalScore = (
      loadTimeScore * 0.3 +
      result.darkThemeCompatibility * 0.4 +
      qualityScore * 0.3
    );

    return {
      ...result,
      totalScore
    };
  }).sort((a, b) => b.totalScore - a.totalScore);

  const recommended = scoredProviders[0];
  
  // Generate summary
  const workingCount = workingProviders.length;
  const totalCount = results.length;
  const avgLoadTime = Math.round(
    workingProviders.reduce((sum, r) => sum + r.loadTime, 0) / workingCount
  );

  const summary = [
    `✅ ${workingCount}/${totalCount} providers working`,
    `🏆 Recommended: ${recommended.provider}`,
    `⚡ Average load time: ${avgLoadTime}ms`,
    `🎨 Best dark theme compatibility: ${Math.max(...workingProviders.map(r => r.darkThemeCompatibility))}%`
  ].join(' | ');

  return {
    results,
    recommendedProvider: recommended.provider,
    summary
  };
};

/**
 * Generate detailed test report
 */
export const generateTestReport = (testSuite: TileProviderTestSuite): string => {
  const { results, recommendedProvider, summary } = testSuite;
  
  const report = [
    '=== TILE PROVIDER TEST REPORT ===\n',
    `Summary: ${summary}\n`,
    `Recommended Provider: ${recommendedProvider}\n`,
    '=== DETAILED RESULTS ===\n'
  ];

  results.forEach(result => {
    report.push(`${result.provider.toUpperCase()}:`);
    report.push(`  Status: ${result.success ? '✅ Working' : '❌ Failed'}`);
    report.push(`  Load Time: ${result.loadTime}ms`);
    report.push(`  Visual Quality: ${result.visualQuality}`);
    report.push(`  Dark Theme Score: ${result.darkThemeCompatibility}/100`);
    
    if (result.error) {
      report.push(`  Error: ${result.error}`);
    }
    
    // Add recommendation for each provider
    if (result.success) {
      if (result.darkThemeCompatibility >= 80) {
        report.push(`  💡 Excellent for cybersecurity dashboard`);
      } else if (result.darkThemeCompatibility >= 60) {
        report.push(`  💡 Good for cybersecurity dashboard`);
      } else {
        report.push(`  ⚠️  Not ideal for dark theme`);
      }
    }
    
    report.push('');
  });

  // Add recommendations
  report.push('=== RECOMMENDATIONS ===');
  
  const workingProviders = results.filter(r => r.success);
  const darkThemeProviders = workingProviders.filter(r => r.darkThemeCompatibility >= 80);
  
  if (darkThemeProviders.length > 0) {
    report.push(`✅ Use ${darkThemeProviders[0].provider} as primary (best dark theme compatibility)`);
    if (darkThemeProviders.length > 1) {
      report.push(`✅ Use ${darkThemeProviders[1].provider} as fallback`);
    }
  }
  
  const fastProviders = workingProviders
    .filter(r => r.loadTime < 2000)
    .sort((a, b) => a.loadTime - b.loadTime);
    
  if (fastProviders.length > 0) {
    report.push(`⚡ Fastest provider: ${fastProviders[0].provider} (${fastProviders[0].loadTime}ms)`);
  }

  return report.join('\n');
};