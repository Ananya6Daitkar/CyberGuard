import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AlertsList from '../AlertsList';
import { Alert, AlertStatus, SeverityLevel } from '../../../../types/fraud';

// Mock data for testing
const mockAlerts: Alert[] = [
  {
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
    createdAt: new Date('2024-01-15T10:30:00Z'),
    updatedAt: new Date('2024-01-15T10:30:00Z')
  },
  {
    id: 'alert_002',
    title: 'UPI Transaction Spike',
    description: 'Abnormal increase in UPI fraud transactions',
    severity: SeverityLevel.HIGH,
    status: AlertStatus.ACKNOWLEDGED,
    type: 'SUSPICIOUS_ACTIVITY',
    timestamp: new Date('2024-01-14T15:45:00Z'),
    relatedIncidentIds: ['inc_003'],
    priority: 8,
    source: 'UPI_FRAUD_DETECTOR',
    createdAt: new Date('2024-01-14T15:45:00Z'),
    updatedAt: new Date('2024-01-14T15:45:00Z')
  }
];

describe('AlertsList', () => {
  const mockOnAlertClick = jest.fn();
  const mockOnBulkStatusUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders alerts list with all alerts', () => {
    render(
      <AlertsList 
        alerts={mockAlerts}
        onAlertClick={mockOnAlertClick}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    expect(screen.getByText('Multiple ATM Frauds Detected')).toBeInTheDocument();
    expect(screen.getByText('UPI Transaction Spike')).toBeInTheDocument();
  });

  it('displays correct alert count', () => {
    render(<AlertsList alerts={mockAlerts} />);
    expect(screen.getByText('2 alerts found')).toBeInTheDocument();
  });

  it('filters alerts by search term', async () => {
    render(<AlertsList alerts={mockAlerts} />);

    const searchInput = screen.getByPlaceholderText(/search alerts/i);
    fireEvent.change(searchInput, { target: { value: 'ATM' } });

    await waitFor(() => {
      expect(screen.getByText('Multiple ATM Frauds Detected')).toBeInTheDocument();
      expect(screen.queryByText('UPI Transaction Spike')).not.toBeInTheDocument();
      expect(screen.getByText('1 alerts found')).toBeInTheDocument();
    });
  });

  it('shows severity badges correctly', () => {
    render(<AlertsList alerts={mockAlerts} />);

    expect(screen.getByText('CRITICAL')).toBeInTheDocument();
    expect(screen.getByText('HIGH')).toBeInTheDocument();
  });

  it('shows status badges correctly', () => {
    render(<AlertsList alerts={mockAlerts} />);

    expect(screen.getByText('ACTIVE')).toBeInTheDocument();
    expect(screen.getByText('ACKNOWLEDGED')).toBeInTheDocument();
  });

  it('calls onAlertClick when alert is clicked', () => {
    render(
      <AlertsList 
        alerts={mockAlerts}
        onAlertClick={mockOnAlertClick}
      />
    );

    const alertTitle = screen.getByText('Multiple ATM Frauds Detected');
    fireEvent.click(alertTitle);

    expect(mockOnAlertClick).toHaveBeenCalledWith(mockAlerts[0]);
  });

  it('handles empty alerts array', () => {
    render(<AlertsList alerts={[]} />);
    expect(screen.getByText('0 alerts found')).toBeInTheDocument();
  });

  it('shows filters toggle button', () => {
    render(<AlertsList alerts={mockAlerts} />);
    expect(screen.getByText('Filters')).toBeInTheDocument();
  });

  it('displays priority values', () => {
    render(<AlertsList alerts={mockAlerts} />);
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
  });

  it('shows related incidents count', () => {
    render(<AlertsList alerts={mockAlerts} />);
    expect(screen.getByText('Incidents: 2')).toBeInTheDocument();
    expect(screen.getByText('Incidents: 1')).toBeInTheDocument();
  });

  it('applies correct CSS classes for severity colors', () => {
    render(<AlertsList alerts={mockAlerts} />);

    const criticalBadge = screen.getByText('CRITICAL');
    expect(criticalBadge).toHaveClass('text-red-400');

    const highBadge = screen.getByText('HIGH');
    expect(highBadge).toHaveClass('text-orange-400');
  });

  it('applies correct CSS classes for status colors', () => {
    render(<AlertsList alerts={mockAlerts} />);

    const activeBadge = screen.getByText('ACTIVE').closest('span');
    expect(activeBadge).toHaveClass('text-red-400');

    const acknowledgedBadge = screen.getByText('ACKNOWLEDGED').closest('span');
    expect(acknowledgedBadge).toHaveClass('text-yellow-400');
  });

  it('shows location when available', () => {
    render(<AlertsList alerts={mockAlerts} />);
    expect(screen.getByText('New Delhi, Delhi')).toBeInTheDocument();
  });

  it('handles sorting by clicking headers', () => {
    render(<AlertsList alerts={mockAlerts} />);

    const timeHeader = screen.getByText('Time');
    fireEvent.click(timeHeader);

    // Should not crash when sorting
    expect(screen.getByText('Multiple ATM Frauds Detected')).toBeInTheDocument();
  });

  it('shows clear filters button when filters are applied', async () => {
    render(<AlertsList alerts={mockAlerts} />);

    const searchInput = screen.getByPlaceholderText(/search alerts/i);
    fireEvent.change(searchInput, { target: { value: 'ATM' } });

    await waitFor(() => {
      expect(screen.getByText('Clear filters')).toBeInTheDocument();
    });
  });

  it('clears filters when clear button is clicked', async () => {
    render(<AlertsList alerts={mockAlerts} />);

    const searchInput = screen.getByPlaceholderText(/search alerts/i);
    fireEvent.change(searchInput, { target: { value: 'ATM' } });

    await waitFor(() => {
      expect(screen.getByText('1 alerts found')).toBeInTheDocument();
    });

    const clearButton = screen.getByText('Clear filters');
    fireEvent.click(clearButton);

    await waitFor(() => {
      expect(screen.getByText('2 alerts found')).toBeInTheDocument();
    });
  });
});