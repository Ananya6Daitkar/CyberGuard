/**
 * Intelligent Alerts List component that integrates with Python backend ML predictions
 */

'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { pythonApiClient, Alert as PythonAlert, isPythonAPIError, shouldUseFallback } from '@/lib/pythonApiClient';
import { mockPythonAlerts } from '@/data/mockPythonAlerts';
import { useDebounce } from '@/hooks/useDebounce';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorBoundary from './ErrorBoundary';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  AlertTriangle, 
  Clock, 
  MapPin,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Brain,
  TrendingUp,
  Zap
} from 'lucide-react';

interface PythonAlertsListProps {
  refreshInterval?: number; // Auto-refresh interval in milliseconds
  maxAlerts?: number; // Maximum number of alerts to display
  language?: string; // Language for location names
  onAlertClick?: (alert: PythonAlert) => void;
  className?: string;
}

type SortField = 'criticality_score' | 'recent_complaints' | 'zone_id';
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

const getCriticalityColor = (score: number) => {
  if (score >= 80) return 'text-red-400 bg-red-500/10 border-red-500/30';
  if (score >= 60) return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
  if (score >= 40) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
  return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
};

const getCriticalityIcon = (score: number) => {
  if (score >= 80) return <AlertTriangle className="w-4 h-4" />;
  if (score >= 60) return <TrendingUp className="w-4 h-4" />;
  if (score >= 40) return <Zap className="w-4 h-4" />;
  return <Clock className="w-4 h-4" />;
};

