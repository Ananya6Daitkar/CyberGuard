import { test, expect } from '@playwright/test';

test.describe('Responsive Design Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@cybersec.gov.in');
    await page.fill('input[type="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('should display correctly on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check mobile navigation
    await expect(page.locator('[data-testid="mobile-menu-button"]')).toBeVisible();
    
    // Open mobile menu
    await page.click('[data-testid="mobile-menu-button"]');
    await expect(page.locator('[data-testid="mobile-sidebar"]')).toBeVisible();
    
    // Check that desktop sidebar is hidden
    await expect(page.locator('[data-testid="desktop-sidebar"]')).not.toBeVisible();
    
    // Check that content is properly stacked
    await expect(page.locator('[data-testid="metrics-cards"]')).toBeVisible();
    
    // Metrics cards should stack vertically on mobile
    const metricsCards = page.locator('[data-testid="metric-card"]');
    const firstCard = metricsCards.first();
    const secondCard = metricsCards.nth(1);
    
    const firstCardBox = await firstCard.boundingBox();
    const secondCardBox = await secondCard.boundingBox();
    
    if (firstCardBox && secondCardBox) {
      // Second card should be below first card (higher Y position)
      expect(secondCardBox.y).toBeGreaterThan(firstCardBox.y);
    }
  });

  test('should display correctly on tablet devices', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    
    // Check that layout adapts to tablet size
    await expect(page.locator('[data-testid="sidebar"]')).toBeVisible();
    await expect(page.locator('[data-testid="metrics-cards"]')).toBeVisible();
    
    // Charts should be visible and properly sized
    await expect(page.locator('[data-testid="fraud-trends"]')).toBeVisible();
    
    // Check that charts don't overflow
    const chartsContainer = page.locator('[data-testid="fraud-trends"]');
    const containerBox = await chartsContainer.boundingBox();
    
    if (containerBox) {
      expect(containerBox.width).toBeLessThanOrEqual(768);
    }
  });

  test('should display correctly on desktop', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    // Check desktop layout
    await expect(page.locator('[data-testid="desktop-sidebar"]')).toBeVisible();
    await expect(page.locator('[data-testid="mobile-menu-button"]')).not.toBeVisible();
    
    // Check that content uses full width
    await expect(page.locator('[data-testid="main-content"]')).toBeVisible();
    
    // Metrics cards should be in a row on desktop
    const metricsCards = page.locator('[data-testid="metric-card"]');
    const firstCard = metricsCards.first();
    const secondCard = metricsCards.nth(1);
    
    const firstCardBox = await firstCard.boundingBox();
    const secondCardBox = await secondCard.boundingBox();
    
    if (firstCardBox && secondCardBox) {
      // Cards should be roughly at the same Y position (side by side)
      expect(Math.abs(secondCardBox.y - firstCardBox.y)).toBeLessThan(50);
    }
  });

  test('should handle map responsiveness', async ({ page }) => {
    // Navigate to hotspots page
    await page.click('[data-testid="nav-hotspots"]');
    await page.waitForURL('/hotspots');
    
    // Test mobile map
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForSelector('.leaflet-container');
    
    const mapContainer = page.locator('.leaflet-container');
    const mapBox = await mapContainer.boundingBox();
    
    if (mapBox) {
      // Map should fit within mobile viewport
      expect(mapBox.width).toBeLessThanOrEqual(375);
    }
    
    // Test tablet map
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500); // Wait for resize
    
    const tabletMapBox = await mapContainer.boundingBox();
    if (tabletMapBox) {
      expect(tabletMapBox.width).toBeLessThanOrEqual(768);
    }
    
    // Test desktop map
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(500);
    
    const desktopMapBox = await mapContainer.boundingBox();
    if (desktopMapBox) {
      expect(desktopMapBox.width).toBeGreaterThan(768);
    }
  });

  test('should handle alerts list responsiveness', async ({ page }) => {
    // Navigate to alerts page
    await page.click('[data-testid="nav-alerts"]');
    await page.waitForURL('/alerts');
    
    // Test mobile alerts list
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForSelector('[data-testid="alerts-list"]');
    
    // On mobile, table should be scrollable or cards should stack
    const alertsList = page.locator('[data-testid="alerts-list"]');
    await expect(alertsList).toBeVisible();
    
    // Check if mobile view uses cards instead of table
    const alertCards = page.locator('[data-testid="alert-card"]');
    const alertTable = page.locator('[data-testid="alerts-table"]');
    
    // Either cards should be visible or table should be scrollable
    const hasCards = await alertCards.first().isVisible().catch(() => false);
    const hasTable = await alertTable.isVisible().catch(() => false);
    
    expect(hasCards || hasTable).toBeTruthy();
  });

  test('should handle reports page responsiveness', async ({ page }) => {
    // Navigate to reports page
    await page.click('[data-testid="nav-reports"]');
    await page.waitForURL('/reports');
    
    // Test mobile reports
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForSelector('[data-testid="report-builder"]');
    
    // Report builder should be visible and usable on mobile
    await expect(page.locator('[data-testid="report-builder"]')).toBeVisible();
    
    // Form elements should be stacked vertically
    const dateRangePicker = page.locator('[data-testid="date-range-picker"]');
    const locationFilter = page.locator('[data-testid="location-filter"]');
    
    const datePickerBox = await dateRangePicker.boundingBox();
    const locationFilterBox = await locationFilter.boundingBox();
    
    if (datePickerBox && locationFilterBox) {
      // Location filter should be below date picker on mobile
      expect(locationFilterBox.y).toBeGreaterThan(datePickerBox.y);
    }
  });

  test('should handle touch interactions on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Test mobile menu touch interaction
    await page.tap('[data-testid="mobile-menu-button"]');
    await expect(page.locator('[data-testid="mobile-sidebar"]')).toBeVisible();
    
    // Test navigation touch
    await page.tap('[data-testid="nav-hotspots"]');
    await page.waitForURL('/hotspots');
    
    // Test map touch interactions
    await page.waitForSelector('.leaflet-container');
    
    // Simulate touch on map (should work without errors)
    await page.tap('.leaflet-container');
    
    // Map should still be functional
    await expect(page.locator('.leaflet-container')).toBeVisible();
  });

  test('should maintain functionality across breakpoints', async ({ page }) => {
    const viewports = [
      { width: 375, height: 667, name: 'mobile' },
      { width: 768, height: 1024, name: 'tablet' },
      { width: 1920, height: 1080, name: 'desktop' }
    ];
    
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(500); // Wait for resize
      
      // Test navigation functionality
      await page.click('[data-testid="nav-dashboard"]');
      await page.waitForURL('/dashboard');
      await expect(page.locator('[data-testid="metrics-cards"]')).toBeVisible();
      
      // Test alerts navigation
      await page.click('[data-testid="nav-alerts"]');
      await page.waitForURL('/alerts');
      await expect(page.locator('[data-testid="alerts-list"]')).toBeVisible();
      
      // Return to dashboard for next iteration
      await page.click('[data-testid="nav-dashboard"]');
      await page.waitForURL('/dashboard');
    }
  });
});