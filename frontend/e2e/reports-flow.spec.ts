import { test, expect } from '@playwright/test';

test.describe('Reports Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@cybersec.gov.in');
    await page.fill('input[type="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
    
    // Navigate to reports page
    await page.click('[data-testid="nav-reports"]');
    await page.waitForURL('/reports');
  });

  test('should display report builder interface', async ({ page }) => {
    // Check report builder components
    await expect(page.locator('[data-testid="report-builder"]')).toBeVisible();
    await expect(page.locator('[data-testid="date-range-picker"]')).toBeVisible();
    await expect(page.locator('[data-testid="location-filter"]')).toBeVisible();
    await expect(page.locator('[data-testid="fraud-type-filter"]')).toBeVisible();
    await expect(page.locator('[data-testid="severity-filter"]')).toBeVisible();
    await expect(page.locator('[data-testid="template-selector"]')).toBeVisible();
  });

  test('should generate report with default settings', async ({ page }) => {
    // Wait for report builder to load
    await page.waitForSelector('[data-testid="report-builder"]');
    
    // Click generate report button
    await page.click('[data-testid="generate-report"]');
    
    // Wait for report generation
    await page.waitForSelector('[data-testid="report-preview"]', { timeout: 10000 });
    
    // Check that report preview is displayed
    await expect(page.locator('[data-testid="report-preview"]')).toBeVisible();
    await expect(page.locator('[data-testid="report-charts"]')).toBeVisible();
    await expect(page.locator('[data-testid="report-summary"]')).toBeVisible();
  });

  test('should filter report by date range', async ({ page }) => {
    // Wait for report builder to load
    await page.waitForSelector('[data-testid="report-builder"]');
    
    // Set custom date range
    await page.fill('[data-testid="start-date"]', '2024-01-01');
    await page.fill('[data-testid="end-date"]', '2024-01-31');
    
    // Generate report
    await page.click('[data-testid="generate-report"]');
    
    // Wait for report generation
    await page.waitForSelector('[data-testid="report-preview"]', { timeout: 10000 });
    
    // Verify report contains date range information
    await expect(page.locator('[data-testid="report-date-range"]')).toContainText('2024-01-01');
    await expect(page.locator('[data-testid="report-date-range"]')).toContainText('2024-01-31');
  });

  test('should filter report by location', async ({ page }) => {
    // Wait for report builder to load
    await page.waitForSelector('[data-testid="report-builder"]');
    
    // Select specific location
    await page.selectOption('[data-testid="location-filter"]', 'Mumbai');
    
    // Generate report
    await page.click('[data-testid="generate-report"]');
    
    // Wait for report generation
    await page.waitForSelector('[data-testid="report-preview"]', { timeout: 10000 });
    
    // Verify report is filtered by location
    await expect(page.locator('[data-testid="report-location"]')).toContainText('Mumbai');
  });

  test('should export report as PDF', async ({ page }) => {
    // Generate a report first
    await page.waitForSelector('[data-testid="report-builder"]');
    await page.click('[data-testid="generate-report"]');
    await page.waitForSelector('[data-testid="report-preview"]', { timeout: 10000 });
    
    // Set up download promise before clicking
    const downloadPromise = page.waitForEvent('download');
    
    // Click export PDF button
    await page.click('[data-testid="export-pdf"]');
    
    // Wait for download to start
    const download = await downloadPromise;
    
    // Verify download
    expect(download.suggestedFilename()).toContain('.pdf');
  });

  test('should export report as CSV', async ({ page }) => {
    // Generate a report first
    await page.waitForSelector('[data-testid="report-builder"]');
    await page.click('[data-testid="generate-report"]');
    await page.waitForSelector('[data-testid="report-preview"]', { timeout: 10000 });
    
    // Set up download promise before clicking
    const downloadPromise = page.waitForEvent('download');
    
    // Click export CSV button
    await page.click('[data-testid="export-csv"]');
    
    // Wait for download to start
    const download = await downloadPromise;
    
    // Verify download
    expect(download.suggestedFilename()).toContain('.csv');
  });

  test('should select different report templates', async ({ page }) => {
    // Wait for report builder to load
    await page.waitForSelector('[data-testid="report-builder"]');
    
    // Select executive summary template
    await page.selectOption('[data-testid="template-selector"]', 'executive-summary');
    
    // Generate report
    await page.click('[data-testid="generate-report"]');
    
    // Wait for report generation
    await page.waitForSelector('[data-testid="report-preview"]', { timeout: 10000 });
    
    // Verify template-specific content
    await expect(page.locator('[data-testid="executive-summary"]')).toBeVisible();
  });

  test('should show report generation progress', async ({ page }) => {
    // Wait for report builder to load
    await page.waitForSelector('[data-testid="report-builder"]');
    
    // Click generate report
    await page.click('[data-testid="generate-report"]');
    
    // Should show loading indicator
    await expect(page.locator('[data-testid="report-loading"]')).toBeVisible();
    
    // Wait for report to complete
    await page.waitForSelector('[data-testid="report-preview"]', { timeout: 10000 });
    
    // Loading indicator should be hidden
    await expect(page.locator('[data-testid="report-loading"]')).not.toBeVisible();
  });
});