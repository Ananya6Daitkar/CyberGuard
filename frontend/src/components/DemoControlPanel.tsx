'use client';

import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  X, 
  Settings, 
  Volume2, 
  VolumeX,
  FastForward,
  SkipForward,
  Minimize2,
  Maximize2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';

interface DemoControlPanelProps {
  isActive: boolean;
  isPlaying: boolean;
  currentTime: number;
  totalDuration: number;
  speed: number;
  soundEnabled: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onSoundToggle: () => void;
  onSeek: (time: number) => void;
  onExit: () => void;
  scenarioName?: string;
  eventsProcessed?: number;
  totalEvents?: number;
}

export default function DemoControlPanel({
  isActive,
  isPlaying,
  currentTime,
  totalDuration,
  speed,
  soundEnabled,
  onPlay,
  onPause,
  onStop,
  onReset,
  onSpeedChange,
  onSoundToggle,
  onSeek,
  onExit,
  scenarioName = 'Demo Scenario',
  eventsProcessed = 0,
  totalEvents = 0
}: DemoControlPanelProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const progress = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;
  const remainingTime = Math.max(0, totalDuration - currentTime);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * totalDuration;
    onSeek(newTime);
  };

  const handleSpeedChange = (newSpeed: number) => {
    onSpeedChange(newSpeed);
    setShowSettings(false);
  };

  const handleExitConfirm = () => {
    setShowExitConfirm(false);
    onExit();
  };

  const handleExitCancel = () => {
    setShowExitConfirm(false);
  };

  // Auto-hide settings panel after 3 seconds of inactivity
  useEffect(() => {
    if (showSettings) {
      const timer = setTimeout(() => {
        setShowSettings(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showSettings]);

  if (!isActive) return null;

  return (
    <>
      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Exit Demo?</h3>
                <p className="text-gray-400 text-sm">This will stop the current demo scenario</p>
              </div>
            </div>
            
            <p className="text-gray-300 mb-6">
              Are you sure you want to exit the demo? Your progress will be lost and you'll return to the normal dashboard.
            </p>
            
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={handleExitCancel}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExitConfirm}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
              >
                Exit Demo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Control Panel */}
      <div className={`fixed bottom-4 left-4 right-4 z-50 transition-all duration-300 ${
        isMinimized ? 'transform translate-y-16' : ''
      }`}>
        {/* Settings Panel */}
        {showSettings && !isMinimized && (
          <div className="mb-4 max-w-md mx-auto">
            <div className="bg-gray-800/95 backdrop-blur-sm border border-gray-700 rounded-lg p-4">
              <h4 className="text-white font-medium mb-3 flex items-center space-x-2">
                <Settings className="w-4 h-4" />
                <span>Demo Settings</span>
              </h4>
              
              <div className="space-y-3">
                {/* Speed Control */}
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Playback Speed</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[0.5, 1, 1.5, 2].map((speedOption) => (
                      <button
                        key={speedOption}
                        onClick={() => handleSpeedChange(speedOption)}
                        className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                          speed === speedOption
                            ? 'bg-cyan-500 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {speedOption}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sound Control */}
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Audio</label>
                  <button
                    onClick={onSoundToggle}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                      soundEnabled
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    <span className="text-sm">{soundEnabled ? 'Enabled' : 'Disabled'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Control Bar */}
        <div className="bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-xl shadow-2xl">
          {!isMinimized && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-700">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-yellow-500/20 rounded-lg">
                    <Zap className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">{scenarioName}</h3>
                    <div className="flex items-center space-x-4 text-xs text-gray-400">
                      <span>{formatTime(currentTime)} / {formatTime(totalDuration)}</span>
                      <span>{eventsProcessed} / {totalEvents} events</span>
                      <span>{speed}x speed</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-400 text-xs font-medium">DEMO ACTIVE</span>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="px-4 py-3">
                <div 
                  className="w-full bg-gray-700 rounded-full h-3 cursor-pointer relative"
                  onClick={handleSeekClick}
                >
                  <div 
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 h-3 rounded-full transition-all duration-100"
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                  
                  {/* Time tooltip on hover */}
                  <div className="absolute -top-8 left-0 right-0 pointer-events-none">
                    <div className="text-xs text-gray-400 text-center">
                      {remainingTime > 0 && `${formatTime(remainingTime)} remaining`}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Control Buttons */}
          <div className={`flex items-center justify-between p-4 ${isMinimized ? 'border-t-0' : 'border-t border-gray-700'}`}>
            <div className="flex items-center space-x-2">
              {/* Play/Pause */}
              {!isPlaying ? (
                <button
                  onClick={onPlay}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                  title="Play demo"
                >
                  <Play className="w-4 h-4" />
                  {!isMinimized && <span>Play</span>}
                </button>
              ) : (
                <button
                  onClick={onPause}
                  className="flex items-center space-x-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors"
                  title="Pause demo"
                >
                  <Pause className="w-4 h-4" />
                  {!isMinimized && <span>Pause</span>}
                </button>
              )}

              {/* Stop */}
              <button
                onClick={onStop}
                className="flex items-center space-x-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                title="Stop demo"
              >
                <Square className="w-4 h-4" />
                {!isMinimized && <span>Stop</span>}
              </button>

              {/* Reset */}
              <button
                onClick={onReset}
                className="flex items-center space-x-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                title="Reset demo"
              >
                <RotateCcw className="w-4 h-4" />
                {!isMinimized && <span>Reset</span>}
              </button>
            </div>

            <div className="flex items-center space-x-2">
              {/* Settings */}
              {!isMinimized && (
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className={`p-2 rounded-lg transition-colors ${
                    showSettings 
                      ? 'bg-cyan-500 text-white' 
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  }`}
                  title="Demo settings"
                >
                  <Settings className="w-4 h-4" />
                </button>
              )}

              {/* Minimize/Maximize */}
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-colors"
                title={isMinimized ? 'Expand controls' : 'Minimize controls'}
              >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </button>

              {/* Exit */}
              <button
                onClick={() => setShowExitConfirm(true)}
                className="flex items-center space-x-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                title="Exit demo"
              >
                <X className="w-4 h-4" />
                {!isMinimized && <span>Exit</span>}
              </button>
            </div>
          </div>

          {/* Minimized Status */}
          {isMinimized && (
            <div className="px-4 pb-2">
              <div className="flex items-center justify-center space-x-4 text-xs text-gray-400">
                <span>{formatTime(currentTime)}</span>
                <div className="w-16 bg-gray-700 rounded-full h-1">
                  <div 
                    className="bg-cyan-500 h-1 rounded-full"
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                </div>
                <span>{Math.round(progress)}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Emergency Exit Button (Always Visible) */}
      <button
        onClick={() => setShowExitConfirm(true)}
        className="fixed top-4 right-4 p-3 bg-red-500/90 hover:bg-red-600 text-white rounded-full shadow-lg z-[55] transition-all duration-200 hover:scale-110"
        title="Emergency exit demo"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Demo Status Indicator */}
      <div className="fixed top-4 left-4 z-[55]">
        <div className="flex items-center space-x-2 px-3 py-2 bg-yellow-500/90 text-yellow-900 rounded-lg shadow-lg">
          <Zap className="w-4 h-4" />
          <span className="text-sm font-medium">DEMO MODE</span>
        </div>
      </div>
    </>
  );
}