'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Alert, AlertStatus, SeverityLevel } from '@/types/fraud';
import { 
  X, 
  AlertTriangle, 
  Bell, 
  BellOff, 
  Volume2, 
  VolumeX,
  Eye,
  CheckCircle,
  Clock,
  Minimize2,
  Maximize2
} from 'lucide-react';

interface NotificationAlert extends Alert {
  notificationId: string;
  showTime: Date;
  isRead: boolean;
}

interface AlertNotificationSystemProps {
  onAlertClick?: (alert: Alert) => void;
  onStatusUpdate?: (alertId: string, status: AlertStatus) => void;
}

const NOTIFICATION_DURATION = 10000;
const MAX_VISIBLE_NOTIFICATIONS = 3;
const SOUND_COOLDOWN = 2000;

const getSeverityColor = (severity: SeverityLevel) => {
  switch (severity) {
    case SeverityLevel.CRITICAL:
      return 'border-red-500 bg-red-500/10';
    case SeverityLevel.HIGH:
      return 'border-orange-500 bg-orange-500/10';
    case SeverityLevel.MEDIUM:
      return 'border-yellow-500 bg-yellow-500/10';
    case SeverityLevel.LOW:
      return 'border-blue-500 bg-blue-500/10';
    default:
      return 'border-gray-500 bg-gray-500/10';
  }
};

export default function AlertNotificationSystem({ 
  onAlertClick, 
  onStatusUpdate 
}: AlertNotificationSystemProps) {
  const [notifications, setNotifications] = useState<NotificationAlert[]>([]);
  const [isEnabled, setIsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  if (!isEnabled) return null;

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-2 rounded-lg border transition-colors ${
            soundEnabled 
              ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400' 
              : 'bg-gray-800/50 border-gray-700 text-gray-400'
          }`}
          title={soundEnabled ? 'Disable sound' : 'Enable sound'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          onClick={() => setIsEnabled(!isEnabled)}
          className={`relative p-2 rounded-lg border transition-colors ${
            isEnabled 
              ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400' 
              : 'bg-gray-800/50 border-gray-700 text-gray-400'
          }`}
          title={isEnabled ? 'Disable notifications' : 'Enable notifications'}
        >
          {isEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}