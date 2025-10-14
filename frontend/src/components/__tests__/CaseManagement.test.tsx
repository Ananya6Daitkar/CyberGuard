import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CasesList from '../CasesList';
import CaseDetailModal from '../CaseDetailModal';
import { pythonApiClient } from '@/lib/pythonApiClient';

// Mock the Python API client
jest.mock('@/lib/pythonApiClient', () => ({
  pythonApiClient: {
    getLEOCases: jest.fn(),
    getLEOCaseDetails: jest.fn(),
    updateLEOCase: jest.fn(),
  },
  PythonAPIError: class PythonAPIError extends Error {
    constructor(message: string, public status?: number, public fallback?: boolean) {
      super(message);
      this.name = 'PythonAPIError';
    }
  },
  shouldUseFallback: jest.fn(),
}));

const mockCases = [
  {
    case_id: 'TEST-001',
    status: 'Active',
    summary: 'Test case summary',
    created_date: '2024-01-15',
    priority: 'High'
  },
  {
    case_id: 'TEST-002',
    status: 'Under Review',
    summary: 'Another test case',
    created_date: '2024-01-14',
    priority: 'Medium'
  }
];

const mockCaseDetails = {
  case_id: 'TEST-001',
  status: 'Active',
  summary: 'Test case summary',
  created_date: '2024-01-15',
  priority: 'High',
  details: 'Detailed information about the test case',
  last_updated: '2024-01-15T10:00:00Z',
  assigned_officer: 'Officer Test',
  evidence_count: 3,
  witness_count: 2
};

describe('Case Management Components', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CasesList', () => {
    it('renders cases list correctly', async () => {
      (pythonApiClient.getLEOCases as jest.Mock).mockResolvedValue(mockCases);

      render(<CasesList />);

      await waitFor(() => {
        expect(screen.getByText('Law Enforcement Cases')).toBeInTheDocument();
        expect(screen.getByText('TEST-001')).toBeInTheDocument();
        expect(screen.getByText('TEST-002')).toBeInTheDocument();
      });
    });

    it('handles case selection', async () => {
      const onCaseSelect = jest.fn();
      (pythonApiClient.getLEOCases as jest.Mock).mockResolvedValue(mockCases);

      render(<CasesList onCaseSelect={onCaseSelect} />);

      await waitFor(() => {
        expect(screen.getByText('TEST-001')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('TEST-001'));
      expect(onCaseSelect).toHaveBeenCalledWith('TEST-001');
    });

    it('filters cases by search term', async () => {
      (pythonApiClient.getLEOCases as jest.Mock).mockResolvedValue(mockCases);

      render(<CasesList />);

      await waitFor(() => {
        expect(screen.getByText('TEST-001')).toBeInTheDocument();
        expect(screen.getByText('TEST-002')).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText('Search cases by ID or summary...');
      fireEvent.change(searchInput, { target: { value: 'TEST-001' } });

      await waitFor(() => {
        expect(screen.getByText('TEST-001')).toBeInTheDocument();
        expect(screen.queryByText('TEST-002')).not.toBeInTheDocument();
      });
    });

    it('handles API errors gracefully', async () => {
      const error = new Error('API Error');
      (pythonApiClient.getLEOCases as jest.Mock).mockRejectedValue(error);

      render(<CasesList />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load cases')).toBeInTheDocument();
      });
    });
  });

  describe('CaseDetailModal', () => {
    it('renders case details correctly', async () => {
      (pythonApiClient.getLEOCaseDetails as jest.Mock).mockResolvedValue(mockCaseDetails);

      render(
        <CaseDetailModal
          caseId="TEST-001"
          isOpen={true}
          onClose={() => {}}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Case Details: TEST-001')).toBeInTheDocument();
        expect(screen.getByText('Officer Test')).toBeInTheDocument();
        expect(screen.getByText('Detailed information about the test case')).toBeInTheDocument();
      });
    });

    it('handles case updates', async () => {
      (pythonApiClient.getLEOCaseDetails as jest.Mock).mockResolvedValue(mockCaseDetails);
      (pythonApiClient.updateLEOCase as jest.Mock).mockResolvedValue({
        status: 'success',
        case_id: 'TEST-001',
        updated_fields: ['status'],
        timestamp: '2024-01-15T10:00:00Z'
      });

      const onCaseUpdated = jest.fn();

      render(
        <CaseDetailModal
          caseId="TEST-001"
          isOpen={true}
          onClose={() => {}}
          onCaseUpdated={onCaseUpdated}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Case Details: TEST-001')).toBeInTheDocument();
      });

      // Click edit button
      const editButton = screen.getByTitle('Edit case');
      fireEvent.click(editButton);

      // Change status
      const statusSelect = screen.getByDisplayValue('Active');
      fireEvent.change(statusSelect, { target: { value: 'Resolved' } });

      // Save changes
      const saveButton = screen.getByText('Save Changes');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(pythonApiClient.updateLEOCase).toHaveBeenCalledWith('TEST-001', {
          status: 'Resolved'
        });
      });
    });

    it('does not render when closed', () => {
      render(
        <CaseDetailModal
          caseId="TEST-001"
          isOpen={false}
          onClose={() => {}}
        />
      );

      expect(screen.queryByText('Case Details: TEST-001')).not.toBeInTheDocument();
    });
  });
});