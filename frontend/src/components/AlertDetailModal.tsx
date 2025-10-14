'use client';

import React, { useState } from 'react';
import { Alert, AlertStatus, SeverityLevel } from '@/types/fraud';
import { mockFraudIncidents } from '@/data/mockFraudIncidents';
import { 
  X, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  MapPin, 
  Calendar, 
  User, 
  FileText, 
  ExternalLink,
  Save,
  Eye,
  Shield,
  TrendingUp,
  DollarSign,
  Activity
} from 'lucide-react';

interface AlertDetailModalProps {
  alert: Alert | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdate: (alertId: string, status: AlertStatus, notes?: string) => void;
}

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
      return <AlertTriangle className="w-4 h-4" />;
  }
};

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const RECOMMENDED_ACTIONS = {
  [SeverityLevel.CRITICAL]: [
    'Immediately escalate to senior analyst',
    'Contact affected financial institutions',
    'Initiate emergency response protocol',
    'Coordinate with law enforcement if required'
  ],
  [SeverityLevel.HIGH]: [
    'Assign to experienced analyst',
    'Review related incidents for patterns',
    'Contact affected parties within 2 hours',
    'Prepare detailed incident report'
  ],
  [SeverityLevel.MEDIUM]: [
    'Assign to available analyst',
    'Investigate within 4 hours',
    'Document findings thoroughly',
    'Monitor for related activity'
  ],
  [SeverityLevel.LOW]: [
    'Add to investigation queue',
    'Review during next business day',
    'Check for similar patterns',
    'Update monitoring rules if needed'
  ]
};

