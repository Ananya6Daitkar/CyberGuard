'use client';

import React, { useState, useCallback } from 'react';
import DemoScenario, { DEMO_SCENARIOS, DemoScenarioData, DemoEvent } from './DemoScenario';
import { Alert, FraudIncident, SeverityLevel, FraudType, AlertStatus } from '@/types/fraud';
import { 
  Play, 
  Clock, 
  Users, 
  AlertTriangle,
  X,
  Settings,
  Zap,
  TrendingUp,
  Shield,
  CheckCircle
} from 'lucide-react';

interface DemoManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onDemoEvent?: (event: DemoEvent) => void;
  onDemoStateChange?: (isActive: boolean) => void;
}

interface DemoState {
  incidents: FraudIncident[];
  alerts: Alert[];
  metrics: {
    totalIncidents: number;
    totalAmount: number;
    activeHotspots: number;
    criticalAlerts: number;
  };
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    severity: SeverityLevel;
    timestamp: Date;
  }>;
}

export default function DemoManager({ 
  isOpen, 
  onClose, 
  onDemoEvent,
  onDemoStateChange 
}: DemoManagerProps) {
  const [selectedScenario, setSelectedScenario] = useState<DemoScenarioData | null>(null);
  const [isDemoActive, setIsDemoActive] = useState(false);
  const [demoSpeed, setDemoSpeed] = useState(1);
  const [demoState, setDemoState] = useState<DemoState | null>(null);
  const [completedScenarios, setCompletedScenarios] = useState<Set<string>>(new Set());

  // Initialize demo state
  const initializeDemoState = (scenario: DemoScenarioData) => {
    const initialState: DemoState = {
      incidents: [...scenario.initialState.incidents],
      alerts: [...scenario.initialState.alerts],
      metrics: { ...scenario.initialState.metrics },
      notifications: []
    };
    setDemoState(initialState);
  };

  // Handle demo events
  const handleDemoEvent = useCallback((event: DemoEvent) => {
    console.log('Demo Event:', event);
    
    // Update demo state based on event
    setDemoState(prevState => {
      if (!prevState) return prevState;
      
      const newState = { ...prevState };
      
      switch (event.type) {
        case 'incident':
          // Add new incident
          const newIncident: FraudIncident = {
            id: `demo-incident-${Date.now()}`,
            type: event.data.type || FraudType.ATM,
            severity: event.severity || SeverityLevel.MEDIUM,
            amount: event.amount || 0,
            currency: 'INR',
            timestamp: new Date(),
            location: event.data.location || {
              latitude: 19.0760,
              longitude: 72.8777,
              city: 'Mumbai',
              state: 'Maharashtra',
              country: 'India'
            },
            description: event.description,
            status: 'REPORTED',
            createdAt: new Date(),
            updatedAt: new Date()
          };
          newState.incidents.push(newIncident);
          newState.metrics.totalIncidents += 1;
          newState.metrics.totalAmount += newIncident.amount;
          break;
          
        case 'alert':
          // Add new alert
          const newAlert: Alert = {
            id: `demo-alert-${Date.now()}`,
            title: event.title,
            description: event.description,
            severity: event.severity || SeverityLevel.MEDIUM,
            status: AlertStatus.ACTIVE,
            type: event.data.type || 'FRAUD_DETECTED',
            timestamp: new Date(),
            relatedIncidentIds: [],
            priority: event.severity === SeverityLevel.CRITICAL ? 10 : 
                     event.severity === SeverityLevel.HIGH ? 8 : 5,
            source: 'DEMO_SYSTEM',
            createdAt: new Date(),
            updatedAt: new Date()
          };
          newState.alerts.push(newAlert);
          if (event.severity === SeverityLevel.CRITICAL) {
            newState.metrics.criticalAlerts += 1;
          }
          break;
          
        case 'notification':
          // Add notification
          newState.notifications.push({
            id: `demo-notification-${Date.now()}`,
            title: event.title,
            message: event.description,
            severity: event.severity || SeverityLevel.MEDIUM,
            timestamp: new Date()
          });
          break;
          
        case 'update':
          // Update metrics or state
          if (event.data.hotspotsCreated) {
            newState.metrics.activeHotspots += event.data.hotspotsCreated;
          }
          break;
          
        case 'resolution':
          // Resolve incidents and alerts
          newState.alerts = newState.alerts.map(alert => ({
            ...alert,
            status: AlertStatus.RESOLVED,
            resolvedAt: new Date(),
            resolvedBy: 'demo-analyst'
          }));
          if (newState.metrics.criticalAlerts > 0) {
            newState.metrics.criticalAlerts = Math.max(0, newState.metrics.criticalAlerts - 1);
          }
          break;
      }
      
      return newState;
    });
    
    // Notify parent component
    if (onDemoEvent) {
      onDemoEvent(event);
    }
  }, [onDemoEvent]);

  const startDemo = (scenario: DemoScenarioData) => {
    setSelectedScenario(scenario);
    setIsDemoActive(true);
    initializeDemoState(scenario);
    if (onDemoStateChange) {
      onDemoStateChange(true);
    }
  };

  const stopDemo = () => {
    setIsDemoActive(false);
    setSelectedScenario(null);
    setDemoState(null);
    if (onDemoStateChange) {
      onDemoStateChange(false);
    }
  };

  const handleDemoComplete = () => {
    if (selectedScenario) {
      setCompletedScenarios(prev => new Set(Array.from(prev).concat(selectedScenario.id)));
    }
    stopDemo();
  };

  const getDifficultyColor = (duration: number) => {
    if (duration <= 60) return 'text-green-400 bg-green-500/10 border-green-500/30';
    if (duration <= 120) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
    return 'text-red-400 bg-red-500/10 border-red-500/30';
  };

  const getDifficultyLabel = (duration: number) => {
    if (duration <= 60) return 'Quick';
    if (duration <= 120) return 'Medium';
    return 'Detailed';
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs === 0 ? `${mins}m` : `${mins}m ${secs}s`;
  };

  if (!isOpen && !isDemoActive) return null;

  return (
    <>
      {/* Demo Selection Modal */}
      {isOpen && !isDemoActive && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                  <Zap className="w-6 h-6 text-yellow-400" />
                  <span>Demo Scenarios</span>
                </h2>
                <p className="text-gray-400 mt-1">Experience realistic fraud detection scenarios</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Demo Settings */}
            <div className="p-6 border-b border-gray-700 bg-gray-800/30">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Demo Settings</h3>
                  <p className="text-gray-400 text-sm">Configure your demo experience</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-400">Speed:</label>
                    <select
                      value={demoSpeed}
                      onChange={(e) => setDemoSpeed(Number(e.target.value))}
                      className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                      <option value={0.5}>0.5x</option>
                      <option value={1}>1x</option>
                      <option value={1.5}>1.5x</option>
                      <option value={2}>2x</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Scenario List */}
            <div className="p-6 overflow-y-auto max-h-96">
              <div className="grid grid-cols-1 gap-4">
                {DEMO_SCENARIOS.map((scenario) => (
                  <div
                    key={scenario.id}
                    className="card-cyber hover:border-cyan-500/50 transition-all duration-200 cursor-pointer group"
                    onClick={() => startDemo(scenario)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="p-2 bg-yellow-500/20 rounded-lg group-hover:bg-yellow-500/30 transition-colors">
                            <TrendingUp className="w-5 h-5 text-yellow-400" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-white group-hover:text-cyan-400 transition-colors">
                              {scenario.name}
                            </h4>
                            <div className="flex items-center space-x-3 mt-1">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(scenario.duration)}`}>
                                {getDifficultyLabel(scenario.duration)}
                              </span>
                              <div className="flex items-center space-x-1 text-gray-400 text-xs">
                                <Clock className="w-3 h-3" />
                                <span>{formatDuration(scenario.duration)}</span>
                              </div>
                              <div className="flex items-center space-x-1 text-gray-400 text-xs">
                                <AlertTriangle className="w-3 h-3" />
                                <span>{scenario.events.length} events</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <p className="text-gray-400 text-sm mb-4">
                          {scenario.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>Incidents: {scenario.events.filter(e => e.type === 'incident').length}</span>
                            <span>Alerts: {scenario.events.filter(e => e.type === 'alert').length}</span>
                            <span>Updates: {scenario.events.filter(e => e.type === 'update').length}</span>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {completedScenarios.has(scenario.id) && (
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            )}
                            <div className="flex items-center space-x-1 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Play className="w-4 h-4" />
                              <span className="text-sm">Start Demo</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-700 bg-gray-800/30">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">
                  💡 Demos simulate realistic fraud scenarios with automated data generation
                </div>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Demo */}
      {selectedScenario && isDemoActive && (
        <DemoScenario
          scenario={selectedScenario}
          isActive={isDemoActive}
          onEvent={handleDemoEvent}
          onComplete={handleDemoComplete}
          onStop={stopDemo}
          onExit={stopDemo}
          speed={demoSpeed}
        />
      )}

      {/* Demo State Overlay (for debugging) */}
      {isDemoActive && demoState && process.env.NODE_ENV === 'development' && (
        <div className="fixed top-4 left-4 bg-gray-900/90 border border-gray-700 rounded-lg p-3 text-xs text-gray-300 max-w-xs">
          <h4 className="font-semibold mb-2">Demo State</h4>
          <div className="space-y-1">
            <div>Incidents: {demoState.incidents.length}</div>
            <div>Alerts: {demoState.alerts.length}</div>
            <div>Notifications: {demoState.notifications.length}</div>
            <div>Critical Alerts: {demoState.metrics.criticalAlerts}</div>
          </div>
        </div>
      )}
    </>
  );
}