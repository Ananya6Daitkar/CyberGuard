'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  RotateCcw,
  HelpCircle,
  CheckCircle,
  ArrowRight,
  Lightbulb
} from 'lucide-react';

export interface TourStep {
  id: string;
  title: string;
  content: string;
  target: string; // CSS selector for the element to highlight
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: 'click' | 'hover' | 'none';
  delay?: number; // Delay before showing this step (in ms)
  optional?: boolean;
  category?: 'navigation' | 'feature' | 'data' | 'action';
}

interface GuidedTourProps {
  steps: TourStep[];
  isActive: boolean;
  onComplete: () => void;
  onSkip: () => void;
  onClose: () => void;
  autoPlay?: boolean;
  showProgress?: boolean;
}

const TOUR_THEMES = {
  navigation: {
    color: 'bg-blue-500',
    icon: <ArrowRight className="w-4 h-4" />,
    accent: 'border-blue-500'
  },
  feature: {
    color: 'bg-green-500',
    icon: <Lightbulb className="w-4 h-4" />,
    accent: 'border-green-500'
  },
  data: {
    color: 'bg-purple-500',
    icon: <HelpCircle className="w-4 h-4" />,
    accent: 'border-purple-500'
  },
  action: {
    color: 'bg-orange-500',
    icon: <Play className="w-4 h-4" />,
    accent: 'border-orange-500'
  }
};

