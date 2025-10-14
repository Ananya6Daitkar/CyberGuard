'use client';

import { useEffect, useState } from 'react';
import { 
  AlertTriangle, 
  Clock, 
  MapPin, 
  Eye, 
  CheckCircle, 
  XCircle,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause
} from 'lucide-react';
import { Alert, AlertStatus, SeverityLevel } from '@/types/fraud';

interface AlertCardProps {
  alert: Alert;
  onView: (alert: Alert) => void;
  onAcknowledge: (alertId: string) => void;
  onResolve: (alertId: string) => void;
}

const AlertCard: React.FC<AlertCardProps> = ({ alert, onView, onAcknowledge, onResolve }) => {
  const getSeverityColor = (severity: SeverityLevel) => {
    switch (severity) {
      case SeverityLevel.CRITICAL:
        return 'border-red-500 bg-red-500/10 text-red-400';
      case SeverityLevel.HIGH:
        return 'border-orange-500 bg-orange-500/10 text-orange-400';
      case SeverityLevel.MEDIUM:
        return 'border-yellow-500 bg-yellow-500/10 text-yellow-400';
      case SeverityLevel.LOW:
        return 'border-green-500 bg-green-500/10 text-green-400';
      default:
        return 'border-gray-500 bg-gray-500/10 text-gray-400';
    }
  };

  const getStatusColor = (status: AlertStatus) => {
    switch (status) {
      case AlertStatus.ACTIVE:
        return 'text-red-400 bg-red-500/20';
      case AlertStatus.ACKNOWLEDGED:
        return 'text-yellow-400 bg-yellow-500/20';
      case AlertStatus.RESOLVED:
        return 'text-green-400 bg-green-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <div 
      className={`border rounded-lg p-4 transition-all duration-300 hover:scale-105 ${getSeverityColor(alert.severity)}`}
      onClick={() => onView(alert)}
      role="button"
      tabIndex={0}
      data-testid="alert-item"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5" />
          <span className="font-medium text-sm">{alert.severity}</span>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(alert.status)}`}>
          {alert.status}
        </span>
      </div>
      
      <h4 className="text-white font-semibold mb-2 line-clamp-2">{alert.title}</h4>
      <p className="text-gray-300 text-sm mb-3 line-clamp-2">{alert.description}</p>
      
      <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
        <div className="flex items-center space-x-1">
          <Clock className="w-3 h-3" />
          <span>{formatTimeAgo(alert.timestamp)}</span>
        </div>
        {alert.location && (
          <div className="flex items-center space-x-1">
            <MapPin className="w-3 h-3" />
            <span>{alert.location.city}</span>
          </div>
        )}
      </div>
      
      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-400">
          {alert.relatedIncidentIds.length} incident{alert.relatedIncidentIds.length !== 1 ? 's' : ''}
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onView(alert)}
            className="p-1 rounded hover:bg-cyan-500/20 text-cyan-400 transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          {alert.status === AlertStatus.ACTIVE && (
            <button
              onClick={() => onAcknowledge(alert.id)}
              className="p-1 rounded hover:bg-yellow-500/20 text-yellow-400 transition-colors"
              title="Acknowledge"
            >
              <CheckCircle className="w-4 h-4" />
            </button>
          )}
          {alert.status === AlertStatus.ACKNOWLEDGED && (
            <button
              onClick={() => onResolve(alert.id)}
              className="p-1 rounded hover:bg-green-500/20 text-green-400 transition-colors"
              title="Resolve"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const RecentAlertsPreview: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const alertsPerPage = 3;

  useEffect(() => {
    const fetchRecentAlerts = async () => {
      try {
        const response = await fetch('/api/dashboard/recent-alerts?limit=12');
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            const recentAlerts = result.data.alerts;
            // Convert timestamp strings back to Date objects
            const alertsWithDates = recentAlerts.map((alert: any) => ({
              ...alert,
              timestamp: new Date(alert.timestamp),
              acknowledgedAt: alert.acknowledgedAt ? new Date(alert.acknowledgedAt) : undefined,
              resolvedAt: alert.resolvedAt ? new Date(alert.resolvedAt) : undefined
            }));
            setAlerts(alertsWithDates);
          } else {
            console.error('API returned error:', result.message);
          }
        } else {
          console.error('Failed to fetch recent alerts');
        }
      } catch (error) {
        console.error('Error fetching recent alerts:', error);
      }
    };

    fetchRecentAlerts();
  }, []);

  useEffect(() => {
    if (!isAutoPlay || alerts.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => {
        const maxIndex = Math.max(0, alerts.length - alertsPerPage);
        return prev >= maxIndex ? 0 : prev + 1;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlay, alerts.length]);

  const handlePrevious = () => {
    setCurrentIndex(prev => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    const maxIndex = Math.max(0, alerts.length - alertsPerPage);
    setCurrentIndex(prev => Math.min(maxIndex, prev + 1));
  };

  const handleView = (alert: Alert) => {
    setSelectedAlert(alert);
  };

  const handleAcknowledge = async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: AlertStatus.ACKNOWLEDGED
        })
      });

      if (response.ok) {
        setAlerts(prev => prev.map(alert => 
          alert.id === alertId 
            ? { ...alert, status: AlertStatus.ACKNOWLEDGED, acknowledgedAt: new Date() }
            : alert
        ));
      } else {
        console.error('Failed to acknowledge alert');
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  const handleResolve = async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: AlertStatus.RESOLVED
        })
      });

      if (response.ok) {
        setAlerts(prev => prev.map(alert => 
          alert.id === alertId 
            ? { ...alert, status: AlertStatus.RESOLVED, resolvedAt: new Date() }
            : alert
        ));
      } else {
        console.error('Failed to resolve alert');
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  const visibleAlerts = alerts.slice(currentIndex, currentIndex + alertsPerPage);
  const canGoPrevious = currentIndex > 0;
  const canGoNext = currentIndex < alerts.length - alertsPerPage;

  return (
    <div className="card-cyber" data-testid="recent-alerts">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Recent Alerts</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsAutoPlay(!isAutoPlay)}
            className={`p-2 rounded-lg transition-colors ${
              isAutoPlay 
                ? 'bg-cyan-500/20 text-cyan-400' 
                : 'bg-gray-500/20 text-gray-400 hover:bg-gray-500/30'
            }`}
            title={isAutoPlay ? 'Pause Auto-play' : 'Start Auto-play'}
          >
            {isAutoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <div className="flex space-x-1">
            <button
              onClick={handlePrevious}
              disabled={!canGoPrevious}
              className="p-2 rounded-lg bg-gray-500/20 text-gray-400 hover:bg-gray-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              disabled={!canGoNext}
              className="p-2 rounded-lg bg-gray-500/20 text-gray-400 hover:bg-gray-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-400">
          <div className="text-center">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No recent alerts</p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {visibleAlerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onView={handleView}
                onAcknowledge={handleAcknowledge}
                onResolve={handleResolve}
              />
            ))}
          </div>

          {/* Progress indicators */}
          <div className="flex justify-center space-x-2">
            {Array.from({ length: Math.ceil(alerts.length / alertsPerPage) }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index * alertsPerPage)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  Math.floor(currentIndex / alertsPerPage) === index
                    ? 'bg-cyan-400'
                    : 'bg-gray-600 hover:bg-gray-500'
                }`}
              />
            ))}
          </div>
        </>
      )}

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" data-testid="alert-detail">
          <div className="bg-gray-800 border border-cyan-500/30 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">Alert Details</h3>
              <button
                onClick={() => setSelectedAlert(null)}
                className="p-2 rounded-lg hover:bg-gray-700 text-gray-400"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-medium text-white mb-2">{selectedAlert.title}</h4>
                <p className="text-gray-300">{selectedAlert.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-gray-400 text-sm">Severity:</span>
                  <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                    selectedAlert.severity === SeverityLevel.CRITICAL ? 'bg-red-500/20 text-red-400' :
                    selectedAlert.severity === SeverityLevel.HIGH ? 'bg-orange-500/20 text-orange-400' :
                    selectedAlert.severity === SeverityLevel.MEDIUM ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {selectedAlert.severity}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 text-sm">Status:</span>
                  <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                    selectedAlert.status === AlertStatus.ACTIVE ? 'bg-red-500/20 text-red-400' :
                    selectedAlert.status === AlertStatus.ACKNOWLEDGED ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {selectedAlert.status}
                  </span>
                </div>
              </div>
              
              {selectedAlert.location && (
                <div>
                  <span className="text-gray-400 text-sm">Location:</span>
                  <span className="ml-2 text-white">
                    {selectedAlert.location.city}, {selectedAlert.location.state}
                  </span>
                </div>
              )}
              
              <div>
                <span className="text-gray-400 text-sm">Related Incidents:</span>
                <span className="ml-2 text-white">{selectedAlert.relatedIncidentIds.length}</span>
              </div>
              
              <div>
                <span className="text-gray-400 text-sm">Source:</span>
                <span className="ml-2 text-white">{selectedAlert.source}</span>
              </div>
              
              <div>
                <span className="text-gray-400 text-sm">Created:</span>
                <span className="ml-2 text-white">
                  {selectedAlert.timestamp.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentAlertsPreview;