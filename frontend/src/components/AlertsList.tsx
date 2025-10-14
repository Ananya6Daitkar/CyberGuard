'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Alert, AlertStatus, SeverityLevel } from '@/types/fraud';
import { useDebounce } from '@/hooks/useDebounce';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorBoundary from './ErrorBoundary';
import AlertBulkActions from './AlertBulkActions';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle,
  MapPin,
  User,
  Calendar,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Square,
  RefreshCw
} from 'lucide-react';

interface AlertsListProps {
  alerts?: Alert[];
  onAlertClick?: (alert: Alert) => void;
  onBulkStatusUpdate?: (alertIds: string[], status: AlertStatus, assignee?: string) => void;
}

type SortField = 'timestamp' | 'severity' | 'priority' | 'status';
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

const getSeverityColor = (severity: SeverityLevel) => {
  switch (severity) {
    case SeverityLevel.CRITICAL:
      return 'text-red-400 bg-red-500/10 border-red-500/30';
    case SeverityLevel.HIGH:
      return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
    case SeverityLevel.MEDIUM:
      return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
    case SeverityLevel.LOW:
      return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
    default:
      return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
  }
};

const getStatusColor = (status: AlertStatus) => {
  switch (status) {
    case AlertStatus.ACTIVE:
      return 'text-red-400 bg-red-500/10 border-red-500/30';
    case AlertStatus.ACKNOWLEDGED:
      return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
    case AlertStatus.RESOLVED:
      return 'text-green-400 bg-green-500/10 border-green-500/30';
    default:
      return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
  }
};

const getStatusIcon = (status: AlertStatus) => {
  switch (status) {
    case AlertStatus.ACTIVE:
      return <AlertTriangle className="w-4 h-4" />;
    case AlertStatus.ACKNOWLEDGED:
      return <Clock className="w-4 h-4" />;
    case AlertStatus.RESOLVED:
      return <CheckCircle className="w-4 h-4" />;
    default:
      return <XCircle className="w-4 h-4" />;
  }
};

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
};

