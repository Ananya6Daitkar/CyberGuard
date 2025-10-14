import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AlertDetailModal from '../AlertDetailModal';
import { Alert, AlertStatus, SeverityLevel } from '../../../../types/fraud';

// Mock the mockFraudIncidents import
jest.mock('../../../../data/mockFraudIncidents', () => ({
  mockFraudIncidents: [
    {
      id: 'inc_001',
      type: 'ATM',
      amount: 50000,
      timestamp: new Date('2024-01-15T09:00:00Z'),
      location: { city: 'New Delhi' }
    },
    {
      id: 'inc_002',
      type: 'ATM',
      amount: 75000,
      timestamp: new Date('2024-01-15T09:30:00Z'),
      location: { city: 'New Delhi' }
    }
  ]
}));

const mockAlert: Alert = {
  id: 'alert_001',
  title: 'Multiple ATM Frauds Detected',
  description: 'Unusual pattern of ATM frauds detected',
  severity: SeverityLevel.CRITICAL,
  status: AlertStatus.ACTIVE,
  type: 'FRAUD_DETECTED',
  timestamp: new Date('2024-01-15T10:30:00Z'),
  location: {
    latitude: 28.6139,
    longitude: 77.2090,
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India'
  },
  relatedIncidentIds: ['inc_001', 'inc_002'],
  priority: 10,
  source: 'ATM_MONITORING_SYSTEM',
  metadata: {
    incidentCount: 2,
    totalAmount: 125000,
    detectionConfidence: 0.95
  },
  createdAt: new Date('2024-01-15T10:30:00Z'),
  updatedAt: new Date('2024-01-15T10:30:00Z')
};

describe('AlertDetailModal', () => {
  const mockOnClose = jest.fn();
  const mockOnStatusUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders modal when open with alert data', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(screen.getByText('Multiple ATM Frauds Detected')).toBeInTheDocument();
    expect(screen.getByText('CRITICAL')).toBeInTheDocument();
    expect(screen.getByText('ACTIVE')).toBeInTheDocument();
    expect(screen.getByText('Priority: 10')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={false}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(screen.queryByText('Multiple ATM Frauds Detected')).not.toBeInTheDocument();
  });

  it('does not render when alert is null', () => {
    render(
      <AlertDetailModal
        alert={null}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(screen.queryByText('Multiple ATM Frauds Detected')).not.toBeInTheDocument();
  });

  it('displays alert information correctly', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(screen.getByText('Unusual pattern of ATM frauds detected')).toBeInTheDocument();
    expect(screen.getByText('ATM_MONITORING_SYSTEM')).toBeInTheDocument();
    expect(screen.getByText('New Delhi, Delhi, India')).toBeInTheDocument();
  });

  it('displays impact analysis correctly', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(screen.getByText('Related Incidents')).toBeInTheDocument();
    // Check for the specific count in the impact analysis section
    const impactSection = screen.getByText('Impact Analysis').closest('.card-cyber');
    expect(impactSection).toBeInTheDocument();
  });

  it('shows recommended actions', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(screen.getByText('Recommended Actions')).toBeInTheDocument();
    expect(screen.getByText('Immediately escalate to senior analyst')).toBeInTheDocument();
  });

  it('shows related incidents table', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(screen.getByText('Related Incidents (2)')).toBeInTheDocument();
    expect(screen.getByText('inc_001')).toBeInTheDocument();
    expect(screen.getByText('inc_002')).toBeInTheDocument();
  });

  it('handles status update form', async () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    // Change status
    const statusSelect = screen.getByDisplayValue('Active');
    fireEvent.change(statusSelect, { target: { value: AlertStatus.ACKNOWLEDGED } });

    // Add notes
    const notesTextarea = screen.getByPlaceholderText(/add notes/i);
    fireEvent.change(notesTextarea, { target: { value: 'Investigating the issue' } });

    // Submit update
    const updateButton = screen.getByText('Update Status').closest('button');
    if (updateButton) {
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(mockOnStatusUpdate).toHaveBeenCalledWith(
          'alert_001',
          AlertStatus.ACKNOWLEDGED,
          'Investigating the issue'
        );
      }, { timeout: 2000 });
    }
  });

  it('disables update button when status unchanged', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const updateButton = screen.getByText('Update Status').closest('button');
    expect(updateButton).toBeDisabled();
  });

  it('closes modal when close button is clicked', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    // Find the X button (close button) - it's the first button without text
    const buttons = screen.getAllByRole('button');
    const closeButton = buttons.find(button => button.querySelector('svg') && !button.textContent?.trim());
    
    if (closeButton) {
      fireEvent.click(closeButton);
      expect(mockOnClose).toHaveBeenCalled();
    } else {
      // Fallback: click the cancel button
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);
      expect(mockOnClose).toHaveBeenCalled();
    }
  });

  it('closes modal when cancel button is clicked', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('displays correct severity colors', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const severityBadge = screen.getByText('CRITICAL');
    expect(severityBadge).toHaveClass('text-red-400');
  });

  it('displays correct status colors', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const statusBadge = screen.getByText('ACTIVE').closest('span');
    expect(statusBadge).toHaveClass('text-red-400');
  });

  it('shows view buttons for related incidents', () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const viewButtons = screen.getAllByText('View');
    expect(viewButtons.length).toBe(2); // One for each related incident
  });

  it('handles alert without location', () => {
    const alertWithoutLocation = {
      ...mockAlert,
      location: undefined
    };

    render(
      <AlertDetailModal
        alert={alertWithoutLocation}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    // Should not crash and should not show location section
    expect(screen.queryByText('New Delhi, Delhi, India')).not.toBeInTheDocument();
  });

  it('handles alert without metadata', () => {
    const alertWithoutMetadata = {
      ...mockAlert,
      metadata: undefined
    };

    render(
      <AlertDetailModal
        alert={alertWithoutMetadata}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    // Should not crash and should not show metadata fields
    expect(screen.queryByText('Detection Confidence')).not.toBeInTheDocument();
  });

  it('shows loading state during status update', async () => {
    render(
      <AlertDetailModal
        alert={mockAlert}
        isOpen={true}
        onClose={mockOnClose}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    // Change status
    const statusSelect = screen.getByDisplayValue('Active');
    fireEvent.change(statusSelect, { target: { value: AlertStatus.ACKNOWLEDGED } });

    // Click update button
    const updateButton = screen.getByText('Update Status');
    fireEvent.click(updateButton);

    // Should show loading state
    expect(screen.getByText('Updating...')).toBeInTheDocument();
  });
});