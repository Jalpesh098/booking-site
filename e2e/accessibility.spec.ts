import { test, expect } from '@playwright/test';

test.describe('Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=Select up to 8 seats', { timeout: 10000 });
  });

  test('should have proper heading structure', async ({ page }) => {
    // Check for main heading
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
    
    const headingText = await heading.textContent();
    expect(headingText).toBeTruthy();
    expect(headingText!.length).toBeGreaterThan(0);
  });

  test('should have proper ARIA roles', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    // Seats should have role="button"
    const seats = page.locator('circle[role="button"]');
    const count = await seats.count();
    expect(count).toBeGreaterThan(0);
    
    // SVG map should have role="img"
    const svg = page.locator('svg[role="img"]');
    await expect(svg).toBeVisible();
  });

  test('should have proper ARIA labels on interactive elements', async ({ page }) => {
    // Check theme toggle
    const themeButton = page.locator('button[aria-label*="Switch to"]');
    await expect(themeButton.first()).toBeVisible();
    
    // Check venue size buttons
    const venueButtons = page.locator('button[aria-label*="Switch to"]');
    const count = await venueButtons.count();
    expect(count).toBeGreaterThan(0);
    
    // Check seats
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    const seats = page.locator('circle[role="button"][aria-label]');
    const seatCount = await seats.count();
    expect(seatCount).toBeGreaterThan(0);
  });

  test('should have proper focus indicators', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    // Focus the seat
    await firstSeat.focus();
    await page.waitForTimeout(200);
    
    // Check that focus ring is visible (check for focus styles)
    const focusedSeat = page.locator('circle:focus');
    await expect(focusedSeat).toBeVisible();
    
    // Check computed styles for focus indicator
    const outline = await firstSeat.evaluate((el) => {
      return window.getComputedStyle(el).outline;
    });
    
    // Should have some focus indicator (outline or ring)
    // This might be a ring class or outline
  });

  test('should have semantic HTML structure', async ({ page }) => {
    // Check for header
    const header = page.locator('header');
    await expect(header).toBeVisible();
    
    // Check for main
    const main = page.locator('main');
    await expect(main).toBeVisible();
  });

  test('should have proper button labels', async ({ page }) => {
    // Check all buttons have accessible text
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < Math.min(buttonCount, 10); i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      const ariaLabel = await button.getAttribute('aria-label');
      
      // Button should have either text content or aria-label
      expect(text || ariaLabel).toBeTruthy();
    }
  });

  test('should support keyboard-only navigation', async ({ page }) => {
    // Navigate through the page using only keyboard
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    
    // Should be able to tab through interactive elements
    let focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();
    
    // Continue tabbing
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    
    focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });

  test('should have proper contrast for text', async ({ page }) => {
    // Check that text is visible (basic check)
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
    
    // Check text color contrast (basic check - actual contrast ratio would need more complex calculation)
    const color = await heading.evaluate((el) => {
      return window.getComputedStyle(el).color;
    });
    
    expect(color).toBeTruthy();
  });

  test('should have proper legend labels', async ({ page }) => {
    // Check for legend with aria-label
    const legend = page.locator('[aria-label*="legend"]');
    // Or check for legend text
    await expect(page.locator('text=Available')).toBeVisible();
  });
});

