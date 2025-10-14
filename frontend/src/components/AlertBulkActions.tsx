'use client';

import React, { useState } from 'react';
import { Alert, AlertStatus } from '@/types/fraud';
import { 
  CheckSquare, 
  Square, 
  ChevronDown, 
  Users, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Trash2,
  Archive,
  UserPlus
} from 'lucide-react';

interface AlertBulkActionsProps {
  alerts: Alert[];
  selectedAlerts: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onBulkStatusUpdate: (alertIds: string[], status: AlertStatus, assignee?: string) => void;
  onBulkDelete?: (alertIds: string[]) => void;
}

export default function AlertBulkActions({ 
  alerts, 
  selectedAlerts, 
  onSelectionChange, 
  onBulkStatusUpdate,
  onBulkDelete 
}: AlertBulkActionsProps) {
  const [showActions, setShowActions] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const isAllSelected = alerts.length > 0 && selectedAlerts.length === alerts.length;
  const isPartiallySelected = selectedAlerts.length > 0 && selectedAlerts.length < alerts.length;

  const handleSelectAll = () => {
    if (isAllSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(alerts.map(alert => alert.id));
    }
  };

  const handleBulkAction = async (action: 'acknowledge' | 'resolve' | 'activate' | 'assign' | 'delete') => {
    if (selectedAlerts.length === 0) return;

    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

      switch (action) {
        case 'acknowledge':
          onBulkStatusUpdate(selectedAlerts, AlertStatus.ACKNOWLEDGED);
          break;
        case 'resolve':
          onBulkStatusUpdate(selectedAlerts, AlertStatus.RESOLVED);
          break;
        case 'activate':
          onBulkStatusUpdate(selectedAlerts, AlertStatus.ACTIVE);
          break;
        case 'assign':
          // In a real app, this would open an assignment modal
          const assignee = prompt('Enter assignee username:');
          if (assignee) {
            onBulkStatusUpdate(selectedAlerts, AlertStatus.ACKNOWLEDGED, assignee);
          }
          break;
        case 'delete':
          if (onBulkDelete && confirm(`Are you sure you want to delete ${selectedAlerts.length} alerts?`)) {
            onBulkDelete(selectedAlerts);
          }
          break;
      }

      // Clear selection after action
      onSelectionChange([]);
      setShowActions(false);
    } catch (error) {
      console.error('Bulk action failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div className="card-cyber">
      <div className="flex items-center justify-between">
        {/* Selection Controls */}
        <div className="flex items-center space-x-4">
          <button
            onClick={handleSelectAll}
            className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
          >
            {isAllSelected ? (
              <CheckSquare className="w-5 h-5 text-cyan-400" />
            ) : isPartiallySelected ? (
              <div className="w-5 h-5 border-2 border-cyan-400 bg-cyan-400/30 rounded flex items-center justify-center">
                <div className="w-2 h-2 bg-cyan-400 rounded-sm"></div>
              </div>
            ) : (
              <Square className="w-5 h-5" />
            )}
            <span className="text-sm">
              {selectedAlerts.length > 0 
                ? `${selectedAlerts.length} selected` 
                : 'Select all'
              }
            </span>
          </button>

          {selectedAlerts.length > 0 && (
            <div className="text-sm text-gray-400">
              {selectedAlerts.length} of {alerts.length} alerts selected
            </div>
          )}
        </div>

        {/* Bulk Actions */}
        {selectedAlerts.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              disabled={isProcessing}
              className="flex items-center space-x-2 px-4 py-2 bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-cyan-400 hover:bg-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>{isProcessing ? 'Processing...' : 'Bulk Actions'}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showActions ? 'rotate-180' : ''}`} />
            </button>

            {showActions && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-10">
                <div className="py-2">
                  <div className="px-4 py-2 text-xs font-medium text-gray-400 uppercase tracking-wide border-b border-gray-700">
                    Status Updates
                  </div>
                  
                  <button
                    onClick={() => handleBulkAction('acknowledge')}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-left text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
                  >
                    <Clock className="w-4 h-4 text-yellow-400" />
                    <span>Mark as Acknowledged</span>
                  </button>

                  <button
                    onClick={() => handleBulkAction('resolve')}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-left text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Mark as Resolved</span>
                  </button>

                  <button
                    onClick={() => handleBulkAction('activate')}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-left text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span>Mark as Active</span>
                  </button>

                  <div className="border-t border-gray-700 my-2"></div>
                  
                  <div className="px-4 py-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                    Assignment
                  </div>

                  <button
                    onClick={() => handleBulkAction('assign')}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-left text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
                  >
                    <UserPlus className="w-4 h-4 text-blue-400" />
                    <span>Assign to Analyst</span>
                  </button>

                  {onBulkDelete && (
                    <>
                      <div className="border-t border-gray-700 my-2"></div>
                      
                      <div className="px-4 py-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                        Danger Zone
                      </div>

                      <button
                        onClick={() => handleBulkAction('delete')}
                        className="w-full flex items-center space-x-3 px-4 py-2 text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Selected</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selection Summary */}
      {selectedAlerts.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-700">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6">
              <div className="text-gray-400">
                Selected alerts by status:
              </div>
              {Object.entries(
                selectedAlerts.reduce((acc, alertId) => {
                  const alert = alerts.find(a => a.id === alertId);
                  if (alert) {
                    acc[alert.status] = (acc[alert.status] || 0) + 1;
                  }
                  return acc;
                }, {} as Record<AlertStatus, number>)
              ).map(([status, count]) => (
                <div key={status} className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${
                    status === AlertStatus.ACTIVE ? 'bg-red-400' :
                    status === AlertStatus.ACKNOWLEDGED ? 'bg-yellow-400' :
                    'bg-green-400'
                  }`}></div>
                  <span className="text-gray-300">{status}: {count}</span>
                </div>
              ))}
            </div>
            
            <button
              onClick={() => onSelectionChange([])}
              className="text-gray-400 hover:text-white transition-colors"
            >
              Clear selection
            </button>
          </div>
        </div>
      )}
    </div>
  );
}