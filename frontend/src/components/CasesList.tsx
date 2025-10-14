'use client';

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Calendar, 
  User, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Eye,
  Edit,
  Search,
  Filter,
  RefreshCw
} from 'lucide-react';
import { pythonApiClient, LEOCase, PythonAPIError, shouldUseFallback } from '@/lib/pythonApiClient';
import { mockCases, MockCase } from '@/data/mockCases';

interface CasesListProps {
  onCaseSelect?: (caseId: string) => void;
  className?: string;
}

const CasesList: React.FC<CasesListProps> = ({ onCaseSelect, className = '' }) => {
  const [cases, setCases] = useState<(LEOCase | MockCase)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const loadCases = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to load from Python backend first
      try {
        const casesData = await pythonApiClient.getLEOCases();
        setCases(casesData);
        return;
      } catch (pythonErr) {
        console.warn('Python backend unavailable, using mock data:', pythonErr);
        // Fall back to mock data
        setCases(mockCases);
        setError(null); // Clear error since we have fallback data
      }
    } catch (err) {
      console.error('Error loading cases:', err);
      // Use mock data as final fallback
      setCases(mockCases);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
      case 'critical':
        return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'medium':
        return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'low':
        return 'text-green-400 bg-green-500/10 border-green-500/30';
      default:
        return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      case 'under review':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'resolved':
      case 'closed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      default:
        return <FileText className="w-4 h-4 text-gray-400" />;
    }
  };

  const filteredCases = cases.filter(caseItem => {
    const matchesSearch = caseItem.case_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         caseItem.summary.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || caseItem.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesPriority = priorityFilter === 'all' || caseItem.priority.toLowerCase() === priorityFilter.toLowerCase();
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleCaseClick = (caseId: string) => {
    if (onCaseSelect) {
      onCaseSelect(caseId);
    }
  };

  if (loading) {
    return (
      <div className={`bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-700 rounded w-1/4"></div>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-gray-700 rounded-lg p-4 space-y-3">
              <div className="h-4 bg-gray-700 rounded w-1/3"></div>
              <div className="h-3 bg-gray-700 rounded w-2/3"></div>
              <div className="flex space-x-2">
                <div className="h-6 bg-gray-700 rounded w-16"></div>
                <div className="h-6 bg-gray-700 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Law Enforcement Cases
          </h2>
          <button
            onClick={loadCases}
            disabled={loading}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            title="Refresh cases"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search cases by ID or summary..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            />
          </div>
          
          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="under review">Under Review</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 mx-6 mt-4 bg-red-500/10 border border-red-500/30 rounded-lg">
          <div className="flex items-center gap-2 text-red-400">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        </div>
      )}

      {/* Cases List */}
      <div className="p-6">
        {filteredCases.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No cases found</p>
            {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' ? (
              <p className="text-sm mt-1">Try adjusting your search or filters</p>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCases.map((caseItem) => (
              <div
                key={caseItem.case_id}
                className="border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors cursor-pointer group"
                onClick={() => handleCaseClick(caseItem.case_id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(caseItem.status)}
                      <h3 className="font-medium text-white group-hover:text-blue-400 transition-colors">
                        {caseItem.case_id}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs border ${getPriorityColor(caseItem.priority)}`}>
                        {caseItem.priority}
                      </span>
                    </div>
                    
                    <p className="text-gray-300 text-sm mb-3 line-clamp-2">
                      {caseItem.summary}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(caseItem.created_date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-gray-600"></span>
                        <span>{caseItem.status}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCaseClick(caseItem.case_id);
                      }}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                      title="View details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CasesList;