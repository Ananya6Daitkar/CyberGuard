import { 
  calculatePerformanceScore, 
  evaluateTileProviders, 
  assessDarkThemeCompatibility,
  generatePerformanceReport,
  TileProviderPerformance 
} from '../tileProviderEvaluator';
import { TileProviderName } from '@/types/tileProvider';

describe('TileProviderEvaluator', () => {
  const mockPerformanceData: Record<TileProviderName, TileProviderPerformance> = {
    'cartodb-dark': {
      provider: 'cartodb-dark',
      loadTime: 1200,
      successRate: 95,
      errorCount: 2,
      totalRequests: 40,
      lastUpdated: new Date(),
      score: 0
    },
    'cartodb-dark-matter': {
      provider: 'cartodb-dark-matter',
      loadTime: 800,
      successRate: 98,
      errorCount: 1,
      totalRequests: 50,
      lastUpdated: new Date(),
      score: 0
    },
    'osm': {
      provider: 'osm',
      loadTime: 2000,
      successRate: 80,
      errorCount: 10,
      totalRequests: 50,
      lastUpdated: new Date(),
      score: 0
    },
    'stamen-toner': {
      provider: 'stamen-toner',
      loadTime: 1500,
      successRate: 90,
      errorCount: 5,
      totalRequests: 50,
      lastUpdated: new Date(),
      score: 0
    },
    'mapbox': {
      provider: 'mapbox',
      loadTime: 1000,
      successRate: 97,
      errorCount: 1,
      totalRequests: 30,
      lastUpdated: new Date(),
      score: 0
    }
  };

  describe('calculatePerformanceScore', () => {
    it('should calculate high score for good performance', () => {
      const score = calculatePerformanceScore(mockPerformanceData['cartodb-dark-matter']);
      expect(score).toBeGreaterThan(90);
    });

    it('should calculate low score for poor performance', () => {
      const score = calculatePerformanceScore(mockPerformanceData['osm']);
      expect(score).toBeLessThanOrEqual(80);
    });

    it('should penalize high load times', () => {
      const fastProvider = { ...mockPerformanceData['cartodb-dark'], loadTime: 500 };
      const slowProvider = { ...mockPerformanceData['cartodb-dark'], loadTime: 3000 };
      
      const fastScore = calculatePerformanceScore(fastProvider);
      const slowScore = calculatePerformanceScore(slowProvider);
      
      expect(fastScore).toBeGreaterThan(slowScore);
    });

    it('should penalize low success rates', () => {
      const reliableProvider = { ...mockPerformanceData['cartodb-dark'], successRate: 98 };
      const unreliableProvider = { ...mockPerformanceData['cartodb-dark'], successRate: 70 };
      
      const reliableScore = calculatePerformanceScore(reliableProvider);
      const unreliableScore = calculatePerformanceScore(unreliableProvider);
      
      expect(reliableScore).toBeGreaterThan(unreliableScore);
    });
  });

  describe('evaluateTileProviders', () => {
    it('should recommend best performing provider', () => {
      const result = evaluateTileProviders(mockPerformanceData, 'osm');
      
      expect(result.recommendedProvider).not.toBe('osm');
      expect(result.shouldSwitch).toBe(true);
      expect(result.performanceData).toHaveLength(5);
    });

    it('should not recommend switching if current provider is good', () => {
      const result = evaluateTileProviders(mockPerformanceData, 'cartodb-dark-matter');
      
      expect(result.shouldSwitch).toBe(false);
    });

    it('should exclude failed providers', () => {
      const failedProviders: TileProviderName[] = ['osm', 'stamen-toner'];
      const result = evaluateTileProviders(mockPerformanceData, 'cartodb-dark', failedProviders);
      
      expect(result.performanceData.length).toBe(3);
      expect(result.performanceData.find(p => p.provider === 'osm')).toBeUndefined();
    });

    it('should recommend switching for low success rate', () => {
      const poorPerformanceData = {
        ...mockPerformanceData,
        'cartodb-dark': {
          ...mockPerformanceData['cartodb-dark'],
          successRate: 70, // Below threshold
          totalRequests: 50
        }
      };
      
      const result = evaluateTileProviders(poorPerformanceData, 'cartodb-dark');
      expect(result.shouldSwitch).toBe(true);
      expect(result.reason).toContain('low success rate');
    });

    it('should recommend switching for high load time', () => {
      const slowPerformanceData = {
        ...mockPerformanceData,
        'cartodb-dark': {
          ...mockPerformanceData['cartodb-dark'],
          loadTime: 4000, // Above threshold
          totalRequests: 50
        }
      };
      
      const result = evaluateTileProviders(slowPerformanceData, 'cartodb-dark');
      expect(result.shouldSwitch).toBe(true);
      expect(result.reason).toContain('high load time');
    });
  });

  describe('assessDarkThemeCompatibility', () => {
    it('should rate CartoDB Dark providers highly', () => {
      const cartodb = assessDarkThemeCompatibility('cartodb-dark');
      const cartodbMatter = assessDarkThemeCompatibility('cartodb-dark-matter');
      
      expect(cartodb.score).toBeGreaterThan(90);
      expect(cartodbMatter.score).toBeGreaterThan(85);
    });

    it('should rate OSM poorly for dark theme', () => {
      const osm = assessDarkThemeCompatibility('osm');
      expect(osm.score).toBeLessThan(50);
    });

    it('should provide meaningful descriptions', () => {
      const cartodb = assessDarkThemeCompatibility('cartodb-dark');
      expect(cartodb.description).toContain('dark theme');
    });
  });

  describe('generatePerformanceReport', () => {
    it('should generate comprehensive report', () => {
      const report = generatePerformanceReport(mockPerformanceData, 'cartodb-dark');
      
      expect(report).toContain('Performance Report');
      expect(report).toContain('Current Provider: cartodb-dark');
      expect(report).toContain('RECOMMENDATION');
      expect(report).toContain('Success Rate');
      expect(report).toContain('Dark Theme Score');
    });

    it('should include all providers in report', () => {
      const report = generatePerformanceReport(mockPerformanceData, 'cartodb-dark');
      
      Object.keys(mockPerformanceData).forEach(provider => {
        expect(report).toContain(provider.toUpperCase());
      });
    });
  });
});