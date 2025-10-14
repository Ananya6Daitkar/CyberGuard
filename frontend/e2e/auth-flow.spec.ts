import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should complete login flow successfully', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');
    
    // Verify login page elements
    await expect(page.locator('h1')).toContainText('Cyber Fraud Dashboard');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    
    // Fill login form
    await page.fill('input[type="email"]', 'admin@cybersec.gov.in');
    await page.fill('input[type="password"]', 'SecurePass123!');
    
    // Submit login
    await page.click('button[type="submit"]');
    
    // Wait for redirect to dashboard
    await page.waitForURL('/dashboard');
    
    // Verify successful login by checking dashboard elements
    await expect(page.locator('h1')).toContainText('Dashboard');
    await expect(page.locator('[data-testid="metrics-cards"]')).toBeVisible();
    await expect(page.locator('[data-testid="fraud-trends"]')).toBeVisible();
    await expect(page.locator('[data-testid="recent-alerts"]')).toBeVisible();
  });

  test('should handle invalid login credentials', async ({ page }) => {
    await page.goto('/login');
    
    // Fill with invalid credentials
    await page.fill('input[type="email"]', 'invalid@email.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    
    // Submit login
    await page.click('button[type="submit"]');
    
    // Should show error message and stay on login page
    await expect(page.locator('.error-message')).toBeVisible();
    await expect(page).toHaveURL('/login');
  });

  test('should logout successfully', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@cybersec.gov.in');
    await page.fill('input[type="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
    
    // Click logout button
    await page.click('[data-testid="logout-button"]');
    
    // Should redirect to login page
    await page.waitForURL('/login');
    await expect(page.locator('h1')).toContainText('Cyber Fraud Dashboard');
  });

  test('should redirect unauthenticated users to login', async ({ page }) => {
    // Try to access protected route without authentication
    await page.goto('/dashboard');
    
    // Should redirect to login
    await page.waitForURL('/login');
    await expect(page.locator('h1')).toContainText('Cyber Fraud Dashboard');
  });
});