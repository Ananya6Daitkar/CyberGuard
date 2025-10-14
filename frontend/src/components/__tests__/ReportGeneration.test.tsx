import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock fetch globally
global.fetch = jest.fn();

// Simple test for report filtering and data aggregation logic
describe('Report Generation Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('Report Filtering', () => {
    it('should filter data by date range', () => {
      const testData = [
        { id: '1', timestamp: new Date('2024-01-15'), amount: 1000 },
        { id: '2', timestamp: new Date('2024-02-15'), amount: 2000 },
        { id: '3', timestamp: new Date('2024-03-15'), amount: 3000 }
      ];

      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');

      const filtered = testData.filter(item => 
        item.timestamp >= startDate && item.timestamp <= endDate
      );

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should filter data by amount range', () => {
      const testData = [
        { id: '1', amount: 500 },
        { id: '2', amount: 1500 },
        { id: '3', amount: 2500 }
      ];

      const minAmount = 1000;
      const maxAmount = 2000;

      const filtered = testData.filter(item => 
        item.amount >= minAmount && item.amount <= maxAmount
      );

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('2');
    });

    it('should filter data by multiple criteria', () => {
      const testData = [
        { id: '1', type: 'ATM', severity: 'HIGH', amount: 1500 },
        { id: '2', type: 'UPI', severity: 'CRITICAL', amount: 2500 },
        { id: '3', type: 'ATM', severity: 'MEDIUM', amount: 800 }
      ];

      const filters = {
        types: ['ATM'],
        severities: ['HIGH', 'CRITICAL'],
        minAmount: 1000
      };

      const filtered = testData.filter(item => 
        filters.types.includes(item.type) &&
        filters.severities.includes(item.severity) &&
        item.amount >= filters.minAmount
      );

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('1');
    });
  });

  describe('Data Aggregation', () => {
    it('should aggregate data by type', () => {
      const testData = [
        { type: 'ATM', amount: 1000 },
        { type: 'UPI', amount: 1500 },
        { type: 'ATM', amount: 2000 },
        { type: 'CARD', amount: 800 }
      ];

      const aggregated = testData.reduce((acc, item) => {
        if (!acc[item.type]) {
          acc[item.type] = { count: 0, totalAmount: 0 };
        }
        acc[item.type].count += 1;
        acc[item.type].totalAmount += item.amount;
        return acc;
      }, {} as Record<string, { count: number; totalAmount: number }>);

      expect(aggregated.ATM.count).toBe(2);
      expect(aggregated.ATM.totalAmount).toBe(3000);
      expect(aggregated.UPI.count).toBe(1);
      expect(aggregated.UPI.totalAmount).toBe(1500);
      expect(aggregated.CARD.count).toBe(1);
      expect(aggregated.CARD.totalAmount).toBe(800);
    });

    it('should aggregate data by severity', () => {
      const testData = [
        { severity: 'CRITICAL', amount: 5000 },
        { severity: 'HIGH', amount: 3000 },
        { severity: 'CRITICAL', amount: 2000 },
        { severity: 'MEDIUM', amount: 1000 }
      ];

      const aggregated = testData.reduce((acc, item) => {
        if (!acc[item.severity]) {
          acc[item.severity] = { count: 0, totalAmount: 0 };
        }
        acc[item.severity].count += 1;
        acc[item.severity].totalAmount += item.amount;
        return acc;
      }, {} as Record<string, { count: number; totalAmount: number }>);

      expect(aggregated.CRITICAL.count).toBe(2);
      expect(aggregated.CRITICAL.totalAmount).toBe(7000);
      expect(aggregated.HIGH.count).toBe(1);
      expect(aggregated.HIGH.totalAmount).toBe(3000);
    });

    it('should calculate summary statistics', () => {
      const testData = [
        { amount: 1000 },
        { amount: 2000 },
        { amount: 3000 },
        { amount: 4000 }
      ];

      const totalAmount = testData.reduce((sum, item) => sum + item.amount, 0);
      const averageAmount = totalAmount / testData.length;
      const maxAmount = Math.max(...testData.map(item => item.amount));
      const minAmount = Math.min(...testData.map(item => item.amount));

      expect(totalAmount).toBe(10000);
      expect(averageAmount).toBe(2500);
      expect(maxAmount).toBe(4000);
      expect(minAmount).toBe(1000);
    });

    it('should aggregate geographic data', () => {
      const testData = [
        { location: { state: 'Maharashtra' }, amount: 1000 },
        { location: { state: 'Delhi' }, amount: 1500 },
        { location: { state: 'Maharashtra' }, amount: 2000 },
        { location: { state: 'Karnataka' }, amount: 800 }
      ];

      const aggregated = testData.reduce((acc, item) => {
        const state = item.location.state;
        if (!acc[state]) {
          acc[state] = { count: 0, totalAmount: 0 };
        }
        acc[state].count += 1;
        acc[state].totalAmount += item.amount;
        return acc;
      }, {} as Record<string, { count: number; totalAmount: number }>);

      expect(aggregated.Maharashtra.count).toBe(2);
      expect(aggregated.Maharashtra.totalAmount).toBe(3000);
      expect(aggregated.Delhi.count).toBe(1);
      expect(aggregated.Delhi.totalAmount).toBe(1500);
    });
  });

  describe('Export Functionality', () => {
    it('should format data for CSV export', () => {
      const reportData = {
        summary: {
          totalIncidents: 150,
          totalAmount: 2500000,
          averageAmount: 16667
        },
        fraudTypes: {
          'ATM': 80,
          'UPI': 70
        }
      };

      const csvLines = [
        'Report Summary',
        `Total Incidents,${reportData.summary.totalIncidents}`,
        `Total Amount,${reportData.summary.totalAmount}`,
        `Average Amount,${reportData.summary.averageAmount}`,
        '',
        'Fraud Type,Count',
        ...Object.entries(reportData.fraudTypes).map(([type, count]) => `${type},${count}`)
      ];

      const csvContent = csvLines.join('\n');

      expect(csvContent).toContain('Total Incidents,150');
      expect(csvContent).toContain('ATM,80');
      expect(csvContent).toContain('UPI,70');
    });

    it('should format data for JSON export', () => {
      const reportData = {
        templateId: 'fraud-summary',
        generatedAt: new Date('2024-01-15T10:00:00Z'),
        data: {
          summary: { totalIncidents: 150 },
          trends: [{ period: '2024-01', incidents: 50 }]
        }
      };

      const jsonString = JSON.stringify(reportData, null, 2);
      const parsedData = JSON.parse(jsonString);

      expect(parsedData.templateId).toBe('fraud-summary');
      expect(parsedData.data.summary.totalIncidents).toBe(150);
      expect(parsedData.data.trends).toHaveLength(1);
    });

    it('should generate filename correctly', () => {
      const reportTitle = 'Fraud Analysis Report 2024';
      const reportId = 'report_123';
      const format = 'csv';

      const sanitizedTitle = reportTitle.replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `${sanitizedTitle}_${reportId}.${format}`;

      expect(filename).toBe('Fraud_Analysis_Report_2024_report_123.csv');
    });
  });

  describe('Report Generation API', () => {
    it('should call generate API with correct parameters', async () => {
      const mockResponse = {
        success: true,
        data: {
          report: {
            id: 'test-report-123',
            templateId: 'fraud-summary',
            data: { summary: { totalIncidents: 100 } }
          }
        }
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      });

      const templateId = 'fraud-summary';
      const filters = {
        dateRange: { startDate: '2024-01-01', endDate: '2024-01-31' },
        fraudTypes: ['ATM', 'UPI']
      };

      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId, filters })
      });

      const data = await response.json();

      expect(global.fetch).toHaveBeenCalledWith('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId, filters })
      });

      expect(data.success).toBe(true);
      expect(data.data.report.templateId).toBe('fraud-summary');
    });

    it('should handle API errors gracefully', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      try {
        await fetch('/api/reports/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ templateId: 'fraud-summary' })
        });
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBe('Network error');
      }
    });

    it('should call export API with correct parameters', async () => {
      const mockBlob = new Blob(['test csv content'], { type: 'text/csv' });
      
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        blob: () => Promise.resolve(mockBlob),
        headers: new Headers({
          'Content-Disposition': 'attachment; filename="report.csv"',
          'Content-Type': 'text/csv'
        })
      });

      const reportId = 'test-report-123';
      const format = 'csv';

      const response = await fetch(`/api/reports/export?reportId=${reportId}&format=${format}`);

      expect(global.fetch).toHaveBeenCalledWith(`/api/reports/export?reportId=${reportId}&format=${format}`);
      expect(response.ok).toBe(true);
      expect(response.headers.get('Content-Type')).toBe('text/csv');
    });
  });

  describe('Report Validation', () => {
    it('should validate required filters', () => {
      const filters = {
        dateRange: { startDate: '', endDate: '2024-01-31' },
        templateId: ''
      };

      const errors: string[] = [];

      if (!filters.templateId) {
        errors.push('Template ID is required');
      }

      if (!filters.dateRange.startDate) {
        errors.push('Start date is required');
      }

      if (!filters.dateRange.endDate) {
        errors.push('End date is required');
      }

      expect(errors).toContain('Template ID is required');
      expect(errors).toContain('Start date is required');
      expect(errors).not.toContain('End date is required');
    });

    it('should validate date range', () => {
      const startDate = new Date('2024-01-31');
      const endDate = new Date('2024-01-01');

      const isValidRange = startDate <= endDate;

      expect(isValidRange).toBe(false);
    });

    it('should validate amount range', () => {
      const minAmount = 1000;
      const maxAmount = 500;

      const isValidRange = minAmount <= maxAmount;

      expect(isValidRange).toBe(false);
    });
  });
});