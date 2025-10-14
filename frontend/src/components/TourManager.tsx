'use client';

import React, { useState, useEffect } from 'react';
import GuidedTour, { TourStep } from './GuidedTour';
import { 
  Play, 
  BookOpen, 
  Map, 
  AlertTriangle, 
  FileText,
  X,
  CheckCircle,
  RotateCcw
} from 'lucide-react';

interface TourScenario {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  steps: TourStep[];
  estimatedTime: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface TourManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage?: string;
}

const TOUR_SCENARIOS: TourScenario[] = [
  {
    id: 'dashboard-overview',
    name: 'Dashboard Overview',
    description: 'Learn the basics of navigating the fraud dashboard and understanding key metrics',
    icon: <BookOpen className="w-5 h-5" />,
    estimatedTime: '3-4 minutes',
    difficulty: 'beginner',
    steps: [
      {
        id: 'welcome',
        title: 'Welcome to Cyber Fraud Dashboard',
        content: 'This guided tour will help you understand how to use the fraud detection and analysis system effectively.',
        target: 'center',
        position: 'center',
        category: 'navigation'
      },
      {
        id: 'sidebar',
        title: 'Navigation Sidebar',
        content: 'Use the sidebar to navigate between different sections: Dashboard, Hotspots, Alerts, and Reports.',
        target: '[data-tour="sidebar"]',
        position: 'right',
        action: 'hover',
        category: 'navigation'
      },
      {
        id: 'metrics-cards',
        title: 'Key Metrics Overview',
        content: 'These cards show real-time fraud statistics including total incidents, financial impact, and active hotspots.',
        target: '[data-tour="metrics-cards"]',
        position: 'bottom',
        category: 'data'
      },
      {
        id: 'trend-charts',
        title: 'Fraud Trend Analysis',
        content: 'Interactive charts display fraud patterns over time, helping identify trends and seasonal variations.',
        target: '[data-tour="trend-charts"]',
        position: 'top',
        category: 'data'
      },
      {
        id: 'recent-alerts',
        title: 'Recent Alerts Preview',
        content: 'Monitor the latest fraud alerts and their severity levels. Click on alerts for detailed information.',
        target: '[data-tour="recent-alerts"]',
        position: 'left',
        action: 'click',
        category: 'feature'
      },
      {
        id: 'header-notifications',
        title: 'Notification Center',
        content: 'The notification bell shows unread alerts and critical incidents requiring immediate attention.',
        target: '[data-tour="notifications"]',
        position: 'bottom',
        category: 'feature'
      }
    ]
  },
  {
    id: 'hotspots-exploration',
    name: 'Hotspots & Map Analysis',
    description: 'Explore geographic fraud patterns and understand hotspot analysis features',
    icon: <Map className="w-5 h-5" />,
    estimatedTime: '4-5 minutes',
    difficulty: 'intermediate',
    steps: [
      {
        id: 'map-intro',
        title: 'Interactive Fraud Map',
        content: 'The map shows fraud incidents across India with color-coded severity levels and clustering for high-density areas.',
        target: '[data-tour="fraud-map"]',
        position: 'top',
        category: 'feature'
      },
      {
        id: 'map-controls',
        title: 'Map Controls',
        content: 'Use these controls to toggle between different view modes: incidents, heatmap, and hotspots.',
        target: '[data-tour="map-controls"]',
        position: 'right',
        action: 'click',
        category: 'action'
      },
      {
        id: 'hotspot-markers',
        title: 'Hotspot Markers',
        content: 'Red markers indicate high-risk areas. Click on any marker to see detailed incident information.',
        target: '[data-tour="hotspot-markers"]',
        position: 'bottom',
        action: 'click',
        category: 'data'
      },
      {
        id: 'incident-details',
        title: 'Incident Details Modal',
        content: 'Detailed information about fraud incidents including amount, type, and investigation status.',
        target: '[data-tour="incident-modal"]',
        position: 'center',
        category: 'data'
      }
    ]
  },
  {
    id: 'alerts-management',
    name: 'Alert Management System',
    description: 'Master the alert management workflow from detection to resolution',
    icon: <AlertTriangle className="w-5 h-5" />,
    estimatedTime: '5-6 minutes',
    difficulty: 'intermediate',
    steps: [
      {
        id: 'alerts-list',
        title: 'Alerts Overview',
        content: 'View all fraud alerts with filtering options by status, severity, and date range.',
        target: '[data-tour="alerts-list"]',
        position: 'top',
        category: 'feature'
      },
      {
        id: 'alert-filters',
        title: 'Filtering & Search',
        content: 'Use filters to find specific alerts by status, severity, or search terms.',
        target: '[data-tour="alert-filters"]',
        position: 'bottom',
        action: 'click',
        category: 'action'
      },
      {
        id: 'bulk-actions',
        title: 'Bulk Operations',
        content: 'Select multiple alerts to perform bulk actions like status updates or assignments.',
        target: '[data-tour="bulk-actions"]',
        position: 'right',
        category: 'action'
      },
      {
        id: 'alert-detail',
        title: 'Alert Details',
        content: 'Click on any alert to view comprehensive details, related incidents, and recommended actions.',
        target: '[data-tour="alert-row"]',
        position: 'left',
        action: 'click',
        category: 'feature'
      },
      {
        id: 'status-update',
        title: 'Status Management',
        content: 'Update alert status, add notes, and assign to team members for investigation.',
        target: '[data-tour="status-controls"]',
        position: 'center',
        category: 'action'
      }
    ]
  },
  {
    id: 'reports-generation',
    name: 'Report Generation',
    description: 'Learn to create, customize, and export comprehensive fraud analysis reports',
    icon: <FileText className="w-5 h-5" />,
    estimatedTime: '4-5 minutes',
    difficulty: 'advanced',
    steps: [
      {
        id: 'report-templates',
        title: 'Report Templates',
        content: 'Choose from pre-built templates: Executive Summary, Detailed Analysis, Geographic Report, or Trend Analysis.',
        target: '[data-tour="report-templates"]',
        position: 'bottom',
        category: 'feature'
      },
      {
        id: 'report-filters',
        title: 'Report Filters',
        content: 'Customize your report with date ranges, location filters, fraud types, and severity levels.',
        target: '[data-tour="report-filters"]',
        position: 'top',
        category: 'action'
      },
      {
        id: 'report-preview',
        title: 'Preview & Validation',
        content: 'Preview your report before generation to ensure it meets your requirements.',
        target: '[data-tour="report-preview"]',
        position: 'right',
        category: 'feature'
      },
      {
        id: 'report-export',
        title: 'Export Options',
        content: 'Export reports as PDF for presentations or CSV for data analysis in external tools.',
        target: '[data-tour="export-buttons"]',
        position: 'left',
        category: 'action'
      }
    ]
  }
];

