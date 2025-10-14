'use client';

import React, { useState } from 'react';
import DemoManager from './DemoManager';
import { DemoEvent } from './DemoScenario';
import { Play, Zap, Monitor } from 'lucide-react';

interface DemoTriggerProps {
  variant?: 'button' | 'fab' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onDemoEvent?: (event: DemoEvent) => void;
  onDemoStateChange?: (isActive: boolean) => void;
}

export default function DemoTrigger({ 
  variant = 'button', 
  size = 'md',
  className = '',
  onDemoEvent,
  onDemoStateChange
}: DemoTriggerProps) {
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'p-2 text-sm';
      case 'lg':
        return 'p-4 text-lg';
      default:
        return 'p-3 text-base';
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4';
      case 'lg':
        return 'w-6 h-6';
      default:
        return 'w-5 h-5';
    }
  };

  const renderButton = () => {
    const baseClasses = `
      flex items-center space-x-2 bg-gradient-to-r from-yellow-500 to-orange-500 
      hover:from-yellow-600 hover:to-orange-600 text-white rounded-lg 
      transition-all duration-200 font-medium shadow-lg hover:shadow-xl
      ${getSizeClasses()} ${className}
    `;

    return (
      <button
        onClick={() => setIsDemoOpen(true)}
        className={baseClasses}
        title="Start demo scenario"
      >
        <Zap className={getIconSize()} />
        <span>Demo Mode</span>
      </button>
    );
  };

  const renderFab = () => {
    const baseClasses = `
      fixed bottom-20 right-6 bg-gradient-to-r from-yellow-500 to-orange-500 
      hover:from-yellow-600 hover:to-orange-600 text-white rounded-full 
      shadow-lg hover:shadow-xl transition-all duration-200 z-40 group
      ${getSizeClasses()} ${className}
    `;

    return (
      <button
        onClick={() => setIsDemoOpen(true)}
        className={baseClasses}
        title="Start demo scenario"
      >
        <Monitor className={`${getIconSize()} group-hover:scale-110 transition-transform`} />
        
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Experience demo scenarios
          <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      </button>
    );
  };

  const renderIcon = () => {
    const baseClasses = `
      text-gray-400 hover:text-yellow-400 transition-colors cursor-pointer
      ${className}
    `;

    return (
      <button
        onClick={() => setIsDemoOpen(true)}
        className={baseClasses}
        title="Start demo scenario"
      >
        <Play className={getIconSize()} />
      </button>
    );
  };

  const renderTrigger = () => {
    switch (variant) {
      case 'fab':
        return renderFab();
      case 'icon':
        return renderIcon();
      default:
        return renderButton();
    }
  };

  return (
    <>
      {renderTrigger()}
      
      <DemoManager
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        onDemoEvent={onDemoEvent}
        onDemoStateChange={onDemoStateChange}
      />
    </>
  );
}