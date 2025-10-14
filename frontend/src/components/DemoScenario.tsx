'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Alert, FraudIncident, SeverityLevel, FraudType, AlertStatus } from '@/types/fraud';
import DemoControlPanel from './DemoControlPanel';
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  FastForward,
  AlertTriangle,
  MapPin,
  Clock,
  DollarSign,
  Users,
  TrendingUp,
  Activity,
  Zap
} from 'lucide-react';

interface DemoEvent {
  id: string;
  type: 'incident' | 'alert' | 'notification' | 'update' | 'resolution';
  timestamp: number; // Relative time in seconds from demo start
  title: string;
  description: string;
  data: any;
  severity?: SeverityLevel;
  location?: string;
  amount?: number;
  autoAdvance?: boolean;
}

interface DemoScenarioData {
  id: string;
  name: string;
  description: string;
  duration: number; // Total duration in seconds
  events: DemoEvent[];
  initialState: {
    incidents: FraudIncident[];
    alerts: Alert[];
    metrics: {
      totalIncidents: number;
      totalAmount: number;
      activeHotspots: number;
      criticalAlerts: number;
    };
  };
}

interface DemoScenarioProps {
  scenario: DemoScenarioData;
  isActive: boolean;
  onEvent: (event: DemoEvent) => void;
  onComplete: () => void;
  onStop: () => void;
  onExit: () => void;
  speed?: number; // Playback speed multiplier (1 = normal, 2 = 2x speed, etc.)
}

const DEMO_SCENARIOS: DemoScenarioData[] = [
  {
    id: 'major-fraud-outbreak',
    name: 'Major Fraud Outbreak Response',
    description: 'Experience how the system detects and responds to a coordinated fraud attack across multiple locations',
    duration: 180, // 3 minutes
    events: [
      {
        id: 'initial-incident',
        type: 'incident',
        timestamp: 5,
        title: 'First Suspicious Transaction',
        description: 'ATM fraud detected in Mumbai - ₹50,000 withdrawal',
        data: {
          type: FraudType.ATM,
          amount: 50000,
          location: { city: 'Mumbai', state: 'Maharashtra' },
          severity: SeverityLevel.MEDIUM
        },
        severity: SeverityLevel.MEDIUM,
        location: 'Mumbai, Maharashtra',
        amount: 50000
      },
      {
        id: 'pattern-detection',
        type: 'alert',
        timestamp: 15,
        title: 'Pattern Recognition Alert',
        description: 'System detects similar fraud patterns in nearby locations',
        data: {
          type: 'SUSPICIOUS_ACTIVITY',
          severity: SeverityLevel.HIGH,
          relatedIncidents: 3
        },
        severity: SeverityLevel.HIGH,
        autoAdvance: true
      },
      {
        id: 'escalation',
        type: 'notification',
        timestamp: 25,
        title: 'Critical Alert Generated',
        description: 'Multiple incidents detected - escalating to critical status',
        data: {
          alertCount: 5,
          totalAmount: 250000
        },
        severity: SeverityLevel.CRITICAL
      },
      {
        id: 'geographic-spread',
        type: 'incident',
        timestamp: 40,
        title: 'Geographic Expansion',
        description: 'Similar fraud patterns detected in Delhi and Bangalore',
        data: {
          locations: ['Delhi', 'Bangalore'],
          incidentCount: 8,
          totalAmount: 400000
        },
        severity: SeverityLevel.CRITICAL,
        amount: 400000
      },
      {
        id: 'hotspot-formation',
        type: 'update',
        timestamp: 60,
        title: 'Hotspot Formation',
        description: 'System identifies high-risk zones and creates hotspot alerts',
        data: {
          hotspotsCreated: 3,
          riskLevel: 'HIGH'
        },
        severity: SeverityLevel.HIGH
      },
      {
        id: 'analyst-response',
        type: 'update',
        timestamp: 80,
        title: 'Analyst Investigation',
        description: 'Security team begins investigation and implements countermeasures',
        data: {
          assignedAnalysts: 3,
          status: 'INVESTIGATING'
        }
      },
      {
        id: 'countermeasures',
        type: 'update',
        timestamp: 120,
        title: 'Countermeasures Deployed',
        description: 'Fraud prevention measures activated, blocking suspicious transactions',
        data: {
          blockedTransactions: 15,
          preventedLoss: 750000
        },
        severity: SeverityLevel.MEDIUM
      },
      {
        id: 'resolution',
        type: 'resolution',
        timestamp: 160,
        title: 'Incident Resolution',
        description: 'Fraud ring identified and neutralized, systems returning to normal',
        data: {
          resolvedIncidents: 12,
          totalRecovered: 300000,
          status: 'RESOLVED'
        },
        severity: SeverityLevel.LOW
      }
    ],
    initialState: {
      incidents: [],
      alerts: [],
      metrics: {
        totalIncidents: 1247,
        totalAmount: 45678900,
        activeHotspots: 23,
        criticalAlerts: 2
      }
    }
  },
  {
    id: 'upi-fraud-surge',
    name: 'UPI Fraud Surge Detection',
    description: 'Watch how the system identifies and responds to a sudden increase in UPI fraud attempts',
    duration: 120, // 2 minutes
    events: [
      {
        id: 'upi-spike-start',
        type: 'incident',
        timestamp: 10,
        title: 'UPI Transaction Anomaly',
        description: 'Unusual spike in UPI fraud attempts detected',
        data: {
          type: FraudType.UPI,
          transactionCount: 25,
          amount: 125000
        },
        severity: SeverityLevel.MEDIUM,
        amount: 125000
      },
      {
        id: 'ml-detection',
        type: 'alert',
        timestamp: 30,
        title: 'ML Algorithm Alert',
        description: 'Machine learning model detects coordinated attack pattern',
        data: {
          confidence: 0.89,
          predictedLoss: 500000
        },
        severity: SeverityLevel.HIGH,
        autoAdvance: true
      },
      {
        id: 'real-time-blocking',
        type: 'update',
        timestamp: 60,
        title: 'Real-time Blocking',
        description: 'Automated systems block suspicious UPI transactions',
        data: {
          blockedTransactions: 45,
          preventedAmount: 300000
        },
        severity: SeverityLevel.MEDIUM
      },
      {
        id: 'trend-analysis',
        type: 'update',
        timestamp: 90,
        title: 'Trend Analysis Complete',
        description: 'System identifies attack vectors and updates security rules',
        data: {
          rulesUpdated: 8,
          effectivenesss: '95%'
        }
      }
    ],
    initialState: {
      incidents: [],
      alerts: [],
      metrics: {
        totalIncidents: 1247,
        totalAmount: 45678900,
        activeHotspots: 23,
        criticalAlerts: 1
      }
    }
  }
];

