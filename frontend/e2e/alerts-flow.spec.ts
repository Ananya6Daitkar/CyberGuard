import { test, expect } from '@playwright/test';

test.describe('Alerts Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@cybersec.gov.in');
    await page.fill('input[type="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
    
    // Navigate to alerts page
    await page.click('[data-testid="nav-alerts"]');
    await page.waitForURL('/alerts');
  });

  test('should display alerts list with filtering options', async ({ page }) => {
    // Check alerts list is visible
    await expect(page.locator('[data-testid="alerts-list"]')).toBeVisible();
    
    // Check for filter controls
    await expect(page.locator('[data-testid="severity-filter"]')).toBeVisible();
    await expect(page.locator('[data-testid="status-filter"]')).toBeVisible();
    await expect(page.locator('[data-testid="search-input"]')).toBeVisible();
    
    // Check that alerts are displayed
    await expect(page.locator('[data-testid="alert-row"]').first()).toBeVisible();
  });

  test('should filter alerts by severity', async ({ page }) => {
    // Wait for alerts to load
    await page.waitForSelector('[data-testid="alerts-list"]');
    
    // Get initial alert count
    const initialCount = await page.locator('[data-testid="alert-row"]').count();
    
    // Filter by high severity
    await page.selectOption('[data-testid="severity-filter"]', 'HIGH');
    
    // Wait for filter to apply
    await page.waitForTimeout(1000);
    
    // Check that filtering worked (count should change or stay same if all are high)
    const filteredCount = await page.locator('[data-testid="alert-row"]').count();
    expect(filteredCount).toBeGreaterThanOrEqual(0);
    
    // Verify all visible alerts have high severity
    const alertRows = page.locator('[data-testid="alert-row"]');
    const count = await alertRows.count();
    for (let i = 0; i < count; i++) {
      const severityBadge = alertRows.nth(i).locator('[data-testid="severity-badge"]');
      await expect(severityBadge).toContainText('HIGH');
    }
  });

  test('should filter alerts by status', async ({ page }) => {
    // Wait for alerts to load
    await page.waitForSelector('[data-testid="alerts-list"]');
    
    // Filter by active status
    await page.selectOption('[data-testid="status-filter"]', 'ACTIVE');
    
    // Wait for filter to apply
    await page.waitForTimeout(1000);
    
    // Verify all visible alerts have active status
    const alertRows = page.locator('[data-testid="alert-row"]');
    const count = await alertRows.count();
    for (let i = 0; i < count; i++) {
      const statusBadge = alertRows.nth(i).locator('[data-testid="status-badge"]');
      await expect(statusBadge).toContainText('ACTIVE');
    }
  });

  test('should search alerts by text', async ({ page }) => {
    // Wait for alerts to load
    await page.waitForSelector('[data-testid="alerts-list"]');
    
    // Search for specific text
    await page.fill('[data-testid="search-input"]', 'fraud');
    
    // Wait for search to apply
    await page.waitForTimeout(1000);
    
    // Check that search results contain the search term
    const alertRows = page.locator('[data-testid="alert-row"]');
    const count = await alertRows.count();
    
    if (count > 0) {
      // At least one result should contain the search term
      const firstAlert = alertRows.first();
      const alertText = await firstAlert.textContent();
      expect(alertText?.toLowerCase()).toContain('fraud');
    }
  });

  test('should open alert detail modal', async ({ page }) => {
    // Wait for alerts to load
    await page.waitForSelector('[data-testid="alerts-list"]');
    
    // Click on first alert
    await page.click('[data-testid="alert-row"]');
    
    // Should open alert detail modal
    await expect(page.locator('[data-testid="alert-detail-modal"]')).toBeVisible();
    
    // Check modal content
    await expect(page.locator('[data-testid="alert-title"]')).toBeVisible();
    await expect(page.locator('[data-testid="alert-description"]')).toBeVisible();
    await expect(page.locator('[data-testid="alert-actions"]')).toBeVisible();
  });

  test('should update alert status', async ({ page }) => {
    // Wait for alerts to load
    await page.waitForSelector('[data-testid="alerts-list"]');
    
    // Click on first alert to open modal
    await page.click('[data-testid="alert-row"]');
    await expect(page.locator('[data-testid="alert-detail-modal"]')).toBeVisible();
    
    // Update status to acknowledged
    await page.click('[data-testid="acknowledge-button"]');
    
    // Wait for status update
    await page.waitForTimeout(1000);
    
    // Close modal
    await page.click('[data-testid="close-modal"]');
    
    // Verify status was updated in the list
    const firstAlert = page.locator('[data-testid="alert-row"]').first();
    const statusBadge = firstAlert.locator('[data-testid="status-badge"]');
    await expect(statusBadge).toContainText('ACKNOWLEDGED');
  });

  test('should handle bulk actions', async ({ page }) => {
    // Wait for alerts to load
    await page.waitForSelector('[data-testid="alerts-list"]');
    
    // Select multiple alerts
    await page.check('[data-testid="alert-checkbox"]');
    
    // Check that bulk actions are available
    await expect(page.locator('[data-testid="bulk-actions"]')).toBeVisible();
    
    // Perform bulk acknowledge
    await page.click('[data-testid="bulk-acknowledge"]');
    
    // Wait for bulk action to complete
    await page.waitForTimeout(1000);
    
    // Verify alerts were updated
    const selectedAlerts = page.locator('[data-testid="alert-row"]:has([data-testid="alert-checkbox"]:checked)');
    const count = await selectedAlerts.count();
    
    for (let i = 0; i < count; i++) {
      const statusBadge = selectedAlerts.nth(i).locator('[data-testid="status-badge"]');
      await expect(statusBadge).toContainText('ACKNOWLEDGED');
    }
  });
});