const PythonAlertsList: React.FC<PythonAlertsListProps> = ({
  refreshInterval = 30000, // 30 seconds default
  maxAlerts = 50,
  language = 'en',
  onAlertClick,
  className = ''
}) => {
  const [alerts, setAlerts] = useState<PythonAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  // Filtering and sorting state
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('criticality_score');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [minCriticality, setMinCriticality] = useState(0);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Fetch alerts from Python backend
  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const pythonAlerts = await pythonApiClient.getAlerts({
        lang: language,
        limit: maxAlerts
      });
      
      setAlerts(pythonAlerts);
      setUseFallback(false);
      setLastUpdated(new Date());
      
      console.log(`Loaded ${pythonAlerts.length} intelligent alerts from Python backend`);
      
    } catch (err) {
      console.error('Failed to fetch alerts from Python backend:', err);
      
      if (isPythonAPIError(err) && shouldUseFallback(err)) {
        setUseFallback(true);
        setError(`Python backend unavailable: ${err.message}`);
        // Use mock data when backend is unavailable
        if (alerts.length === 0) {
          setAlerts(mockPythonAlerts);
          console.log('Using mock Python alerts data as fallback');
        }
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setAlerts([]); // Clear alerts on non-fallback errors
      }
    } finally {
      setLoading(false);
    }
  };

  // Initial load and refresh interval
  useEffect(() => {
    fetchAlerts();

    let intervalId: NodeJS.Timeout | null = null;
    
    if (refreshInterval > 0) {
      intervalId = setInterval(fetchAlerts, refreshInterval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [refreshInterval, maxAlerts, language]);

  // Filter and sort alerts
  const filteredAndSortedAlerts = useMemo(() => {
    let filtered = alerts.filter(alert => {
      const matchesSearch = debouncedSearchTerm === '' || 
        alert.human_readable_location.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        alert.zone_id.toString().includes(debouncedSearchTerm);
      
      const meetsCriticalityThreshold = alert.criticality_score >= minCriticality;
      
      return matchesSearch && meetsCriticalityThreshold;
    });

    // Sort alerts
    filtered.sort((a, b) => {
      let aValue: number;
      let bValue: number;

      switch (sortField) {
        case 'criticality_score':
          aValue = a.criticality_score;
          bValue = b.criticality_score;
          break;
        case 'recent_complaints':
          aValue = a.recent_complaints;
          bValue = b.recent_complaints;
          break;
        case 'zone_id':
          aValue = a.zone_id;
          bValue = b.zone_id;
          break;
        default:
          aValue = a.criticality_score;
          bValue = b.criticality_score;
      }

      if (sortDirection === 'asc') {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    });

    return filtered;
  }, [alerts, debouncedSearchTerm, sortField, sortDirection, minCriticality]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedAlerts.length / ITEMS_PER_PAGE);
  const paginatedAlerts = filteredAndSortedAlerts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  const handleAlertClick = (alert: PythonAlert) => {
    if (onAlertClick) {
      onAlertClick(alert);
    } else {
      // Default behavior: show alert details
      window.alert(`ML Alert Details:\n\nLocation: ${alert.human_readable_location}\nZone ID: ${alert.zone_id}\nCriticality: ${alert.criticality_score}%\nRecent Complaints: ${alert.recent_complaints}\nCoordinates: ${alert.lat.toFixed(4)}, ${alert.lng.toFixed(4)}`);
    }
  };

  if (loading && alerts.length === 0) {
    return (
      <div className={`bg-slate-800 border border-cyan-500/30 rounded-lg p-6 ${className}`}>
        <div className="flex items-center space-x-2 mb-4">
          <Brain className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg font-semibold text-cyan-400">Intelligent Alerts</h3>
        </div>
        <LoadingSkeleton count={5} />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className={`bg-slate-800 border border-cyan-500/30 rounded-lg ${className}`}>
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-gray-700">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-2">
              <Brain className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-cyan-400">Intelligent Alerts</h3>
              {useFallback && (
                <span className="px-2 py-1 bg-amber-500/20 text-amber-400 text-xs rounded-full">
                  Demo Mode
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              {lastUpdated && (
                <span className="text-xs text-gray-400">
                  Updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
              <button
                onClick={fetchAlerts}
                disabled={loading}
                className="p-2 text-gray-400 hover:text-cyan-400 transition-colors disabled:opacity-50"
                title="Refresh alerts"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {error && useFallback && (
            <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <p className="text-amber-400 text-sm">
                ML backend is currently unavailable. Showing demo data for preview.
              </p>
            </div>
          )}
          {error && !useFallback && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Filters and Search */}
        <div className="p-4 sm:p-6 border-b border-gray-700 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by location or zone ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Criticality Filter */}
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-400 whitespace-nowrap">Min Criticality:</label>
              <select
                value={minCriticality}
                onChange={(e) => setMinCriticality(Number(e.target.value))}
                className="px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-cyan-500"
              >
                <option value={0}>All (0%)</option>
                <option value={25}>Low (25%)</option>
                <option value={50}>Medium (50%)</option>
                <option value={75}>High (75%)</option>
                <option value={90}>Critical (90%)</option>
              </select>
            </div>
          </div>

          {/* Sort Controls */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleSort('criticality_score')}
              className={`px-3 py-1 rounded-lg text-sm flex items-center space-x-1 transition-colors ${
                sortField === 'criticality_score' 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'bg-slate-700 text-gray-300 border border-gray-600 hover:border-cyan-500/50'
              }`}
            >
              <span>Criticality</span>
              {sortField === 'criticality_score' && (
                <ArrowUpDown className="w-3 h-3" />
              )}
            </button>
            
            <button
              onClick={() => handleSort('recent_complaints')}
              className={`px-3 py-1 rounded-lg text-sm flex items-center space-x-1 transition-colors ${
                sortField === 'recent_complaints' 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'bg-slate-700 text-gray-300 border border-gray-600 hover:border-cyan-500/50'
              }`}
            >
              <span>Complaints</span>
              {sortField === 'recent_complaints' && (
                <ArrowUpDown className="w-3 h-3" />
              )}
            </button>
            
            <button
              onClick={() => handleSort('zone_id')}
              className={`px-3 py-1 rounded-lg text-sm flex items-center space-x-1 transition-colors ${
                sortField === 'zone_id' 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'bg-slate-700 text-gray-300 border border-gray-600 hover:border-cyan-500/50'
              }`}
            >
              <span>Zone ID</span>
              {sortField === 'zone_id' && (
                <ArrowUpDown className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>

        {/* Alerts List */}
        <div className="divide-y divide-gray-700">
          {paginatedAlerts.length === 0 ? (
            <div className="p-6 text-center">
              <Brain className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">
                {loading ? 'Loading intelligent alerts...' : 
                 error ? 'Unable to load alerts' :
                 'No alerts match your criteria'}
              </p>
            </div>
          ) : (
            paginatedAlerts.map((alert) => (
              <div
                key={`${alert.zone_id}-${alert.criticality_score}`}
                className="p-4 sm:p-6 hover:bg-slate-700/50 transition-colors cursor-pointer"
                onClick={() => handleAlertClick(alert)}
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${getCriticalityColor(alert.criticality_score)}`}>
                        {getCriticalityIcon(alert.criticality_score)}
                        <span className="text-sm font-medium">
                          {alert.criticality_score}% Critical
                        </span>
                      </div>
                      <span className="px-2 py-1 bg-cyan-500/20 text-cyan-400 text-xs rounded-full">
                        Zone {alert.zone_id}
                      </span>
                    </div>
                    
                    <h4 className="text-white font-medium mb-1">
                      High-Risk Zone Detected
                    </h4>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-400 mb-2">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{alert.human_readable_location}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <AlertTriangle className="w-4 h-4" />
                        <span>{alert.recent_complaints} recent complaints</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-300 text-sm">
                      ML algorithm detected elevated fraud risk in this area based on recent complaint patterns and historical data analysis.
                    </p>
                  </div>
                  
                  <div className="flex flex-col items-end space-y-2 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-sm text-gray-400">Coordinates</div>
                      <div className="text-xs text-gray-500">
                        {alert.lat.toFixed(4)}, {alert.lng.toFixed(4)}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1 text-xs text-cyan-400">
                      <Brain className="w-3 h-3" />
                      <span>AI Generated</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 sm:p-6 border-t border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-400">
                Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedAlerts.length)} of {filteredAndSortedAlerts.length} alerts
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-gray-400 hover:text-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <span className="px-3 py-1 bg-slate-700 rounded-lg text-sm text-white">
                  {currentPage} / {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-400 hover:text-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default PythonAlertsList;