export default function DemoScenario({ 
  scenario, 
  isActive, 
  onEvent, 
  onComplete, 
  onStop,
  onExit,
  speed = 1 
}: DemoScenarioProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [processedEvents, setProcessedEvents] = useState<Set<string>>(new Set());
  const [currentEvent, setCurrentEvent] = useState<DemoEvent | null>(null);
  const [demoSpeed, setDemoSpeed] = useState(speed);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // Calculate progress
  const progress = (currentTime / scenario.duration) * 100;
  const remainingTime = Math.max(0, scenario.duration - currentTime);

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Process events at current time
  const processEvents = useCallback(() => {
    const eventsToProcess = scenario.events.filter(event => 
      event.timestamp <= currentTime && !processedEvents.has(event.id)
    );

    eventsToProcess.forEach(event => {
      setCurrentEvent(event);
      onEvent(event);
      setProcessedEvents(prev => new Set(Array.from(prev).concat(event.id)));
      
      // Auto-advance for certain event types
      if (event.autoAdvance) {
        setTimeout(() => setCurrentEvent(null), 2000);
      }
    });
  }, [currentTime, scenario.events, processedEvents, onEvent]);

  // Main timer effect
  useEffect(() => {
    if (isActive && isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + (0.1 * demoSpeed);
          if (newTime >= scenario.duration) {
            setIsPlaying(false);
            onComplete();
            return scenario.duration;
          }
          return newTime;
        });
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, isPlaying, demoSpeed, scenario.duration, onComplete]);

  // Process events when time changes
  useEffect(() => {
    if (isActive) {
      processEvents();
    }
  }, [currentTime, isActive, processEvents]);

  // Reset when scenario changes
  useEffect(() => {
    if (isActive) {
      setCurrentTime(0);
      setIsPlaying(false);
      setProcessedEvents(new Set());
      setCurrentEvent(null);
      startTimeRef.current = Date.now();
    }
  }, [scenario.id, isActive]);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    setProcessedEvents(new Set());
    setCurrentEvent(null);
    onStop();
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    setProcessedEvents(new Set());
    setCurrentEvent(null);
  };

  const handleSeek = (newTime: number) => {
    setCurrentTime(newTime);
    // Reset processed events for events after the new time
    const eventsToReset = scenario.events.filter(event => event.timestamp > newTime);
    setProcessedEvents(prev => {
      const newSet = new Set(prev);
      eventsToReset.forEach(event => newSet.delete(event.id));
      return newSet;
    });
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'incident':
        return <AlertTriangle className="w-4 h-4" />;
      case 'alert':
        return <Zap className="w-4 h-4" />;
      case 'notification':
        return <Activity className="w-4 h-4" />;
      case 'update':
        return <TrendingUp className="w-4 h-4" />;
      case 'resolution':
        return <Clock className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity?: SeverityLevel) => {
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

  if (!isActive) return null;

  return (
    <>
      {/* Current Event Notification */}
      {currentEvent && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[55] max-w-md w-full mx-4">
          <div className={`p-4 rounded-lg border backdrop-blur-sm ${getSeverityColor(currentEvent.severity)} animate-pulse`}>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">
                {getEventIcon(currentEvent.type)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-white text-sm mb-1">
                  {currentEvent.title}
                </h4>
                <p className="text-sm opacity-90">
                  {currentEvent.description}
                </p>
                {(currentEvent.location || currentEvent.amount) && (
                  <div className="flex items-center space-x-4 mt-2 text-xs opacity-75">
                    {currentEvent.location && (
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{currentEvent.location}</span>
                      </div>
                    )}
                    {currentEvent.amount && (
                      <div className="flex items-center space-x-1">
                        <DollarSign className="w-3 h-3" />
                        <span>₹{currentEvent.amount.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Demo Control Panel */}
      <DemoControlPanel
        isActive={isActive}
        isPlaying={isPlaying}
        currentTime={currentTime}
        totalDuration={scenario.duration}
        speed={demoSpeed}
        soundEnabled={soundEnabled}
        onPlay={handlePlay}
        onPause={handlePause}
        onStop={handleStop}
        onReset={handleReset}
        onSpeedChange={setDemoSpeed}
        onSoundToggle={() => setSoundEnabled(!soundEnabled)}
        onSeek={handleSeek}
        onExit={onExit}
        scenarioName={scenario.name}
        eventsProcessed={processedEvents.size}
        totalEvents={scenario.events.length}
      />
    </>
  );
}

export { DEMO_SCENARIOS };
export type { DemoScenarioData, DemoEvent };