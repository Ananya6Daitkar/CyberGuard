import { test, expect } from '@playwright/test';

test.describe('Dashboard Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@cybersec.gov.in');
    await page.fill('input[type="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('should display all dashboard components', async ({ page }) => {
    // Check metrics cards
    await expect(page.locator('[data-testid="metrics-cards"]')).toBeVisible();
    await expect(page.locator('[data-testid="total-incidents"]')).toBeVisible();
    await expect(page.locator('[data-testid="active-hotspots"]')).toBeVisible();
    await expect(page.locator('[data-testid="high-risk-areas"]')).toBeVisible();
    
    // Check fraud trend charts
    await expect(page.locator('[data-testid="fraud-trends"]')).toBeVisible();
    await expect(page.locator('[data-testid="incidents-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="types-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="geographic-chart"]')).toBeVisible();
    
    // Check recent alerts
    await expect(page.locator('[data-testid="recent-alerts"]')).toBeVisible();
    await expect(page.locator('[data-testid="alert-item"]').first()).toBeVisible();
  });

  test('should have working navigation', async ({ page }) => {
    // Test sidebar navigation
    await expect(page.locator('[data-testid="sidebar"]')).toBeVisible();
    
    // Navigate to hotspots
    await page.click('[data-testid="nav-hotspots"]');
    await page.waitForURL('/hotspots');
    await expect(page.locator('h1')).toContainText('Fraud Hotspots');
    
    // Navigate to alerts
    await page.click('[data-testid="nav-alerts"]');
    await page.waitForURL('/alerts');
    await expect(page.locator('h1')).toContainText('Fraud Alerts');
    
    // Navigate to reports
    await page.click('[data-testid="nav-reports"]');
    await page.waitForURL('/reports');
    await expect(page.locator('h1')).toContainText('Reports');
    
    // Navigate back to dashboard
    await page.click('[data-testid="nav-dashboard"]');
    await page.waitForURL('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('should display animated metrics with correct values', async ({ page }) => {
    // Wait for metrics to load and animate
    await page.waitForSelector('[data-testid="total-incidents"]');
    
    // Check that metrics have numeric values
    const totalIncidents = await page.locator('[data-testid="total-incidents"] .metric-value').textContent();
    const activeHotspots = await page.locator('[data-testid="active-hotspots"] .metric-value').textContent();
    const highRiskAreas = await page.locator('[data-testid="high-risk-areas"] .metric-value').textContent();
    
    expect(totalIncidents).toMatch(/^\d+$/);
    expect(activeHotspots).toMatch(/^\d+$/);
    expect(highRiskAreas).toMatch(/^\d+$/);
  });

  test('should have interactive charts', async ({ page }) => {
    // Wait for charts to load
    await page.waitForSelector('[data-testid="incidents-chart"]');
    
    // Test chart interactions (hover effects)
    await page.hover('[data-testid="incidents-chart"] .recharts-line');
    await expect(page.locator('.recharts-tooltip')).toBeVisible();
    
    // Test bar chart interaction
    await page.hover('[data-testid="types-chart"] .recharts-bar');
    await expect(page.locator('.recharts-tooltip')).toBeVisible();
  });

  test('should handle recent alerts interactions', async ({ page }) => {
    // Wait for alerts to load
    await page.waitForSelector('[data-testid="recent-alerts"]');
    
    // Click on first alert to view details
    await page.click('[data-testid="alert-item"]');
    
    // Should open alert detail modal or navigate to alerts page
    await expect(page.locator('[data-testid="alert-detail"]')).toBeVisible();
  });
});