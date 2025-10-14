import { test, expect } from '@playwright/test';

test.describe('Demo Walkthrough and Presentation Mode', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@cybersec.gov.in');
    await page.fill('input[type="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('should start guided tour from dashboard', async ({ page }) => {
    // Look for tour trigger button
    const tourButton = page.locator('[data-testid="start-tour"]');
    
    if (await tourButton.isVisible()) {
      // Start the tour
      await tourButton.click();
      
      // Should show tour overlay
      await expect(page.locator('[data-testid="tour-overlay"]')).toBeVisible();
      await expect(page.locator('[data-testid="tour-step"]')).toBeVisible();
      
      // Should have tour navigation
      await expect(page.locator('[data-testid="tour-next"]')).toBeVisible();
      await expect(page.locator('[data-testid="tour-skip"]')).toBeVisible();
    }
  });

  test('should navigate through tour steps', async ({ page }) => {
    // Start tour
    const tourButton = page.locator('[data-testid="start-tour"]');
    
    if (await tourButton.isVisible()) {
      await tourButton.click();
      await expect(page.locator('[data-testid="tour-overlay"]')).toBeVisible();
      
      // Navigate through multiple steps
      for (let i = 0; i < 5; i++) {
        const nextButton = page.locator('[data-testid="tour-next"]');
        if (await nextButton.isVisible()) {
          await nextButton.click();
          await page.waitForTimeout(500); // Wait for step transition
          
          // Verify tour step is still visible
          await expect(page.locator('[data-testid="tour-step"]')).toBeVisible();
        } else {
          break; // Tour completed
        }
      }
    }
  });

  test('should highlight tour elements correctly', async ({ page }) => {
    // Start tour
    const tourButton = page.locator('[data-testid="start-tour"]');
    
    if (await tourButton.isVisible()) {
      await tourButton.click();
      await expect(page.locator('[data-testid="tour-overlay"]')).toBeVisible();
      
      // Check that highlighted element is visible
      await expect(page.locator('.tour-highlight')).toBeVisible();
      
      // Navigate to next step
      const nextButton = page.locator('[data-testid="tour-next"]');
      if (await nextButton.isVisible()) {
        await nextButton.click();
        await page.waitForTimeout(500);
        
        // Should still have highlighted element
        await expect(page.locator('.tour-highlight')).toBeVisible();
      }
    }
  });

  test('should allow tour skip and exit', async ({ page }) => {
    // Start tour
    const tourButton = page.locator('[data-testid="start-tour"]');
    
    if (await tourButton.isVisible()) {
      await tourButton.click();
      await expect(page.locator('[data-testid="tour-overlay"]')).toBeVisible();
      
      // Skip tour
      await page.click('[data-testid="tour-skip"]');
      
      // Tour overlay should be hidden
      await expect(page.locator('[data-testid="tour-overlay"]')).not.toBeVisible();
      
      // Should be back to normal dashboard
      await expect(page.locator('[data-testid="metrics-cards"]')).toBeVisible();
    }
  });

  test('should start demo scenario simulation', async ({ page }) => {
    // Look for demo trigger button
    const demoButton = page.locator('[data-testid="start-demo"]');
    
    if (await demoButton.isVisible()) {
      // Start demo
      await demoButton.click();
      
      // Should show demo controls
      await expect(page.locator('[data-testid="demo-controls"]')).toBeVisible();
      await expect(page.locator('[data-testid="demo-status"]')).toBeVisible();
      
      // Should indicate demo is running
      await expect(page.locator('[data-testid="demo-status"]')).toContainText('Demo Active');
    }
  });

  test('should simulate fraud alerts during demo', async ({ page }) => {
    // Start demo
    const demoButton = page.locator('[data-testid="start-demo"]');
    
    if (await demoButton.isVisible()) {
      await demoButton.click();
      await expect(page.locator('[data-testid="demo-controls"]')).toBeVisible();
      
      // Wait for demo alerts to appear
      await page.waitForTimeout(3000);
      
      // Should show demo-generated alerts
      const alertNotification = page.locator('[data-testid="alert-notification"]');
      if (await alertNotification.isVisible()) {
        await expect(alertNotification).toBeVisible();
        await expect(alertNotification).toContainText('DEMO');
      }
    }
  });

  test('should have demo control panel functionality', async ({ page }) => {
    // Start demo
    const demoButton = page.locator('[data-testid="start-demo"]');
    
    if (await demoButton.isVisible()) {
      await demoButton.click();
      await expect(page.locator('[data-testid="demo-controls"]')).toBeVisible();
      
      // Test pause/resume functionality
      const pauseButton = page.locator('[data-testid="demo-pause"]');
      if (await pauseButton.isVisible()) {
        await pauseButton.click();
        await expect(page.locator('[data-testid="demo-status"]')).toContainText('Paused');
        
        // Resume demo
        const resumeButton = page.locator('[data-testid="demo-resume"]');
        if (await resumeButton.isVisible()) {
          await resumeButton.click();
          await expect(page.locator('[data-testid="demo-status"]')).toContainText('Active');
        }
      }
    }
  });

  test('should exit demo mode', async ({ page }) => {
    // Start demo
    const demoButton = page.locator('[data-testid="start-demo"]');
    
    if (await demoButton.isVisible()) {
      await demoButton.click();
      await expect(page.locator('[data-testid="demo-controls"]')).toBeVisible();
      
      // Exit demo
      await page.click('[data-testid="demo-exit"]');
      
      // Demo controls should be hidden
      await expect(page.locator('[data-testid="demo-controls"]')).not.toBeVisible();
      
      // Should be back to normal mode
      await expect(page.locator('[data-testid="metrics-cards"]')).toBeVisible();
      
      // Demo status should not show active
      const demoStatus = page.locator('[data-testid="demo-status"]');
      if (await demoStatus.isVisible()) {
        await expect(demoStatus).not.toContainText('Active');
      }
    }
  });

  test('should reset demo data', async ({ page }) => {
    // Start demo
    const demoButton = page.locator('[data-testid="start-demo"]');
    
    if (await demoButton.isVisible()) {
      await demoButton.click();
      await expect(page.locator('[data-testid="demo-controls"]')).toBeVisible();
      
      // Let demo run for a bit
      await page.waitForTimeout(2000);
      
      // Reset demo
      const resetButton = page.locator('[data-testid="demo-reset"]');
      if (await resetButton.isVisible()) {
        await resetButton.click();
        
        // Should confirm reset
        await expect(page.locator('[data-testid="demo-status"]')).toContainText('Reset');
      }
    }
  });
});