export default function TourManager({ isOpen, onClose, currentPage }: TourManagerProps) {
  const [selectedTour, setSelectedTour] = useState<TourScenario | null>(null);
  const [isTourActive, setIsTourActive] = useState(false);
  const [completedTours, setCompletedTours] = useState<Set<string>>(new Set());

  // Load completed tours from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('completed-tours');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCompletedTours(new Set(parsed));
      } catch (error) {
        console.error('Failed to load completed tours:', error);
      }
    }
  }, []);

  // Save completed tours to localStorage
  const saveCompletedTours = (tours: Set<string>) => {
    localStorage.setItem('completed-tours', JSON.stringify(Array.from(tours)));
  };

  const startTour = (scenario: TourScenario) => {
    setSelectedTour(scenario);
    setIsTourActive(true);
  };

  const handleTourComplete = () => {
    if (selectedTour) {
      const newCompleted = new Set(Array.from(completedTours).concat(selectedTour.id));
      setCompletedTours(newCompleted);
      saveCompletedTours(newCompleted);
    }
    setIsTourActive(false);
    setSelectedTour(null);
  };

  const handleTourSkip = () => {
    setIsTourActive(false);
    setSelectedTour(null);
  };

  const handleTourClose = () => {
    setIsTourActive(false);
    setSelectedTour(null);
  };

  const resetProgress = () => {
    setCompletedTours(new Set());
    localStorage.removeItem('completed-tours');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'intermediate':
        return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'advanced':
        return 'text-red-400 bg-red-500/10 border-red-500/30';
      default:
        return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  // Filter tours based on current page
  const relevantTours = TOUR_SCENARIOS.filter(tour => {
    if (!currentPage) return true;
    
    switch (currentPage) {
      case 'dashboard':
        return tour.id === 'dashboard-overview';
      case 'hotspots':
        return tour.id === 'hotspots-exploration';
      case 'alerts':
        return tour.id === 'alerts-management';
      case 'reports':
        return tour.id === 'reports-generation';
      default:
        return true;
    }
  });

  if (!isOpen && !isTourActive) return null;

  return (
    <>
      {/* Tour Selection Modal */}
      {isOpen && !isTourActive && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div>
                <h2 className="text-2xl font-bold text-white">Guided Tours</h2>
                <p className="text-gray-400 mt-1">Learn how to use the Cyber Fraud Dashboard effectively</p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={resetProgress}
                  className="flex items-center space-x-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm"
                  title="Reset all tour progress"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Progress</span>
                </button>
                <button
                  onClick={onClose}
                  className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Progress Summary */}
            <div className="p-6 border-b border-gray-700 bg-gray-800/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-white">Your Progress</h3>
                <span className="text-sm text-gray-400">
                  {completedTours.size} of {TOUR_SCENARIOS.length} tours completed
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-cyan-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(completedTours.size / TOUR_SCENARIOS.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Tour List */}
            <div className="p-6 overflow-y-auto max-h-96">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {relevantTours.map((tour) => (
                  <div
                    key={tour.id}
                    className="card-cyber hover:border-cyan-500/50 transition-all duration-200 cursor-pointer group"
                    onClick={() => startTour(tour)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-cyan-500/20 rounded-lg group-hover:bg-cyan-500/30 transition-colors">
                        {tour.icon}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-white group-hover:text-cyan-400 transition-colors">
                            {tour.name}
                          </h4>
                          {completedTours.has(tour.id) && (
                            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                          )}
                        </div>
                        
                        <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                          {tour.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(tour.difficulty)}`}>
                              {tour.difficulty}
                            </span>
                            <span className="text-xs text-gray-500">{tour.estimatedTime}</span>
                          </div>
                          
                          <div className="flex items-center space-x-1 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="w-4 h-4" />
                            <span className="text-sm">Start Tour</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {relevantTours.length === 0 && (
                <div className="text-center py-8">
                  <BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-400 mb-2">No tours available</h3>
                  <p className="text-gray-500">Tours will be available based on the current page</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-700 bg-gray-800/30">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">
                  💡 Tours adapt to your current page and show relevant features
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

      {/* Active Tour */}
      {selectedTour && (
        <GuidedTour
          steps={selectedTour.steps}
          isActive={isTourActive}
          onComplete={handleTourComplete}
          onSkip={handleTourSkip}
          onClose={handleTourClose}
          autoPlay={false}
          showProgress={true}
        />
      )}
    </>
  );
}