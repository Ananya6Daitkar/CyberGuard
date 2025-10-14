'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileText, 
  Calendar, 
  User, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Edit,
  Save,
  Eye,
  Users,
  Paperclip,
  MapPin,
  Phone,
  Mail
} from 'lucide-react';
import { pythonApiClient, LEOCaseDetails, PythonAPIError, shouldUseFallback } from '@/lib/pythonApiClient';
import { getCaseById, MockCase } from '@/data/mockCases';

interface CaseDetailModalProps {
  caseId: string;
  isOpen: boolean;
  onClose: () => void;
  onCaseUpdated?: (caseId: string) => void;
}

const CaseDetailModal: React.FC<CaseDetailModalProps> = ({ 
  caseId, 
  isOpen, 
  onClose, 
  onCaseUpdated 
}) => {
  const [caseDetails, setCaseDetails] = useState<LEOCaseDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    status: '',
    notes: '',
    assigned_officer: '',
    priority: ''
  });

  const loadCaseDetails = async () => {
    if (!caseId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // Try to load from Python backend first
      try {
        const details = await pythonApiClient.getLEOCaseDetails(caseId);
        setCaseDetails(details);
        setEditForm({
          status: details.status,
          notes: '',
          assigned_officer: details.assigned_officer,
          priority: details.priority
        });
        return;
      } catch (pythonErr) {
        console.warn('Python backend unavailable, using mock data:', pythonErr);
        
        // Fall back to mock data
        const mockCase = getCaseById(caseId);
        if (mockCase) {
          const mockDetails: LEOCaseDetails = {
            case_id: mockCase.case_id,
            status: mockCase.status,
            summary: mockCase.summary,
            created_date: mockCase.created_date,
            priority: mockCase.priority,
            details: mockCase.details || "Detailed case information would be available here in a real scenario.",
            last_updated: mockCase.last_updated || new Date().toISOString(),
            assigned_officer: mockCase.assigned_officer || "Unassigned",
            evidence_count: mockCase.evidence_count || 0,
            witness_count: mockCase.witness_count || 0
          };
          setCaseDetails(mockDetails);
          setEditForm({
            status: mockDetails.status,
            notes: '',
            assigned_officer: mockDetails.assigned_officer,
            priority: mockDetails.priority
          });
          setError(null);
        } else {
          setError('Case not found');
        }
      }
    } catch (err) {
      console.error('Error loading case details:', err);
      setError('Failed to load case details');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!caseDetails) return;
    
    try {
      setSaving(true);
      setError(null);
      
      const updateData: any = {};
      if (editForm.status !== caseDetails.status) updateData.status = editForm.status;
      if (editForm.notes.trim()) updateData.notes = editForm.notes.trim();
      if (editForm.assigned_officer !== caseDetails.assigned_officer) updateData.assigned_officer = editForm.assigned_officer;
      if (editForm.priority !== caseDetails.priority) updateData.priority = editForm.priority;
      
      if (Object.keys(updateData).length === 0) {
        setIsEditing(false);
        return;
      }
      
      try {
        // Try to update via Python backend
        await pythonApiClient.updateLEOCase(caseDetails.case_id, updateData);
        await loadCaseDetails();
      } catch (pythonErr) {
        console.warn('Python backend unavailable, simulating update:', pythonErr);
        
        // Simulate update for mock data
        const updatedDetails = {
          ...caseDetails,
          ...updateData,
          last_updated: new Date().toISOString()
        };
        setCaseDetails(updatedDetails);
        
        // Show success message
        console.log('Case updated successfully (mock mode)');
      }
      
      setIsEditing(false);
      
      if (onCaseUpdated) {
        onCaseUpdated(caseDetails.case_id);
      }
    } catch (err) {
      console.error('Error updating case:', err);
      setError('Failed to update case');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (caseDetails) {
      setEditForm({
        status: caseDetails.status,
        notes: '',
        assigned_officer: caseDetails.assigned_officer,
        priority: caseDetails.priority
      });
    }
    setIsEditing(false);
    setError(null);
  };

  useEffect(() => {
    if (isOpen && caseId) {
      loadCaseDetails();
    }
  }, [isOpen, caseId]);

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">
              Case Details: {caseId}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                title="Edit case"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {loading ? (
            <div className="animate-pulse space-y-6">
              <div className="h-6 bg-gray-700 rounded w-1/3"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-700 rounded w-full"></div>
                <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          ) : error ? (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            </div>
          ) : caseDetails ? (
            <div className="space-y-6">
              {/* Case Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
                    {isEditing ? (
                      <select
                        value={editForm.status}
                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="Active">Active</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                    ) : (
                      <div className="flex items-center gap-2">
                        {getStatusIcon(caseDetails.status)}
                        <span className="text-white">{caseDetails.status}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Priority</label>
                    {isEditing ? (
                      <select
                        value={editForm.priority}
                        onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    ) : (
                      <span className={`inline-block px-2 py-1 rounded-full text-xs border ${getPriorityColor(caseDetails.priority)}`}>
                        {caseDetails.priority}
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Assigned Officer</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.assigned_officer}
                        onChange={(e) => setEditForm({ ...editForm, assigned_officer: e.target.value })}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                        placeholder="Enter officer name"
                      />
                    ) : (
                      <div className="flex items-center gap-2 text-white">
                        <User className="w-4 h-4 text-gray-400" />
                        <span>{caseDetails.assigned_officer}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Created Date</label>
                    <div className="flex items-center gap-2 text-white">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{new Date(caseDetails.created_date).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Last Updated</label>
                    <div className="flex items-center gap-2 text-white">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span>{new Date(caseDetails.last_updated).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Evidence</label>
                      <div className="flex items-center gap-2 text-white">
                        <Paperclip className="w-4 h-4 text-gray-400" />
                        <span>{caseDetails.evidence_count} items</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Witnesses</label>
                      <div className="flex items-center gap-2 text-white">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span>{caseDetails.witness_count} people</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Case Summary */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Summary</label>
                <p className="text-white bg-gray-800/50 rounded-lg p-3">
                  {caseDetails.summary}
                </p>
              </div>

              {/* Case Details */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Details</label>
                <div className="text-white bg-gray-800/50 rounded-lg p-3 whitespace-pre-wrap">
                  {caseDetails.details}
                </div>
              </div>

              {/* Notes (only in edit mode) */}
              {isEditing && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Add Notes</label>
                  <textarea
                    value={editForm.notes}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    rows={3}
                    placeholder="Add any notes or updates..."
                  />
                </div>
              )}

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex items-center gap-3 pt-4 border-t border-gray-700">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={saving}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-600/50 text-white rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default CaseDetailModal;