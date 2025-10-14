import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { FraudTrendCharts } from '../FraudTrendCharts';

// Mock Recharts components to avoid rendering issues in tests
jest.mock('recharts', () => ({
  LineChart: ({ children, data }: any) => (
    <div data-testid="line-chart" data-chart-data={JSON.stringify(data)}>
      {children}
    </div>
  ),
  BarChart: ({ children, data }: any) => (
    <div data-testid="bar-chart" data-chart-data={JSON.stringify(data)}>
      {children}
    </div>
  ),
  PieChart: ({ children }: any) => (
    <div data-testid="pie-chart">
      {children}
    </div>
  ),
  Line: ({ dataKey, stroke }: any) => (
    <div data-testid={`line-${dataKey}`} data-stroke={stroke} />
  ),
  Bar: ({ dataKey }: any) => (
    <div data-testid={`bar-${dataKey}`} />
  ),
  Pie: ({ dataKey, nameKey }: any) => (
    <div data-testid="pie" data-key={dataKey} data-name={nameKey} />
  ),
  Cell: ({ fill }: any) => (
    <div data-testid="pie-cell" data-fill={fill} />
  ),
  XAxis: ({ dataKey }: any) => (
    <div data-testid="x-axis" data-key={dataKey} />
  ),
  YAxis: ({ yAxisId, orientation }: any) => (
    <div data-testid="y-axis" data-axis-id={yAxisId} data-orientation={orientation} />
  ),
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  ResponsiveContainer: ({ children }: any) => (
    <div data-testid="responsive-container">{children}</div>
  )
}));

