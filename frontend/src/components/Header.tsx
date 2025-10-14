'use client';

import { useState, useEffect } from 'react';
import { Menu, Bell, Search, Wifi, WifiOff } from 'lucide-react';
import { authUtils } from '@/lib/auth';
import NotificationIndicator from './NotificationIndicator';
import { getActiveAlerts, getAlertsBySeverity } from '@/data/mockAlerts';
import { SeverityLevel } from '@/types/fraud';

interface HeaderProps {
  onMenuToggle: () => void;
  onNotificationClick?: () => void;
}

export default function Header({ onMenuToggle, onNotificationClick }: HeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOnline, setIsOnline] = useState(true);
  const user = authUtils.getUser();
  
  // Get real alert counts
  const activeAlerts = getActiveAlerts();
  const alertsBySeverity = getAlertsBySeverity();
  const criticalCount = alertsBySeverity[SeverityLevel.CRITICAL] || 0;
  const unreadCount = activeAlerts.length;

  useEffect(() => {
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Monitor online status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(timer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700/50 px-3 sm:px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center space-x-2 sm:space-x-4 flex-1 min-w-0">
          {/* Mobile Menu Button */}
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-700/50 transition-colors flex-shrink-0"
            data-testid="mobile-menu-button"
          >
            <Menu className="w-5 h-5 text-gray-400" />
          </button>

          {/* Search Bar - Responsive width */}
          <div className="hidden md:flex items-center space-x-3 flex-1 max-w-xs lg:max-w-sm">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search incidents, alerts..."
                className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200"
              />
            </div>
          </div>
        </div>

        {/* Center Section - Time & Date - More responsive */}
        <div className="hidden xl:flex flex-col items-center flex-shrink-0 mx-4">
          <div className="text-lg font-mono text-cyan-400 cyber-text-glow">
            {formatTime(currentTime)}
          </div>
          <div className="text-xs text-gray-400">
            {formatDate(currentTime)}
          </div>
        </div>

        {/* Right Section - Responsive spacing and hiding */}
        <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4 flex-shrink-0">
          {/* Connection Status - Hide on small screens */}
          <div className="hidden sm:flex items-center space-x-2">
            {isOnline ? (
              <Wifi className="w-4 h-4 text-green-400" />
            ) : (
              <WifiOff className="w-4 h-4 text-red-400" />
            )}
            <span className={`text-xs ${isOnline ? 'text-green-400' : 'text-red-400'} hidden lg:inline`}>
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>

          {/* Notifications */}
          <div data-tour="notifications">
            <NotificationIndicator
              unreadCount={unreadCount}
              criticalCount={criticalCount}
              onClick={onNotificationClick}
            />
          </div>

          {/* User Info - Responsive display */}
          <div className="hidden md:flex items-center space-x-3 px-2 lg:px-3 py-2 rounded-lg bg-gray-700/30">
            <div className="w-8 h-8 bg-cyan-500/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-cyan-400">
                {user?.name?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="text-sm hidden lg:block min-w-0">
              <div className="text-gray-200 font-medium truncate">{user?.name}</div>
              <div className="text-gray-400 text-xs truncate">{user?.role}</div>
            </div>
          </div>

          {/* System Status Indicator - Responsive text */}
          <div className="flex items-center space-x-2 px-2 sm:px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/30">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-400 font-medium hidden sm:inline">SECURE</span>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden mt-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200"
          />
        </div>
      </div>

      {/* Mobile Time Display */}
      <div className="xl:hidden mt-2 text-center">
        <div className="text-sm font-mono text-cyan-400 cyber-text-glow">
          {formatTime(currentTime)}
        </div>
      </div>
    </header>
  );
}