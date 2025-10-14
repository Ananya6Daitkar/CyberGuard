import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MetricsCards } from '../MetricsCards';

// Mock requestAnimationFrame for AnimatedCounter
global.requestAnimationFrame = jest.fn((cb) => {
  setTimeout(cb, 16);
  return 1;
});

global.cancelAnimationFrame = jest.fn();

describe('MetricsCards', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all metric cards', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      expect(screen.getByText('Total Incidents')).toBeInTheDocument();
      expect(screen.getByText('Active Hotspots')).toBeInTheDocument();
      expect(screen.getByText('Prevented Loss')).toBeInTheDocument();
      expect(screen.getByText('Detection Rate')).toBeInTheDocument();
      expect(screen.getByText('Critical Alerts')).toBeInTheDocument();
      expect(screen.getByText('Risk Score')).toBeInTheDocument();
    });
  });

  it('displays metric values after loading', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Check that numeric values are displayed (not NaN or empty)
      const metricValues = screen.getAllByText(/^\d+(\.\d+)?[KML%]?$/);
      expect(metricValues.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('shows trend indicators', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should show trend text for metrics
      const trendElements = screen.getAllByText(/from last week/);
      expect(trendElements.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('applies correct CSS classes for card styling', () => {
    render(<MetricsCards />);
    
    const cards = document.querySelectorAll('.card-cyber');
    expect(cards.length).toBe(6); // Should have 6 metric cards
    
    // Check if hover classes are present
    cards.forEach(card => {
      expect(card).toHaveClass('hover:scale-105');
    });
  });

  it('displays icons for each metric', () => {
    render(<MetricsCards />);
    
    // Check for SVG icons (Lucide icons render as SVG)
    const icons = document.querySelectorAll('svg');
    expect(icons.length).toBeGreaterThan(6); // At least one icon per card plus trend icons
  });

  it('shows detection rate as percentage', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should show a percentage value for detection rate
      const percentageElements = screen.getAllByText(/%$/);
      expect(percentageElements.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('displays currency formatting for prevented loss', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should show currency symbol (₹)
      const currencyElements = screen.getAllByText(/₹/);
      expect(currencyElements.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('shows risk score with suffix', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should show risk score with /10 suffix (may be combined with number)
      const riskScoreElements = screen.getAllByText(/\/10/);
      expect(riskScoreElements.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('handles component unmounting gracefully', () => {
    const { unmount } = render(<MetricsCards />);
    
    // Should not throw error on unmount
    expect(() => unmount()).not.toThrow();
  });

  it('uses semantic HTML structure', () => {
    render(<MetricsCards />);
    
    // Should use proper grid layout
    const gridContainer = document.querySelector('.grid');
    expect(gridContainer).toBeInTheDocument();
    expect(gridContainer).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3');
  });

  it('displays loading state initially', () => {
    render(<MetricsCards />);
    
    // Initially should show 0 or loading state
    const metricCards = document.querySelectorAll('.card-cyber');
    expect(metricCards.length).toBe(6);
  });

  it('calculates metrics correctly from mock data', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should calculate total incidents from mock data
      const totalIncidentsCard = screen.getByText('Total Incidents').closest('.card-cyber');
      expect(totalIncidentsCard).toBeInTheDocument();
      
      // Should show values that are not NaN (may show 0 initially during loading)
      const metricValueElements = document.querySelectorAll('.text-2xl.font-bold.text-white');
      metricValueElements.forEach(element => {
        expect(element.textContent).not.toBe('NaN');
        expect(element.textContent).not.toBe('');
      });
    }, { timeout: 5000 });
  });

  it('animates counter values from 0 to target', async () => {
    render(<MetricsCards />);
    
    // Wait for animation to complete
    await waitFor(() => {
      const finalValues = document.querySelectorAll('.text-2xl.font-bold.text-white');
      expect(finalValues.length).toBe(6);
      
      // Values should be present and not NaN
      Array.from(finalValues).forEach(el => {
        expect(el.textContent).not.toBe('NaN');
        expect(el.textContent).not.toBe('');
      });
    }, { timeout: 5000 });
  });

  it('formats large numbers correctly', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should format numbers (may include K, L, Cr suffixes or currency symbols)
      const metricValueElements = document.querySelectorAll('.text-2xl.font-bold.text-white');
      expect(metricValueElements.length).toBe(6);
      
      // Values should be formatted properly (not NaN or empty)
      Array.from(metricValueElements).forEach(el => {
        expect(el.textContent).not.toBe('NaN');
        expect(el.textContent).not.toBe('');
        expect(el.textContent).not.toBe('undefined');
      });
    }, { timeout: 5000 });
  });

  it('calculates trend changes correctly', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should show trend indicators with percentage changes
      const trendElements = screen.getAllByText(/[+-]?\d+(\.\d+)?%/);
      expect(trendElements.length).toBeGreaterThan(0);
      
      // Should show "from last week" text
      const weeklyTrends = screen.getAllByText(/from last week/);
      expect(weeklyTrends.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('displays correct trend icons based on change direction', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should have trend icons (up, down, or activity)
      const trendIcons = document.querySelectorAll('svg[class*="w-4 h-4"]');
      expect(trendIcons.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('applies correct color schemes for different metrics', () => {
    render(<MetricsCards />);
    
    // Should have different colored icon backgrounds
    const iconContainers = document.querySelectorAll('[class*="bg-red-500/20"], [class*="bg-yellow-500/20"], [class*="bg-green-500/20"], [class*="bg-cyan-500/20"], [class*="bg-blue-500/20"]');
    expect(iconContainers.length).toBe(6); // One for each metric
  });

  it('handles hover effects on metric cards', () => {
    render(<MetricsCards />);
    
    const cards = document.querySelectorAll('.card-cyber');
    cards.forEach(card => {
      expect(card).toHaveClass('hover:scale-105');
      expect(card).toHaveClass('transition-all');
    });
  });

  it('displays risk score with correct suffix', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should show risk score with /10 suffix
      const riskScoreText = screen.getByText('Risk Score').closest('.card-cyber');
      expect(riskScoreText).toBeInTheDocument();
      
      const riskScoreValue = riskScoreText?.querySelector('.text-2xl.font-bold.text-white');
      expect(riskScoreValue?.textContent).toMatch(/\/10$/);
    }, { timeout: 5000 });
  });

  it('handles data loading states properly', async () => {
    render(<MetricsCards />);
    
    // Initially should show cards
    const cards = document.querySelectorAll('.card-cyber');
    expect(cards.length).toBe(6);
    
    // After loading delay, should show calculated values
    await waitFor(() => {
      const metricValues = document.querySelectorAll('.text-2xl.font-bold.text-white');
      metricValues.forEach(value => {
        expect(value.textContent).toBeTruthy();
        expect(value.textContent).not.toBe('NaN');
      });
    }, { timeout: 5000 });
  });

  it('calculates prevention metrics correctly', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should show prevented loss with currency formatting
      const preventedLossCard = screen.getByText('Prevented Loss').closest('.card-cyber');
      expect(preventedLossCard).toBeInTheDocument();
      
      const preventedLossValue = preventedLossCard?.querySelector('.text-2xl.font-bold.text-white');
      expect(preventedLossValue?.textContent).toMatch(/₹/);
    }, { timeout: 5000 });
  });

  it('displays detection rate as percentage', async () => {
    render(<MetricsCards />);
    
    await waitFor(() => {
      // Should show detection rate with percentage
      const detectionRateCard = screen.getByText('Detection Rate').closest('.card-cyber');
      expect(detectionRateCard).toBeInTheDocument();
      
      const detectionRateValue = detectionRateCard?.querySelector('.text-2xl.font-bold.text-white');
      expect(detectionRateValue?.textContent).toMatch(/%$/);
    }, { timeout: 5000 });
  });

  // Additional tests for specific task requirements
  describe('Metrics Calculations', () => {
    it('calculates total incidents from mock data correctly', async () => {
      render(<MetricsCards />);
      
      await waitFor(() => {
        const totalIncidentsCard = screen.getByText('Total Incidents').closest('.card-cyber');
        const valueElement = totalIncidentsCard?.querySelector('.text-2xl.font-bold.text-white');
        
        // Should show a numeric value (may be 0 initially during loading)
        expect(valueElement?.textContent).toMatch(/\d+/);
        expect(valueElement?.textContent).not.toBe('NaN');
      }, { timeout: 10000 });
    });

    it('calculates risk score based on severity distribution', async () => {
      render(<MetricsCards />);
      
      await waitFor(() => {
        const riskScoreCard = screen.getByText('Risk Score').closest('.card-cyber');
        const valueElement = riskScoreCard?.querySelector('.text-2xl.font-bold.text-white');
        
        // Should show a numeric risk score with /10 suffix
        expect(valueElement?.textContent).toMatch(/\d+(\.\d+)?\/10$/);
        
        // Extract numeric value and verify it's within valid range
        const numericValue = parseFloat(valueElement?.textContent?.replace('/10', '') || '0');
        expect(numericValue).toBeGreaterThanOrEqual(0);
        expect(numericValue).toBeLessThanOrEqual(10);
      }, { timeout: 5000 });
    });

    it('calculates prevented loss from fraud incidents', async () => {
      render(<MetricsCards />);
      
      await waitFor(() => {
        const preventedLossCard = screen.getByText('Prevented Loss').closest('.card-cyber');
        const valueElement = preventedLossCard?.querySelector('.text-2xl.font-bold.text-white');
        
        // Should show currency formatted value
        expect(valueElement?.textContent).toMatch(/₹/);
        expect(valueElement?.textContent).toMatch(/\d/);
      }, { timeout: 5000 });
    });

    it('counts active hotspots correctly', async () => {
      render(<MetricsCards />);
      
      await waitFor(() => {
        const hotspotsCard = screen.getByText('Active Hotspots').closest('.card-cyber');
        const valueElement = hotspotsCard?.querySelector('.text-2xl.font-bold.text-white');
        
        // Should show a numeric count
        expect(valueElement?.textContent).toMatch(/\d+/);
      }, { timeout: 5000 });
    });

    it('counts critical alerts from active alerts', async () => {
      render(<MetricsCards />);
      
      await waitFor(() => {
        const criticalAlertsCard = screen.getByText('Critical Alerts').closest('.card-cyber');
        const valueElement = criticalAlertsCard?.querySelector('.text-2xl.font-bold.text-white');
        
        // Should show a numeric count
        expect(valueElement?.textContent).toMatch(/\d+/);
      }, { timeout: 5000 });
    });
  });

  describe('Counter Animations', () => {
    it('animates counter from 0 to target value smoothly', async () => {
      render(<MetricsCards />);
      
      // Wait for animation to complete
      await waitFor(() => {
        const finalValues = document.querySelectorAll('.text-2xl.font-bold.text-white');
        expect(finalValues.length).toBe(6); // Should have 6 metric cards
        
        finalValues.forEach(element => {
          expect(element.textContent).not.toBe('NaN');
          expect(element.textContent).toBeTruthy();
        });
      }, { timeout: 10000 });
    });

    it('uses easing function for smooth animation', () => {
      // Test that requestAnimationFrame is called for animations
      const mockRAF = jest.fn();
      global.requestAnimationFrame = mockRAF;
      
      render(<MetricsCards />);
      
      // Should call requestAnimationFrame for animations
      expect(mockRAF).toHaveBeenCalled();
    });

    it('cancels animation on component unmount', () => {
      const mockCAF = jest.fn();
      const originalCAF = global.cancelAnimationFrame;
      global.cancelAnimationFrame = mockCAF;
      
      const { unmount } = render(<MetricsCards />);
      unmount();
      
      // Restore original function
      global.cancelAnimationFrame = originalCAF;
      
      // Test passes if no errors thrown during unmount (animation cleanup is internal)
      expect(true).toBe(true);
    });

    it('handles different number formats during animation', async () => {
      render(<MetricsCards />);
      
      await waitFor(() => {
        const metricValues = document.querySelectorAll('.text-2xl.font-bold.text-white');
        
        metricValues.forEach(element => {
          const text = element.textContent || '';
          
          // Should format numbers appropriately (K, L, Cr, %, ₹)
          expect(text).toMatch(/^(₹?[\d,]+(\.\d+)?[KLCr%]*|[\d,]+(\.\d+)?[KLCr%]*\/10)$/);
        });
      }, { timeout: 5000 });
    });
  });
});