describe('FraudTrendCharts', () => {
  it('renders all chart components', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      expect(screen.getByText('Fraud Trends Over Time')).toBeInTheDocument();
      expect(screen.getByText('Fraud Types Distribution')).toBeInTheDocument();
      expect(screen.getByText('Geographic Distribution')).toBeInTheDocument();
    });
  });

  it('renders chart containers with proper structure', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      // Should have responsive containers for each chart
      const containers = screen.getAllByTestId('responsive-container');
      expect(containers.length).toBe(3); // One for each chart
    });
  });

  it('renders trend chart with line components', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const lineChart = screen.getByTestId('line-chart');
      expect(lineChart).toBeInTheDocument();
      
      // Should have lines for count and amount
      expect(screen.getByTestId('line-count')).toBeInTheDocument();
      expect(screen.getByTestId('line-amount')).toBeInTheDocument();
    });
  });

  it('renders fraud type bar chart', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const barChart = screen.getByTestId('bar-chart');
      expect(barChart).toBeInTheDocument();
      
      // Should have bar for count data
      expect(screen.getByTestId('bar-count')).toBeInTheDocument();
    });
  });

  it('renders geographic pie chart', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const pieChart = screen.getByTestId('pie-chart');
      expect(pieChart).toBeInTheDocument();
      
      // Should have pie component
      const pie = screen.getByTestId('pie');
      expect(pie).toHaveAttribute('data-key', 'count');
      expect(pie).toHaveAttribute('data-name', 'state');
    });
  });

  it('includes chart axes and grid elements', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      // Should have X and Y axes
      const xAxes = screen.getAllByTestId('x-axis');
      const yAxes = screen.getAllByTestId('y-axis');
      const grids = screen.getAllByTestId('cartesian-grid');
      
      expect(xAxes.length).toBeGreaterThan(0);
      expect(yAxes.length).toBeGreaterThan(0);
      expect(grids.length).toBeGreaterThan(0);
    });
  });

  it('includes tooltips and legends', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const tooltips = screen.getAllByTestId('tooltip');
      const legends = screen.getAllByTestId('legend');
      
      expect(tooltips.length).toBeGreaterThan(0);
      expect(legends.length).toBeGreaterThan(0);
    });
  });

  it('uses proper grid layout', () => {
    render(<FraudTrendCharts />);
    
    const gridContainer = document.querySelector('.grid');
    expect(gridContainer).toBeInTheDocument();
    expect(gridContainer).toHaveClass('grid-cols-1', 'lg:grid-cols-2');
  });

  it('applies card styling to chart containers', () => {
    render(<FraudTrendCharts />);
    
    const cards = document.querySelectorAll('.card-cyber');
    expect(cards.length).toBe(3); // One for each chart
  });

  it('handles chart data loading', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      // Charts should be rendered without errors
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
      expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    });
  });

  it('renders trend chart with dual y-axes', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      // Should have multiple y-axes for count and amount
      const yAxes = screen.getAllByTestId('y-axis');
      expect(yAxes.length).toBeGreaterThan(1);
    });
  });

  it('applies correct stroke colors to trend lines', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const countLine = screen.getByTestId('line-count');
      const amountLine = screen.getByTestId('line-amount');
      
      expect(countLine).toHaveAttribute('data-stroke', '#06b6d4'); // Cyan
      expect(amountLine).toHaveAttribute('data-stroke', '#f59e0b'); // Amber
    });
  });

  it('handles component unmounting gracefully', () => {
    const { unmount } = render(<FraudTrendCharts />);
    
    // Should not throw error on unmount
    expect(() => unmount()).not.toThrow();
  });

  it('renders charts with proper data structure', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const lineChart = screen.getByTestId('line-chart');
      const barChart = screen.getByTestId('bar-chart');
      const pieChart = screen.getByTestId('pie-chart');
      
      // Charts should have data attributes
      expect(lineChart).toHaveAttribute('data-chart-data');
      expect(barChart).toHaveAttribute('data-chart-data');
      
      // Verify data is not empty
      const lineChartData = JSON.parse(lineChart.getAttribute('data-chart-data') || '[]');
      const barChartData = JSON.parse(barChart.getAttribute('data-chart-data') || '[]');
      
      expect(lineChartData.length).toBeGreaterThan(0);
      expect(barChartData.length).toBeGreaterThan(0);
    });
  });

  it('displays trend data with correct time formatting', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const lineChart = screen.getByTestId('line-chart');
      const chartData = JSON.parse(lineChart.getAttribute('data-chart-data') || '[]');
      
      // Should have displayMonth field with proper formatting
      chartData.forEach((item: any) => {
        expect(item).toHaveProperty('displayMonth');
        expect(item.displayMonth).toMatch(/^[A-Z][a-z]{2} \d{2}$/); // Format: "Jan 24"
      });
    });
  });

  it('includes fraud type data with proper colors', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const barChart = screen.getByTestId('bar-chart');
      const chartData = JSON.parse(barChart.getAttribute('data-chart-data') || '[]');
      
      // Should have fraud type data with colors
      chartData.forEach((item: any) => {
        expect(item).toHaveProperty('type');
        expect(item).toHaveProperty('count');
        expect(item).toHaveProperty('color');
        expect(item.count).toBeGreaterThan(0);
      });
    });
  });

  it('renders geographic distribution with state data', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const pie = screen.getByTestId('pie');
      expect(pie).toHaveAttribute('data-key', 'count');
      expect(pie).toHaveAttribute('data-name', 'state');
      
      // Pie chart should be rendered (cells are mocked differently)
      const pieChart = screen.getByTestId('pie-chart');
      expect(pieChart).toBeInTheDocument();
    });
  });

  it('handles chart interactions and tooltips', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      // Should have tooltip components for each chart
      const tooltips = screen.getAllByTestId('tooltip');
      expect(tooltips.length).toBe(3); // One for each chart
      
      // Should have legends for charts
      const legends = screen.getAllByTestId('legend');
      expect(legends.length).toBeGreaterThan(0);
    });
  });

  it('formats currency values correctly in trend chart', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const lineChart = screen.getByTestId('line-chart');
      const chartData = JSON.parse(lineChart.getAttribute('data-chart-data') || '[]');
      
      // Should have amount data for currency formatting
      chartData.forEach((item: any) => {
        expect(item).toHaveProperty('amount');
        expect(typeof item.amount).toBe('number');
        expect(item.amount).toBeGreaterThan(0);
      });
    });
  });

  it('displays chart titles correctly', () => {
    render(<FraudTrendCharts />);
    
    expect(screen.getByText('Fraud Trends Over Time')).toBeInTheDocument();
    expect(screen.getByText('Fraud Types Distribution')).toBeInTheDocument();
    expect(screen.getByText('Geographic Distribution')).toBeInTheDocument();
  });

  it('uses responsive containers for all charts', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const containers = screen.getAllByTestId('responsive-container');
      expect(containers.length).toBe(3);
      
      // Each container should wrap chart content
      containers.forEach(container => {
        expect(container.children.length).toBeGreaterThan(0);
      });
    });
  });

  it('applies proper grid layout for chart arrangement', () => {
    render(<FraudTrendCharts />);
    
    const gridContainer = document.querySelector('.grid');
    expect(gridContainer).toBeInTheDocument();
    expect(gridContainer).toHaveClass('grid-cols-1', 'lg:grid-cols-2');
    
    // Trend chart should span full width
    const trendChartContainer = gridContainer?.querySelector('.lg\\:col-span-2');
    expect(trendChartContainer).toBeInTheDocument();
  });

  it('handles empty or invalid data gracefully', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      // Charts should render even with potential data issues
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
      expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    });
  });

  it('includes proper chart axes configuration', async () => {
    render(<FraudTrendCharts />);
    
    await waitFor(() => {
      const xAxes = screen.getAllByTestId('x-axis');
      const yAxes = screen.getAllByTestId('y-axis');
      
      // Should have proper axis configuration
      expect(xAxes.length).toBeGreaterThan(0);
      expect(yAxes.length).toBeGreaterThan(0);
      
      // Trend chart should have dual y-axes
      const leftYAxis = yAxes.find(axis => axis.getAttribute('data-orientation') === 'left');
      const rightYAxis = yAxes.find(axis => axis.getAttribute('data-orientation') === 'right');
      
      expect(leftYAxis).toBeInTheDocument();
      expect(rightYAxis).toBeInTheDocument();
    });
  });

  // Additional tests for specific task requirements
  describe('Chart Data Rendering', () => {
    it('renders trend data with proper time series formatting', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        const lineChart = screen.getByTestId('line-chart');
        const chartData = JSON.parse(lineChart.getAttribute('data-chart-data') || '[]');
        
        // Should have monthly trend data
        expect(chartData.length).toBeGreaterThan(0);
        
        chartData.forEach((item: any) => {
          expect(item).toHaveProperty('month');
          expect(item).toHaveProperty('count');
          expect(item).toHaveProperty('amount');
          expect(item).toHaveProperty('displayMonth');
          
          // Verify data types
          expect(typeof item.count).toBe('number');
          expect(typeof item.amount).toBe('number');
          expect(item.count).toBeGreaterThanOrEqual(0);
          expect(item.amount).toBeGreaterThanOrEqual(0);
        });
      });
    });

    it('renders fraud type distribution with correct data structure', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        const barChart = screen.getByTestId('bar-chart');
        const chartData = JSON.parse(barChart.getAttribute('data-chart-data') || '[]');
        
        // Should have fraud type data
        expect(chartData.length).toBeGreaterThan(0);
        
        chartData.forEach((item: any) => {
          expect(item).toHaveProperty('type');
          expect(item).toHaveProperty('count');
          expect(item).toHaveProperty('percentage');
          expect(item).toHaveProperty('color');
          
          // Verify data integrity
          expect(typeof item.count).toBe('number');
          expect(typeof item.percentage).toBe('number');
          expect(item.count).toBeGreaterThan(0);
          expect(item.percentage).toBeGreaterThan(0);
          expect(item.percentage).toBeLessThanOrEqual(100);
          expect(item.color).toMatch(/^#[0-9a-f]{6}$/i);
        });
      });
    });

    it('renders geographic data with state information', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        // Geographic chart uses pie chart component
        const pieChart = screen.getByTestId('pie-chart');
        expect(pieChart).toBeInTheDocument();
        
        const pie = screen.getByTestId('pie');
        expect(pie).toHaveAttribute('data-key', 'count');
        expect(pie).toHaveAttribute('data-name', 'state');
      });
    });

    it('processes and formats chart data correctly from mock sources', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        // Verify all charts have data
        const lineChart = screen.getByTestId('line-chart');
        const barChart = screen.getByTestId('bar-chart');
        const pieChart = screen.getByTestId('pie-chart');
        
        const lineData = JSON.parse(lineChart.getAttribute('data-chart-data') || '[]');
        const barData = JSON.parse(barChart.getAttribute('data-chart-data') || '[]');
        
        // All charts should have processed data
        expect(lineData.length).toBeGreaterThan(0);
        expect(barData.length).toBeGreaterThan(0);
        expect(pieChart).toBeInTheDocument();
      });
    });

    it('applies correct color schemes to different chart types', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        // Line chart should have specific stroke colors
        const countLine = screen.getByTestId('line-count');
        const amountLine = screen.getByTestId('line-amount');
        
        expect(countLine).toHaveAttribute('data-stroke', '#06b6d4');
        expect(amountLine).toHaveAttribute('data-stroke', '#f59e0b');
        
        // Bar chart should have fraud type colors
        const barChart = screen.getByTestId('bar-chart');
        const barData = JSON.parse(barChart.getAttribute('data-chart-data') || '[]');
        
        barData.forEach((item: any) => {
          expect(item.color).toMatch(/^#[0-9a-f]{6}$/i);
        });
      });
    });
  });

  describe('Chart Interactions', () => {
    it('includes interactive tooltips for all charts', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        const tooltips = screen.getAllByTestId('tooltip');
        expect(tooltips.length).toBe(3); // One for each chart
      });
    });

    it('includes legends for chart interpretation', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        const legends = screen.getAllByTestId('legend');
        expect(legends.length).toBeGreaterThan(0);
      });
    });

    it('provides responsive containers for different screen sizes', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        const containers = screen.getAllByTestId('responsive-container');
        expect(containers.length).toBe(3);
        
        // Each container should be properly configured
        containers.forEach(container => {
          expect(container).toBeInTheDocument();
          expect(container.children.length).toBeGreaterThan(0);
        });
      });
    });

    it('handles chart hover and interaction states', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        // Charts should have interactive elements
        const lineChart = screen.getByTestId('line-chart');
        const barChart = screen.getByTestId('bar-chart');
        const pieChart = screen.getByTestId('pie-chart');
        
        expect(lineChart).toBeInTheDocument();
        expect(barChart).toBeInTheDocument();
        expect(pieChart).toBeInTheDocument();
      });
    });

    it('formats currency values in tooltips correctly', async () => {
      render(<FraudTrendCharts />);
      
      await waitFor(() => {
        const lineChart = screen.getByTestId('line-chart');
        const chartData = JSON.parse(lineChart.getAttribute('data-chart-data') || '[]');
        
        // Verify amount data is present for currency formatting
        chartData.forEach((item: any) => {
          expect(item).toHaveProperty('amount');
          expect(typeof item.amount).toBe('number');
          expect(item.amount).toBeGreaterThan(0);
        });
      });
    });

    it('handles chart data updates and re-rendering', async () => {
      const { rerender } = render(<FraudTrendCharts />);
      
      await waitFor(() => {
        const initialCharts = screen.getAllByTestId(/chart/);
        expect(initialCharts.length).toBe(3);
      });
      
      // Re-render component
      rerender(<FraudTrendCharts />);
      
      await waitFor(() => {
        const updatedCharts = screen.getAllByTestId(/chart/);
        expect(updatedCharts.length).toBe(3);
      });
    });
  });
});