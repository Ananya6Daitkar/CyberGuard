'use client';

import { useState } from 'react';
import { testAllTileProviders, generateTestReport, TileProviderTestSuite } from '@/lib/tileProviderTester';
import { TileProviderName } from '@/types/tileProvider';

export default function TestTilesPage() {
  const [testResults, setTestResults] = useState<TileProviderTestSuite | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mapboxToken, setMapboxToken] = useState('');

  const runTests = async () => {
    setIsLoading(true);
    try {
      const results = await testAllTileProviders(mapboxToken || undefined);
      setTestResults(results);
    } catch (error) {
      console.error('Test failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (success: boolean) => {
    return success ? 'text-green-400' : 'text-red-400';
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'text-green-400';
      case 'good': return 'text-blue-400';
      case 'fair': return 'text-yellow-400';
      case 'poor': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-cyan-400 mb-8">
          🧪 Tile Provider Performance Test
        </h1>
        
        <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-cyan-400 mb-4">Test Configuration</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Mapbox Access Token (Optional)
              </label>
              <input
                type="text"
                value={mapboxToken}
                onChange={(e) => setMapboxToken(e.target.value)}
                placeholder="Enter Mapbox token to test Mapbox provider"
                className="w-full px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500"
              />
            </div>
            
            <button
              onClick={runTests}
              disabled={isLoading}
              className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 text-white rounded-lg font-medium transition-colors"
            >
              {isLoading ? '🔄 Testing Providers...' : '🚀 Run Performance Tests'}
            </button>
          </div>
        </div>

        {testResults && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-cyan-400 mb-4">📊 Test Summary</h2>
              <p className="text-gray-300 mb-2">{testResults.summary}</p>
              <p className="text-green-400 font-medium">
                🏆 Recommended Provider: {testResults.recommendedProvider}
              </p>
            </div>

            {/* Detailed Results */}
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-cyan-400 mb-4">📋 Detailed Results</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-3 px-4 text-cyan-400">Provider</th>
                      <th className="text-left py-3 px-4 text-cyan-400">Status</th>
                      <th className="text-left py-3 px-4 text-cyan-400">Load Time</th>
                      <th className="text-left py-3 px-4 text-cyan-400">Visual Quality</th>
                      <th className="text-left py-3 px-4 text-cyan-400">Dark Theme</th>
                      <th className="text-left py-3 px-4 text-cyan-400">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testResults.results.map((result) => (
                      <tr key={result.provider} className="border-b border-gray-700/50">
                        <td className="py-3 px-4 font-medium text-gray-300">
                          {result.provider}
                          {result.provider === testResults.recommendedProvider && (
                            <span className="ml-2 text-yellow-400">🏆</span>
                          )}
                        </td>
                        <td className={`py-3 px-4 font-medium ${getStatusColor(result.success)}`}>
                          {result.success ? '✅ Working' : '❌ Failed'}
                        </td>
                        <td className="py-3 px-4 text-gray-300">
                          {result.loadTime}ms
                        </td>
                        <td className={`py-3 px-4 ${getQualityColor(result.visualQuality)}`}>
                          {result.visualQuality}
                        </td>
                        <td className={`py-3 px-4 ${getCompatibilityColor(result.darkThemeCompatibility)}`}>
                          {result.darkThemeCompatibility}/100
                        </td>
                        <td className="py-3 px-4 text-gray-400 text-xs">
                          {result.error && (
                            <span className="text-red-400">Error: {result.error}</span>
                          )}
                          {result.success && result.darkThemeCompatibility >= 80 && (
                            <span className="text-green-400">✨ Perfect for dashboard</span>
                          )}
                          {result.success && result.darkThemeCompatibility < 60 && (
                            <span className="text-yellow-400">⚠️ Not ideal for dark theme</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Raw Report */}
            <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-cyan-400 mb-4">📄 Raw Test Report</h2>
              <pre className="text-xs text-gray-300 bg-slate-900 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap">
                {generateTestReport(testResults)}
              </pre>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-6">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cyan-400"></div>
              <span className="text-gray-300">Testing tile providers...</span>
            </div>
            <p className="text-sm text-gray-400 mt-2">
              This may take a few seconds as we test each provider's performance and compatibility.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}