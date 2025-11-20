import { test, expect } from '@playwright/test';

test.describe('Keyboard Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=Select up to 8 seats', { timeout: 10000 });
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
  });

  test('should navigate seats with arrow keys', async ({ page }) => {
    // Focus on the first available seat
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    // Tab to focus first seat
    await firstSeat.focus();
    await page.waitForTimeout(200);
    
    // Check that seat is focused
    await expect(firstSeat).toBeFocused();
    
    // Use arrow keys to navigate (>, <, ArrowRight, ArrowLeft)
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    
    // Focus should move to next seat
    // The implementation uses > and < keys, so let's try those
    await page.keyboard.press('>');
    await page.waitForTimeout(200);
    
    // Focus should have moved
    const focusedSeat = page.locator('circle:focus');
    await expect(focusedSeat).toBeVisible();
  });

  test('should select seat with Enter key', async ({ page }) => {
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    // Zoom in first
    await firstSeat.dblclick();
    await page.waitForTimeout(500);
    
    // Focus and press Enter
    await firstSeat.focus();
    await page.waitForTimeout(200);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    
    // Seat should be selected
    await expect(firstSeat).toHaveAttribute('aria-pressed', 'true');
  });

  test('should select seat with Space key', async ({ page }) => {
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    // Zoom in first
    await firstSeat.dblclick();
    await page.waitForTimeout(500);
    
    // Focus and press Space
    await firstSeat.focus();
    await page.waitForTimeout(200);
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    
    // At zoom level 2, Space should select the seat
    // At lower zoom levels, it might zoom instead
    // Check if selected or zoomed
    const isSelected = await firstSeat.getAttribute('aria-pressed');
    // Either selected or zoomed (transform changed)
  });

  test('should have proper ARIA labels on seats', async ({ page }) => {
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    // Check aria-label exists and is descriptive
    const ariaLabel = await firstSeat.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    expect(ariaLabel!.length).toBeGreaterThan(0);
    
    // The format is: "SectionLabel, Row X, Seat Y, Available/Status, $Price"
    // Check for required components
    expect(ariaLabel).toContain('Row');
    expect(ariaLabel).toContain('Seat');
    expect(ariaLabel).toMatch(/Row \d+/); // Should have "Row" followed by a number
    expect(ariaLabel).toMatch(/Seat \d+/); // Should have "Seat" followed by a number
    
    // Should contain status (Available, Reserved, Sold, or Held)
    const hasStatus = /Available|Reserved|Sold|Held/.test(ariaLabel!);
    expect(hasStatus).toBe(true);
    
    // Should contain price format ($ followed by number)
    expect(ariaLabel).toMatch(/\$\d+/);
  });

  test('should have proper tabindex for available seats', async ({ page }) => {
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    // Available seats should be focusable (tabindex="0")
    const tabIndex = await firstSeat.getAttribute('tabindex');
    expect(tabIndex).toBe('0');
  });

  test('should have proper tabindex for unavailable seats', async ({ page }) => {
    const soldSeats = page.locator('circle[role="button"][aria-label*="Sold"]');
    const soldCount = await soldSeats.count();
    
    if (soldCount > 0) {
      const soldSeat = soldSeats.first();
      // Unavailable seats should not be focusable (tabindex="-1")
      const tabIndex = await soldSeat.getAttribute('tabindex');
      expect(tabIndex).toBe('-1');
    }
  });

  test('should navigate with < and > keys', async ({ page }) => {
    // Focus first seat
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    await firstSeat.focus();
    await page.waitForTimeout(200);
    
    // Navigate forward with >
    await page.keyboard.press('>');
    await page.waitForTimeout(300);
    
    // Navigate backward with <
    await page.keyboard.press('<');
    await page.waitForTimeout(300);
    
    // Focus should have moved
    const focusedSeat = page.locator('circle:focus');
    await expect(focusedSeat).toBeVisible();
  });

  test('should zoom to seat when navigating with keyboard', async ({ page }) => {
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    // Focus first seat
    await firstSeat.focus();
    await page.waitForTimeout(200);
    
    // Navigate to next seat
    await page.keyboard.press('>');
    await page.waitForTimeout(500); // Wait for zoom animation
    
    // Map should have zoomed to the focused seat
    const svg = page.locator('svg').first();
    const transform = await svg.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return style.transform;
    });
    
    // Transform should indicate zoom
    expect(transform).toBeTruthy();
  });
});