export default function AlertDetailModal({ alert, isOpen, onClose, onStatusUpdate }: AlertDetailModalProps) {
  const [selectedStatus, setSelectedStatus] = useState<AlertStatus>(alert?.status || AlertStatus.ACTIVE);
  const [notes, setNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  if (!isOpen || !alert) return null;

  const relatedIncidents = alert.relatedIncidentIds
    .map(id => mockFraudIncidents.find(incident => incident.id === id))
    .filter(Boolean);

  const totalAmount = relatedIncidents.reduce((sum, incident) => sum + (incident?.amount || 0), 0);
  const recommendedActions = RECOMMENDED_ACTIONS[alert.severity] || [];

  const handleStatusUpdate = async () => {
    setIsUpdating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      onStatusUpdate(alert.id, selectedStatus, notes);
      onClose();
    } catch (error) {
      console.error('Failed to update alert status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center space-x-4">
            <div className={`p-2 rounded-lg ${getSeverityColor(alert.severity)}`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{alert.title}</h2>
              <div className="flex items-center space-x-4 mt-1">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                  {alert.severity}
                </span>
                <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(alert.status)}`}>
                  {getStatusIcon(alert.status)}
                  <span>{alert.status}</span>
                </span>
                <span className="text-gray-400 text-sm">Priority: {alert.priority}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="p-6 space-y-6">
            {/* Alert Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Basic Information */}
                <div className="card-cyber">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-cyan-400" />
                    <span>Alert Information</span>
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-400">Description</label>
                      <p className="text-white mt-1">{alert.description}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-400">Source</label>
                        <p className="text-white mt-1">{alert.source}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-400">Type</label>
                        <p className="text-white mt-1">{alert.type.replace(/_/g, ' ')}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-400">Created</label>
                        <div className="flex items-center space-x-2 mt-1">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-white text-sm">{formatDate(alert.timestamp)}</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-400">Last Updated</label>
                        <div className="flex items-center space-x-2 mt-1">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-white text-sm">{formatDate(alert.updatedAt)}</span>
                        </div>
                      </div>
                    </div>
                    {alert.location && (
                      <div>
                        <label className="text-sm font-medium text-gray-400">Location</label>
                        <div className="flex items-center space-x-2 mt-1">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-white text-sm">
                            {alert.location.city}, {alert.location.state}, {alert.location.country}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Assignment Information */}
                {(alert.assignedTo || alert.acknowledgedBy || alert.resolvedBy) && (
                  <div className="card-cyber">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                      <User className="w-5 h-5 text-cyan-400" />
                      <span>Assignment & History</span>
                    </h3>
                    <div className="space-y-3">
                      {alert.assignedTo && (
                        <div>
                          <label className="text-sm font-medium text-gray-400">Assigned To</label>
                          <p className="text-white mt-1">{alert.assignedTo}</p>
                        </div>
                      )}
                      {alert.acknowledgedBy && (
                        <div>
                          <label className="text-sm font-medium text-gray-400">Acknowledged By</label>
                          <div className="mt-1">
                            <p className="text-white">{alert.acknowledgedBy}</p>
                            {alert.acknowledgedAt && (
                              <p className="text-gray-400 text-sm">{formatDate(alert.acknowledgedAt)}</p>
                            )}
                          </div>
                        </div>
                      )}
                      {alert.resolvedBy && (
                        <div>
                          <label className="text-sm font-medium text-gray-400">Resolved By</label>
                          <div className="mt-1">
                            <p className="text-white">{alert.resolvedBy}</p>
                            {alert.resolvedAt && (
                              <p className="text-gray-400 text-sm">{formatDate(alert.resolvedAt)}</p>
                            )}
                          </div>
                        </div>
                      )}
                      {alert.resolutionNotes && (
                        <div>
                          <label className="text-sm font-medium text-gray-400">Resolution Notes</label>
                          <p className="text-white mt-1">{alert.resolutionNotes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Statistics */}
                <div className="card-cyber">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                    <Activity className="w-5 h-5 text-cyan-400" />
                    <span>Impact Analysis</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center justify-center w-10 h-10 bg-red-500/20 rounded-full mx-auto mb-2">
                        <Shield className="w-5 h-5 text-red-400" />
                      </div>
                      <div className="text-2xl font-bold text-white">{alert.relatedIncidentIds.length}</div>
                      <div className="text-sm text-gray-400">Related Incidents</div>
                    </div>
                    <div className="text-center p-4 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center justify-center w-10 h-10 bg-green-500/20 rounded-full mx-auto mb-2">
                        <DollarSign className="w-5 h-5 text-green-400" />
                      </div>
                      <div className="text-2xl font-bold text-white">{formatCurrency(totalAmount)}</div>
                      <div className="text-sm text-gray-400">Total Amount</div>
                    </div>
                  </div>
                  {alert.metadata && (
                    <div className="mt-4 space-y-2">
                      {alert.metadata.detectionConfidence && (
                        <div className="flex justify-between">
                          <span className="text-gray-400">Detection Confidence</span>
                          <span className="text-white">{Math.round(alert.metadata.detectionConfidence * 100)}%</span>
                        </div>
                      )}
                      {alert.metadata.incidentCount && (
                        <div className="flex justify-between">
                          <span className="text-gray-400">Incident Count</span>
                          <span className="text-white">{alert.metadata.incidentCount}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Recommended Actions */}
                <div className="card-cyber">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-cyan-400" />
                    <span>Recommended Actions</span>
                  </h3>
                  <ul className="space-y-2">
                    {recommendedActions.map((action, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <div className="w-2 h-2 bg-cyan-400 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-gray-300 text-sm">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Related Incidents */}
            {relatedIncidents.length > 0 && (
              <div className="card-cyber">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                  <ExternalLink className="w-5 h-5 text-cyan-400" />
                  <span>Related Incidents ({relatedIncidents.length})</span>
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-700">
                        <th className="text-left py-2 px-3 text-gray-400 text-sm">ID</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-sm">Type</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-sm">Amount</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-sm">Location</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-sm">Date</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-sm">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {relatedIncidents.slice(0, 5).map((incident) => (
                        <tr key={incident?.id} className="border-b border-gray-800">
                          <td className="py-2 px-3 text-white text-sm font-mono">{incident?.id}</td>
                          <td className="py-2 px-3 text-white text-sm">{incident?.type}</td>
                          <td className="py-2 px-3 text-white text-sm">{formatCurrency(incident?.amount || 0)}</td>
                          <td className="py-2 px-3 text-gray-300 text-sm">{incident?.location.city}</td>
                          <td className="py-2 px-3 text-gray-300 text-sm">
                            {incident && formatDate(incident.timestamp)}
                          </td>
                          <td className="py-2 px-3">
                            <button className="flex items-center space-x-1 text-cyan-400 hover:text-cyan-300 text-sm transition-colors">
                              <Eye className="w-3 h-3" />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {relatedIncidents.length > 5 && (
                    <div className="text-center py-3">
                      <button className="text-cyan-400 hover:text-cyan-300 text-sm transition-colors">
                        View all {relatedIncidents.length} incidents
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer - Status Update Controls */}
        <div className="border-t border-gray-700 p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Update Alert Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">New Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as AlertStatus)}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value={AlertStatus.ACTIVE}>Active</option>
                  <option value={AlertStatus.ACKNOWLEDGED}>Acknowledged</option>
                  <option value={AlertStatus.RESOLVED}>Resolved</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Notes (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this status update..."
                  rows={2}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                disabled={isUpdating || selectedStatus === alert.status}
                className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{isUpdating ? 'Updating...' : 'Update Status'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}