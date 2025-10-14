'use client';

import dynamic from 'next/dynamic';
import LoadingSkeleton from './LoadingSkeleton';

// Dynamic imports for heavy components to enable code splitting
export const DynamicFraudMap = dynamic(
  () => import('./FraudMap').then(mod => ({ default: mod.FraudMap })),
  {
    loading: () => (
      <div className="bg-slate-900 border border-cyan-500/30 rounded-lg flex items-center justify-center h-96">
        <div className="text-cyan-400 text-lg">Loading map...</div>
      </div>
    ),
    ssr: false
  }
);

export const DynamicReportGenerator = dynamic(
  () => import('./ReportGenerator'),
  {
    loading: () => <LoadingSkeleton variant="card" className="h-96" />,
    ssr: false
  }
);

export const DynamicReportBuilder = dynamic(
  () => import('./ReportBuilder'),
  {
    loading: () => <LoadingSkeleton variant="card" className="h-96" />,
    ssr: false
  }
);

export const DynamicFraudTrendCharts = dynamic(
  () => import('./FraudTrendCharts').then(mod => ({ default: mod.FraudTrendCharts })),
  {
    loading: () => (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="lg:col-span-2">
          <LoadingSkeleton variant="chart" />
        </div>
        <LoadingSkeleton variant="chart" />
        <LoadingSkeleton variant="chart" />
      </div>
    ),
    ssr: false
  }
);

export const DynamicGuidedTour = dynamic(
  () => import('./GuidedTour'),
  {
    loading: () => null,
    ssr: false
  }
);

export const DynamicDemoManager = dynamic(
  () => import('./DemoManager'),
  {
    loading: () => null,
    ssr: false
  }
);

export const DynamicAlertNotificationSystem = dynamic(
  () => import('./AlertNotificationSystem'),
  {
    loading: () => null,
    ssr: false
  }
);

export default {
  DynamicFraudMap,
  DynamicReportGenerator,
  DynamicReportBuilder,
  DynamicFraudTrendCharts,
  DynamicGuidedTour,
  DynamicDemoManager,
  DynamicAlertNotificationSystem
};