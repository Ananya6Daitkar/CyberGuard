import DashboardLayout from '@/components/DashboardLayout';
import ReportBuilder from '@/components/ReportBuilder';
import { FileText, BarChart3 } from 'lucide-react';

export default function ReportsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-cyber-gradient">Reports</h1>
            <p className="text-gray-400 mt-1">Generate and export fraud analysis reports</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-4 py-2 bg-blue-500/10 rounded-lg border border-blue-500/30">
              <FileText className="w-4 h-4 text-blue-400" />
              <span className="text-blue-400 text-sm font-medium">Report Builder</span>
            </div>
            <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/10 rounded-lg border border-green-500/30">
              <BarChart3 className="w-4 h-4 text-green-400" />
              <span className="text-green-400 text-sm font-medium">4 Templates Available</span>
            </div>
          </div>
        </div>

        {/* Report Builder */}
        <ReportBuilder />
      </div>
    </DashboardLayout>
  );
}