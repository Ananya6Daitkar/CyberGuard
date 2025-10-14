import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AlertBulkActions from '../AlertBulkActions';
import { Alert, AlertStatus, SeverityLevel } from '../../../../types/fraud';

// Mock window functions
global.prompt = jest.fn();
global.confirm = jest.fn();

const mockAlerts: Alert[] = [
  {
    id: 'alert_001',
    title: 'Alert 1',
    description: 'Description 1',
    severity: SeverityLevel.CRITICAL,
    status: AlertStatus.ACTIVE,
    type: 'FRAUD_DETECTED',
    timestamp: new Date(),
    relatedIncidentIds: [],
    priority: 10,
    source: 'SYSTEM',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'alert_002',
    title: 'Alert 2',
    description: 'Description 2',
    severity: SeverityLevel.HIGH,
    status: AlertStatus.ACKNOWLEDGED,
    type: 'SUSPICIOUS_ACTIVITY',
    timestamp: new Date(),
    relatedIncidentIds: [],
    priority: 8,
    source: 'SYSTEM',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

describe('AlertBulkActions', () => {
  const mockOnSelectionChange = jest.fn();
  const mockOnBulkStatusUpdate = jest.fn();
  const mockOnBulkDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when no alerts provided', () => {
    const { container } = render(
      <AlertBulkActions
        alerts={[]}
        selectedAlerts={[]}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders select all button when alerts are provided', () => {
    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={[]}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    expect(screen.getByText('Select all')).toBeInTheDocument();
  });

  it('shows selected count when alerts are selected', () => {
    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={['alert_001']}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    expect(screen.getByText('1 selected')).toBeInTheDocument();
    expect(screen.getByText('1 of 2 alerts selected')).toBeInTheDocument();
  });

  it('handles select all functionality', () => {
    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={[]}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    const selectAllButton = screen.getByText('Select all');
    fireEvent.click(selectAllButton);

    expect(mockOnSelectionChange).toHaveBeenCalledWith(['alert_001', 'alert_002']);
  });

  it('shows bulk actions menu when alerts are selected', () => {
    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={['alert_001']}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    const bulkActionsButton = screen.getByText('Bulk Actions');
    fireEvent.click(bulkActionsButton);

    expect(screen.getByText('Mark as Acknowledged')).toBeInTheDocument();
    expect(screen.getByText('Mark as Resolved')).toBeInTheDocument();
    expect(screen.getByText('Mark as Active')).toBeInTheDocument();
  });

  it('handles bulk acknowledge action', async () => {
    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={['alert_001']}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    const bulkActionsButton = screen.getByText('Bulk Actions');
    fireEvent.click(bulkActionsButton);

    const acknowledgeButton = screen.getByText('Mark as Acknowledged');
    fireEvent.click(acknowledgeButton);

    await waitFor(() => {
      expect(mockOnBulkStatusUpdate).toHaveBeenCalledWith(
        ['alert_001'],
        AlertStatus.ACKNOWLEDGED
      );
    });
  });

  it('shows selection summary with status breakdown', () => {
    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={['alert_001', 'alert_002']}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    expect(screen.getByText('Selected alerts by status:')).toBeInTheDocument();
    expect(screen.getByText('ACTIVE: 1')).toBeInTheDocument();
    expect(screen.getByText('ACKNOWLEDGED: 1')).toBeInTheDocument();
  });

  it('shows clear selection button', () => {
    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={['alert_001']}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    const clearButton = screen.getByText('Clear selection');
    fireEvent.click(clearButton);

    expect(mockOnSelectionChange).toHaveBeenCalledWith([]);
  });

  it('shows delete option when onBulkDelete is provided', () => {
    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={['alert_001']}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
        onBulkDelete={mockOnBulkDelete}
      />
    );

    const bulkActionsButton = screen.getByText('Bulk Actions');
    fireEvent.click(bulkActionsButton);

    expect(screen.getByText('Delete Selected')).toBeInTheDocument();
  });

  it('handles bulk delete with confirmation', async () => {
    (global.confirm as jest.Mock).mockReturnValue(true);

    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={['alert_001']}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
        onBulkDelete={mockOnBulkDelete}
      />
    );

    const bulkActionsButton = screen.getByText('Bulk Actions');
    fireEvent.click(bulkActionsButton);

    const deleteButton = screen.getByText('Delete Selected');
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(mockOnBulkDelete).toHaveBeenCalledWith(['alert_001']);
    });
  });

  it('handles bulk assign action', async () => {
    (global.prompt as jest.Mock).mockReturnValue('analyst_john');

    render(
      <AlertBulkActions
        alerts={mockAlerts}
        selectedAlerts={['alert_001']}
        onSelectionChange={mockOnSelectionChange}
        onBulkStatusUpdate={mockOnBulkStatusUpdate}
      />
    );

    const bulkActionsButton = screen.getByText('Bulk Actions');
    fireEvent.click(bulkActionsButton);

    const assignButton = screen.getByText('Assign to Analyst');
    fireEvent.click(assignButton);

    await waitFor(() => {
      expect(mockOnBulkStatusUpdate).toHaveBeenCalledWith(
        ['alert_001'],
        AlertStatus.ACKNOWLEDGED,
        'analyst_john'
      );
    });
  });
});