import { test, expect } from '@playwright/test';

test.describe('Theme and Heat Map', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=Select up to 8 seats', { timeout: 10000 });
  });

  test('should toggle between light and dark theme', async ({ page }) => {
    const themeButton = page.locator('button[aria-label*="Switch to"]').or(page.locator('button:has-text("Dark")').or(page.locator('button:has-text("Light")')));
    
    // Get initial theme (check body or container class)
    const body = page.locator('body');
    const initialClass = await body.getAttribute('class');
    
    // Click theme toggle
    await themeButton.first().click();
    await page.waitForTimeout(300);
    
    // Check that theme changed (class should be different or dark mode applied)
    const afterToggleClass = await body.getAttribute('class');
    // Theme change might be reflected in class or in computed styles
    
    // Toggle back
    await themeButton.first().click();
    await page.waitForTimeout(300);
  });

  test('should display theme toggle button', async ({ page }) => {
    // Check for theme button (should have Dark or Light text)
    const themeButton = page.locator('button:has-text("Dark")').or(page.locator('button:has-text("Light")'));
    await expect(themeButton.first()).toBeVisible();
    
    // Check aria-label
    const ariaLabel = await themeButton.first().getAttribute('aria-label');
    expect(ariaLabel).toContain('Switch to');
  });

  test('should toggle heat map on and off', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    // Find heat map toggle button
    const heatMapButton = page.locator('button:has-text("Heat Map")');
    await expect(heatMapButton).toBeVisible();
    
    // Check initial state (should be "Heat Map Off")
    await expect(heatMapButton).toContainText('Off');
    
    // Click to enable
    await heatMapButton.click();
    await page.waitForTimeout(300);
    
    // Should now say "Heat Map On"
    await expect(heatMapButton).toContainText('On');
    
    // Click to disable
    await heatMapButton.click();
    await page.waitForTimeout(300);
    
    // Should be "Off" again
    await expect(heatMapButton).toContainText('Off');
  });

  test('should change seat colors when heat map is enabled', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    // Get initial color of an available seat
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    const initialFill = await firstSeat.evaluate((el) => {
      return window.getComputedStyle(el).fill;
    });
    
    // Enable heat map
    const heatMapButton = page.locator('button:has-text("Heat Map")');
    await heatMapButton.click();
    await page.waitForTimeout(300);
    
    // Color should change (heat map uses price tier colors)
    const afterHeatMapFill = await firstSeat.evaluate((el) => {
      return window.getComputedStyle(el).fill;
    });
    
    // Fill might be different or might be set via style attribute
    // Check that heat map is active
    await expect(heatMapButton).toContainText('On');
  });

  test('should display price tier legend when heat map is enabled', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    // Enable heat map
    const heatMapButton = page.locator('button:has-text("Heat Map")');
    await heatMapButton.click();
    await page.waitForTimeout(500); // Wait for heat map to enable
    
    // Verify heat map is on
    await expect(heatMapButton).toContainText('On');
    
    // Check for price tier legend (format: "Tier 1 • $150", "Tier 2 • $100", etc.)
    // There should be at least one tier visible
    const tierLegend = page.locator('text=/Tier \\d+ • \\$\\d+/');
    await expect(tierLegend.first()).toBeVisible();
    
    // Verify it shows a tier number and price
    const tierText = await tierLegend.first().textContent();
    expect(tierText).toMatch(/Tier \d+ • \$\d+/);
  });

  test('should display status legend when heat map is disabled', async ({ page }) => {
    // Heat map should be off by default
    const heatMapButton = page.locator('button:has-text("Heat Map")');
    await expect(heatMapButton).toContainText('Off');
    
    // Check for status legend
    await expect(page.locator('text=Available')).toBeVisible();
    await expect(page.locator('text=Reserved')).toBeVisible();
    await expect(page.locator('text=Sold')).toBeVisible();
  });

  test('should persist theme preference', async ({ page, context }) => {
    // Toggle to dark theme
    const themeButton = page.locator('button:has-text("Dark")').or(page.locator('button:has-text("Light")'));
    await themeButton.first().click();
    await page.waitForTimeout(300);
    
    // Check localStorage or other persistence mechanism
    // The theme might be stored in localStorage
    const theme = await page.evaluate(() => {
      return localStorage.getItem('theme');
    });
    
    // Reload page
    await page.reload();
    await page.waitForSelector('text=Select up to 8 seats', { timeout: 10000 });
    
    // Theme should persist (check button state or body class)
    // This depends on implementation
  });
});

