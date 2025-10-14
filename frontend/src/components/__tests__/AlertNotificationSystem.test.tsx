import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import AlertNotificationSystem from '../AlertNotificationSystem';

// Mock audio for sound notifications
global.Audio = jest.fn().mockImplementation(() => ({
  play: jest.fn(),
  pause: jest.fn(),
  load: jest.fn(),
}));

describe('AlertNotificationSystem', () => {
  const mockOnAlertClick = jest.fn();
  const mockOnStatusUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders notification controls when enabled', () => {
    render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(screen.getByTitle('Disable sound')).toBeInTheDocument();
    expect(screen.getByTitle('Disable notifications')).toBeInTheDocument();
  });

  it('toggles sound notifications', () => {
    render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const soundButton = screen.getByTitle('Disable sound');
    fireEvent.click(soundButton);

    expect(screen.getByTitle('Enable sound')).toBeInTheDocument();
  });

  it('toggles notification system', () => {
    render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const notificationButton = screen.getByTitle('Disable notifications');
    fireEvent.click(notificationButton);

    // Component should not render when disabled
    expect(screen.queryByTitle('Enable notifications')).not.toBeInTheDocument();
  });

  it('shows correct button states when sound is enabled', () => {
    render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const soundButton = screen.getByTitle('Disable sound');
    expect(soundButton).toHaveClass('bg-cyan-500/20', 'border-cyan-500/30', 'text-cyan-400');
  });

  it('shows correct button states when sound is disabled', () => {
    render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const soundButton = screen.getByTitle('Disable sound');
    fireEvent.click(soundButton);

    const disabledSoundButton = screen.getByTitle('Enable sound');
    expect(disabledSoundButton).toHaveClass('bg-gray-800/50', 'border-gray-700', 'text-gray-400');
  });

  it('renders with correct positioning classes', () => {
    const { container } = render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const notificationContainer = container.firstChild;
    expect(notificationContainer).toHaveClass('fixed', 'top-4', 'right-4', 'z-50');
  });

  it('maintains button accessibility attributes', () => {
    render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const soundButton = screen.getByTitle('Disable sound');
    const notificationButton = screen.getByTitle('Disable notifications');

    expect(soundButton).toHaveAttribute('title');
    expect(notificationButton).toHaveAttribute('title');
  });

  it('applies correct transition classes to buttons', () => {
    render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const soundButton = screen.getByTitle('Disable sound');
    const notificationButton = screen.getByTitle('Disable notifications');

    expect(soundButton).toHaveClass('transition-colors');
    expect(notificationButton).toHaveClass('transition-colors');
  });

  it('handles optional props correctly', () => {
    // Test without optional props
    render(<AlertNotificationSystem />);

    expect(screen.getByTitle('Disable sound')).toBeInTheDocument();
    expect(screen.getByTitle('Disable notifications')).toBeInTheDocument();
  });

  it('does not render when notifications are disabled', () => {
    const { container } = render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    const notificationButton = screen.getByTitle('Disable notifications');
    fireEvent.click(notificationButton);

    expect(container.firstChild).toBeNull();
  });

  it('handles component unmounting gracefully', () => {
    const { unmount } = render(
      <AlertNotificationSystem
        onAlertClick={mockOnAlertClick}
        onStatusUpdate={mockOnStatusUpdate}
      />
    );

    expect(() => unmount()).not.toThrow();
  });
});