export default function GuidedTour({ 
  steps, 
  isActive, 
  onComplete, 
  onSkip, 
  onClose,
  autoPlay = false,
  showProgress = true
}: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [highlightedElement, setHighlightedElement] = useState<HTMLElement | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  
  const overlayRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const autoPlayTimer = useRef<NodeJS.Timeout | null>(null);

  const currentStepData = steps[currentStep];
  const theme = currentStepData?.category ? TOUR_THEMES[currentStepData.category] : TOUR_THEMES.feature;

  // Calculate tooltip position based on target element and preferred position
  const calculateTooltipPosition = useCallback((element: HTMLElement, position: string) => {
    const rect = element.getBoundingClientRect();
    const tooltipRect = tooltipRef.current?.getBoundingClientRect();
    const tooltipWidth = tooltipRect?.width || 320;
    const tooltipHeight = tooltipRect?.height || 200;
    
    const padding = 20;
    let x = 0, y = 0;

    switch (position) {
      case 'top':
        x = rect.left + (rect.width / 2) - (tooltipWidth / 2);
        y = rect.top - tooltipHeight - padding;
        break;
      case 'bottom':
        x = rect.left + (rect.width / 2) - (tooltipWidth / 2);
        y = rect.bottom + padding;
        break;
      case 'left':
        x = rect.left - tooltipWidth - padding;
        y = rect.top + (rect.height / 2) - (tooltipHeight / 2);
        break;
      case 'right':
        x = rect.right + padding;
        y = rect.top + (rect.height / 2) - (tooltipHeight / 2);
        break;
      case 'center':
      default:
        x = window.innerWidth / 2 - tooltipWidth / 2;
        y = window.innerHeight / 2 - tooltipHeight / 2;
        break;
    }

    // Ensure tooltip stays within viewport
    x = Math.max(padding, Math.min(x, window.innerWidth - tooltipWidth - padding));
    y = Math.max(padding, Math.min(y, window.innerHeight - tooltipHeight - padding));

    return { x, y };
  }, []);

  // Highlight target element and position tooltip
  const highlightStep = useCallback((step: TourStep) => {
    // Remove previous highlight
    if (highlightedElement) {
      highlightedElement.style.position = '';
      highlightedElement.style.zIndex = '';
      highlightedElement.classList.remove('tour-highlight');
    }

    if (step.target === 'center' || !step.target) {
      setHighlightedElement(null);
      setTooltipPosition(calculateTooltipPosition(document.body, 'center'));
      return;
    }

    const element = document.querySelector(step.target) as HTMLElement;
    if (!element) {
      console.warn(`Tour target not found: ${step.target}`);
      setTooltipPosition(calculateTooltipPosition(document.body, 'center'));
      return;
    }

    // Highlight the element
    element.classList.add('tour-highlight');
    element.style.position = 'relative';
    element.style.zIndex = '1001';
    
    setHighlightedElement(element);

    // Scroll element into view
    element.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'center',
      inline: 'center'
    });

    // Calculate tooltip position
    setTimeout(() => {
      const position = calculateTooltipPosition(element, step.position);
      setTooltipPosition(position);
    }, 100);
  }, [highlightedElement, calculateTooltipPosition]);

  // Auto-play functionality
  useEffect(() => {
    if (isPlaying && isActive && currentStep < steps.length - 1) {
      const delay = currentStepData?.delay || 3000;
      autoPlayTimer.current = setTimeout(() => {
        handleNext();
      }, delay);
    }

    return () => {
      if (autoPlayTimer.current) {
        clearTimeout(autoPlayTimer.current);
      }
    };
  }, [isPlaying, isActive, currentStep, steps.length, currentStepData]);

  // Initialize tour
  useEffect(() => {
    if (isActive && steps.length > 0) {
      setIsVisible(true);
      highlightStep(steps[0]);
    } else {
      setIsVisible(false);
      // Clean up highlights
      if (highlightedElement) {
        highlightedElement.style.position = '';
        highlightedElement.style.zIndex = '';
        highlightedElement.classList.remove('tour-highlight');
      }
    }

    return () => {
      // Cleanup on unmount
      document.querySelectorAll('.tour-highlight').forEach(el => {
        el.classList.remove('tour-highlight');
        (el as HTMLElement).style.position = '';
        (el as HTMLElement).style.zIndex = '';
      });
    };
  }, [isActive, steps, highlightStep]);

  // Update highlight when step changes
  useEffect(() => {
    if (isActive && currentStepData) {
      highlightStep(currentStepData);
    }
  }, [currentStep, currentStepData, isActive, highlightStep]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCompletedSteps(prev => new Set(Array.from(prev).concat(currentStep)));
      setCurrentStep(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    setCompletedSteps(prev => new Set(Array.from(prev).concat(currentStep)));
    setIsPlaying(false);
    onComplete();
  };

  const handleSkip = () => {
    setIsPlaying(false);
    onSkip();
  };

  const handleClose = () => {
    setIsPlaying(false);
    onClose();
  };

  const toggleAutoPlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setCurrentStep(0);
    setCompletedSteps(new Set());
    setIsPlaying(false);
    if (steps.length > 0) {
      highlightStep(steps[0]);
    }
  };

  const goToStep = (stepIndex: number) => {
    setCurrentStep(stepIndex);
    setIsPlaying(false);
  };

  if (!isActive || !isVisible || steps.length === 0) {
    return null;
  }

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <>
      {/* Overlay */}
      <div 
        ref={overlayRef}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[1000] tour-overlay"
        style={{ pointerEvents: 'none' }}
      />

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className={`fixed z-[1002] max-w-sm bg-gray-900 border-2 ${theme.accent} rounded-xl shadow-2xl tour-tooltip`}
        style={{
          left: `${tooltipPosition.x}px`,
          top: `${tooltipPosition.y}px`,
          pointerEvents: 'auto'
        }}
      >
        {/* Header */}
        <div className={`${theme.color} px-4 py-3 rounded-t-lg`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {theme.icon}
              <h3 className="font-semibold text-white text-sm">
                {currentStepData?.title}
              </h3>
            </div>
            <button
              onClick={handleClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          {showProgress && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-white/80 mb-1">
                <span>Step {currentStep + 1} of {steps.length}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-1">
                <div 
                  className="bg-white h-1 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-gray-300 text-sm leading-relaxed mb-4">
            {currentStepData?.content}
          </p>

          {/* Action hint */}
          {currentStepData?.action && currentStepData.action !== 'none' && (
            <div className="mb-4 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-yellow-400 text-xs">
                💡 Try to {currentStepData.action} the highlighted element
              </p>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="flex items-center space-x-1 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed text-white rounded-lg text-xs transition-colors"
              >
                <ChevronLeft className="w-3 h-3" />
                <span>Previous</span>
              </button>

              <button
                onClick={toggleAutoPlay}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  isPlaying 
                    ? 'bg-orange-500 hover:bg-orange-600 text-white' 
                    : 'bg-gray-700 hover:bg-gray-600 text-white'
                }`}
                title={isPlaying ? 'Pause auto-play' : 'Start auto-play'}
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>

              <button
                onClick={handleReset}
                className="p-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-xs transition-colors"
                title="Restart tour"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleSkip}
                className="px-3 py-1.5 text-gray-400 hover:text-white text-xs transition-colors"
              >
                Skip Tour
              </button>
              
              <button
                onClick={handleNext}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  currentStep === steps.length - 1
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : `${theme.color} hover:opacity-90 text-white`
                }`}
              >
                <span>{currentStep === steps.length - 1 ? 'Complete' : 'Next'}</span>
                {currentStep === steps.length - 1 ? (
                  <CheckCircle className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Step indicators */}
        {showProgress && steps.length > 1 && (
          <div className="px-4 pb-3">
            <div className="flex items-center justify-center space-x-1">
              {steps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToStep(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-200 ${
                    index === currentStep
                      ? theme.color.replace('bg-', 'bg-') + ' scale-125'
                      : completedSteps.has(index)
                      ? 'bg-green-500'
                      : 'bg-gray-600 hover:bg-gray-500'
                  }`}
                  title={`Go to step ${index + 1}: ${steps[index].title}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Global styles for tour highlighting */}
      <style jsx global>{`
        .tour-highlight {
          box-shadow: 0 0 0 4px rgba(6, 182, 212, 0.5), 0 0 0 8px rgba(6, 182, 212, 0.2) !important;
          border-radius: 8px !important;
          transition: all 0.3s ease !important;
        }
        
        .tour-overlay {
          animation: fadeIn 0.3s ease-out;
        }
        
        .tour-tooltip {
          animation: slideIn 0.3s ease-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideIn {
          from { 
            opacity: 0; 
            transform: translateY(-10px) scale(0.95); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          }
        }
      `}</style>
    </>
  );
}