export default function AlertsList({ alerts, onAlertClick, onBulkStatusUpdate }: AlertsListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AlertStatus | 'ALL'>('ALL');
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'ALL'>('ALL');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedAlerts, setSelectedAlerts] = useState<string[]>([]);
  const [alertsData, setAlertsData] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce search term to avoid excessive filtering
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Fetch alerts from API if not provided
  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/alerts');
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const data = result.data;
          // Convert timestamp strings back to Date objects
          const alertsWithDates = data.map((alert: any) => ({
            ...alert,
            timestamp: new Date(alert.timestamp),
            acknowledgedAt: alert.acknowledgedAt ? new Date(alert.acknowledgedAt) : undefined,
            resolvedAt: alert.resolvedAt ? new Date(alert.resolvedAt) : undefined
          }));
          setAlertsData(alertsWithDates);
        } else {
          setError(result.message || 'Failed to load alerts');
        }
      } else {
        setError(`HTTP error: ${response.status}`);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!alerts) {
      fetchAlerts();
    } else {
      setAlertsData(alerts);
      setLoading(false);
    }
  }, [alerts]);

  const filteredAndSortedAlerts = useMemo(() => {
    let filtered = alertsData.filter(alert => {
      const matchesSearch = debouncedSearchTerm === '' || 
        alert.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        alert.description.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        alert.source.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || alert.status === statusFilter;
      const matchesSeverity = severityFilter === 'ALL' || alert.severity === severityFilter;
      
      return matchesSearch && matchesStatus && matchesSeverity;
    });

    // Sort alerts
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortField) {
        case 'timestamp':
          aValue = a.timestamp.getTime();
          bValue = b.timestamp.getTime();
          break;
        case 'severity':
          const severityOrder = { [SeverityLevel.CRITICAL]: 4, [SeverityLevel.HIGH]: 3, [SeverityLevel.MEDIUM]: 2, [SeverityLevel.LOW]: 1 };
          aValue = severityOrder[a.severity];
          bValue = severityOrder[b.severity];
          break;
        case 'priority':
          aValue = a.priority;
          bValue = b.priority;
          break;
        case 'status':
          const statusOrder = { [AlertStatus.ACTIVE]: 3, [AlertStatus.ACKNOWLEDGED]: 2, [AlertStatus.RESOLVED]: 1 };
          aValue = statusOrder[a.status];
          bValue = statusOrder[b.status];
          break;
        default:
          return 0;
      }
      
      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [alertsData, debouncedSearchTerm, statusFilter, severityFilter, sortField, sortDirection]);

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
  };

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setSeverityFilter('ALL');
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton variant="card" />
        <LoadingSkeleton variant="card" className="h-96" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="card-cyber text-center py-8">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Failed to Load Alerts</h3>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={fetchAlerts}
            className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const handleAlertSelection = (alertId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedAlerts(prev => [...prev, alertId]);
    } else {
      setSelectedAlerts(prev => prev.filter(id => id !== alertId));
    }
  };

  const handleBulkStatusUpdate = async (alertIds: string[], status: AlertStatus, assignee?: string) => {
    try {
      const response = await fetch('/api/alerts/bulk', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          alertIds,
          status,
          assignee
        })
      });

      if (response.ok) {
        // Update local state
        setAlertsData(prev => prev.map(alert => 
          alertIds.includes(alert.id) 
            ? { 
                ...alert, 
                status, 
                assignedTo: assignee || alert.assignedTo,
                acknowledgedAt: status === AlertStatus.ACKNOWLEDGED ? new Date() : alert.acknowledgedAt,
                resolvedAt: status === AlertStatus.RESOLVED ? new Date() : alert.resolvedAt
              }
            : alert
        ));
        
        // Clear selection
        setSelectedAlerts([]);
        
        if (onBulkStatusUpdate) {
          onBulkStatusUpdate(alertIds, status, assignee);
        }
      } else {
        console.error('Failed to update alert statuses');
      }
    } catch (error) {
      console.error('Error updating alert statuses:', error);
    }
  };

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        {/* Bulk Actions */}
        <AlertBulkActions
        alerts={paginatedAlerts}
        selectedAlerts={selectedAlerts}
        onSelectionChange={setSelectedAlerts}
        onBulkStatusUpdate={handleBulkStatusUpdate}
      />

      {/* Search and Filter Controls */}
      <div className="card-cyber">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search alerts by title, description, or source..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          {/* Filter Toggle and Controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-gray-300 hover:text-white hover:border-cyan-500 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>

            <div className="flex items-center space-x-4 text-sm text-gray-400">
              <span>{filteredAndSortedAlerts.length} alerts found</span>
              {(searchTerm || statusFilter !== 'ALL' || severityFilter !== 'ALL') && (
                <button
                  onClick={resetFilters}
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Filter Controls */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-700">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as AlertStatus | 'ALL');
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value={AlertStatus.ACTIVE}>Active</option>
                  <option value={AlertStatus.ACKNOWLEDGED}>Acknowledged</option>
                  <option value={AlertStatus.RESOLVED}>Resolved</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Severity</label>
                <select
                  value={severityFilter}
                  onChange={(e) => {
                    setSeverityFilter(e.target.value as SeverityLevel | 'ALL');
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="ALL">All Severities</option>
                  <option value={SeverityLevel.CRITICAL}>Critical</option>
                  <option value={SeverityLevel.HIGH}>High</option>
                  <option value={SeverityLevel.MEDIUM}>Medium</option>
                  <option value={SeverityLevel.LOW}>Low</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Alerts Table */}
      <div className="card-cyber overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4 w-12">
                  <span className="sr-only">Select</span>
                </th>
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => handleSort('timestamp')}
                    className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
                  >
                    <span>Time</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => handleSort('severity')}
                    className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
                  >
                    <span>Severity</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="text-left py-3 px-4">Alert Details</th>
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => handleSort('status')}
                    className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
                  >
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => handleSort('priority')}
                    className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
                  >
                    <span>Priority</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="text-left py-3 px-4">Location</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAlerts.map((alert) => (
                <tr
                  key={alert.id}
                  className={`border-b border-gray-800 hover:bg-gray-800/30 transition-colors ${
                    selectedAlerts.includes(alert.id) ? 'bg-cyan-500/10' : ''
                  }`}
                >
                  <td className="py-4 px-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAlertSelection(alert.id, !selectedAlerts.includes(alert.id));
                      }}
                      className="text-gray-400 hover:text-cyan-400 transition-colors"
                    >
                      {selectedAlerts.includes(alert.id) ? (
                        <CheckSquare className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </td>
                  <td 
                    className="py-4 px-4 cursor-pointer"
                    onClick={() => onAlertClick?.(alert)}
                  >
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-300">{formatDate(alert.timestamp)}</span>
                    </div>
                  </td>
                  <td 
                    className="py-4 px-4 cursor-pointer"
                    onClick={() => onAlertClick?.(alert)}
                  >
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td 
                    className="py-4 px-4 cursor-pointer"
                    onClick={() => onAlertClick?.(alert)}
                  >
                    <div className="space-y-1">
                      <h4 className="font-medium text-white">{alert.title}</h4>
                      <p className="text-sm text-gray-400 line-clamp-2">{alert.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>Source: {alert.source}</span>
                        <span>Incidents: {alert.relatedIncidentIds.length}</span>
                      </div>
                    </div>
                  </td>
                  <td 
                    className="py-4 px-4 cursor-pointer"
                    onClick={() => onAlertClick?.(alert)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(alert.status)}`}>
                        {getStatusIcon(alert.status)}
                        <span>{alert.status}</span>
                      </span>
                    </div>
                    {alert.assignedTo && (
                      <div className="flex items-center space-x-1 mt-1 text-xs text-gray-500">
                        <User className="w-3 h-3" />
                        <span>{alert.assignedTo}</span>
                      </div>
                    )}
                  </td>
                  <td 
                    className="py-4 px-4 cursor-pointer"
                    onClick={() => onAlertClick?.(alert)}
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 font-bold text-sm">
                      {alert.priority}
                    </div>
                  </td>
                  <td 
                    className="py-4 px-4 cursor-pointer"
                    onClick={() => onAlertClick?.(alert)}
                  >
                    {alert.location ? (
                      <div className="flex items-center space-x-1 text-sm text-gray-400">
                        <MapPin className="w-4 h-4" />
                        <span>{alert.location.city}, {alert.location.state}</span>
                      </div>
                    ) : (
                      <span className="text-gray-500 text-sm">N/A</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedAlerts.length === 0 && (
            <div className="text-center py-12">
              <AlertTriangle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-400 mb-2">No alerts found</h3>
              <p className="text-gray-500">Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-700">
            <div className="text-sm text-gray-400">
              Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedAlerts.length)} of {filteredAndSortedAlerts.length} alerts
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="flex items-center space-x-1 px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-300 hover:text-white hover:border-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                        currentPage === pageNum
                          ? 'bg-cyan-500 text-white'
                          : 'bg-gray-800/50 border border-gray-700 text-gray-300 hover:text-white hover:border-cyan-500'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center space-x-1 px-3 py-2 text-sm bg-gray-800/50 border border-gray-700 rounded-lg text-gray-300 hover:text-white hover:border-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          )}
        </div>
      </div>
    </ErrorBoundary>
  );
}