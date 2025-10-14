'use client';

import React, { useState } from 'react';
import TourManager from './TourManager';
import { HelpCircle, BookOpen, Play } from 'lucide-react';

interface TourTriggerProps {
  currentPage?: string;
  variant?: 'button' | 'fab' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function TourTrigger({ 
  currentPage, 
  variant = 'button', 
  size = 'md',
  className = '' 
}: TourTriggerProps) {
  const [isTourOpen, setIsTourOpen] = useState(false);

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
      flex items-center space-x-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg 
      transition-all duration-200 font-medium shadow-lg hover:shadow-xl
      ${getSizeClasses()} ${className}
    `;

    return (
      <button
        onClick={() => setIsTourOpen(true)}
        className={baseClasses}
        title="Start guided tour"
      >
        <BookOpen className={getIconSize()} />
        <span>Take a Tour</span>
      </button>
    );
  };

  const renderFab = () => {
    const baseClasses = `
      fixed bottom-6 right-6 bg-cyan-500 hover:bg-cyan-600 text-white rounded-full 
      shadow-lg hover:shadow-xl transition-all duration-200 z-40 group
      ${getSizeClasses()} ${className}
    `;

    return (
      <button
        onClick={() => setIsTourOpen(true)}
        className={baseClasses}
        title="Start guided tour"
      >
        <HelpCircle className={`${getIconSize()} group-hover:rotate-12 transition-transform`} />
        
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Need help? Take a tour!
          <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      </button>
    );
  };

  const renderIcon = () => {
    const baseClasses = `
      text-gray-400 hover:text-cyan-400 transition-colors cursor-pointer
      ${className}
    `;

    return (
      <button
        onClick={() => setIsTourOpen(true)}
        className={baseClasses}
        title="Start guided tour"
      >
        <HelpCircle className={getIconSize()} />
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
      
      <TourManager
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        currentPage={currentPage}
      />
    </>
  );
}