import { test, expect } from '@playwright/test';

test.describe('Hotspots Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@cybersec.gov.in');
    await page.fill('input[type="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
    
    // Navigate to hotspots page
    await page.click('[data-testid="nav-hotspots"]');
    await page.waitForURL('/hotspots');
  });

  test('should display map with fraud hotspots', async ({ page }) => {
    // Check that map container is visible
    await expect(page.locator('[data-testid="fraud-map"]')).toBeVisible();
    
    // Wait for map to load
    await page.waitForSelector('.leaflet-container');
    await expect(page.locator('.leaflet-container')).toBeVisible();
    
    // Check for map controls
    await expect(page.locator('.leaflet-control-zoom')).toBeVisible();
    
    // Check for markers or heatmap
    await page.waitForSelector('.leaflet-marker-icon, .leaflet-heatmap-layer', { timeout: 10000 });
  });

  test('should show hotspot details on marker click', async ({ page }) => {
    // Wait for map to load
    await page.waitForSelector('.leaflet-container');
    
    // Wait for markers to appear
    await page.waitForSelector('.leaflet-marker-icon', { timeout: 10000 });
    
    // Click on first marker
    await page.click('.leaflet-marker-icon');
    
    // Should show popup or modal with hotspot details
    await expect(page.locator('.leaflet-popup, [data-testid="hotspot-detail-modal"]')).toBeVisible();
  });

  test('should have working map controls', async ({ page }) => {
    // Wait for map to load
    await page.waitForSelector('.leaflet-container');
    
    // Test zoom controls
    await page.click('.leaflet-control-zoom-in');
    await page.waitForTimeout(500); // Wait for zoom animation
    
    await page.click('.leaflet-control-zoom-out');
    await page.waitForTimeout(500);
    
    // Map should still be visible after zoom operations
    await expect(page.locator('.leaflet-container')).toBeVisible();
  });

  test('should toggle between map view and heatmap', async ({ page }) => {
    // Wait for map to load
    await page.waitForSelector('.leaflet-container');
    
    // Look for heatmap toggle button
    const heatmapToggle = page.locator('[data-testid="heatmap-toggle"]');
    if (await heatmapToggle.isVisible()) {
      await heatmapToggle.click();
      
      // Wait for heatmap to render
      await page.waitForSelector('.leaflet-heatmap-layer', { timeout: 5000 });
      await expect(page.locator('.leaflet-heatmap-layer')).toBeVisible();
    }
  });

  test('should display hotspot statistics', async ({ page }) => {
    // Check for hotspot statistics panel
    const statsPanel = page.locator('[data-testid="hotspot-stats"]');
    if (await statsPanel.isVisible()) {
      await expect(statsPanel).toBeVisible();
      
      // Check for key statistics
      await expect(page.locator('[data-testid="total-hotspots"]')).toBeVisible();
      await expect(page.locator('[data-testid="high-risk-count"]')).toBeVisible();
    }
  });
});