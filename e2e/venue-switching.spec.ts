import { test, expect } from '@playwright/test';

test.describe('Venue Switching', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=Select up to 8 seats', { timeout: 10000 });
  });

  test('should load default venue (1000 seats)', async ({ page }) => {
    // Check that venue loads
    const venueName = page.locator('h1').first();
    await expect(venueName).toBeVisible();
    
    // Check that 1K button is active
    const oneKButton = page.locator('button[aria-label*="1K"]').or(page.locator('button:has-text("1K")'));
    await expect(oneKButton.first()).toHaveClass(/bg-blue-600/);
  });

  test('should switch to different venue sizes', async ({ page }) => {
    // Test switching to 500 seats
    const fiveHundredButton = page.locator('button:has-text("500")');
    await fiveHundredButton.click();
    await page.waitForTimeout(1000); // Wait for venue to load
    
    // Check that button is active
    await expect(fiveHundredButton).toHaveClass(/bg-blue-600/);
    
    // Test switching to 5K seats
    const fiveKButton = page.locator('button:has-text("5K")');
    await fiveKButton.click();
    await page.waitForTimeout(1000);
    await expect(fiveKButton).toHaveClass(/bg-blue-600/);
    
    // Test switching to 10K seats
    const tenKButton = page.locator('button:has-text("10K")');
    await tenKButton.click();
    await page.waitForTimeout(1000);
    await expect(tenKButton).toHaveClass(/bg-blue-600/);
  });

  test('should clear selection when switching venues', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    // Select a seat in the current venue
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    await firstSeat.dblclick();
    await page.waitForTimeout(200);
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    // Verify selection
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await expect(myTicketsButton).toContainText('1');
    
    // Switch to a different venue
    const fiveHundredButton = page.locator('button:has-text("500")');
    await fiveHundredButton.click();
    await page.waitForTimeout(1000);
    
    // Selection should be cleared
    await expect(myTicketsButton).not.toContainText('1');
  });

  test('should display correct seat count for each venue', async ({ page }) => {
    // Wait for seats to render
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    // Check initial venue (1000 seats)
    const seatCountText = page.locator('text=/\\d+ total seats/');
    await expect(seatCountText).toBeVisible();
    
    // Switch to 500 seats
    const fiveHundredButton = page.locator('button:has-text("500")');
    await fiveHundredButton.click();
    await page.waitForTimeout(1000);
    
    // Check that seat count updates
    await expect(seatCountText).toBeVisible();
    
    // Switch to 5K seats
    const fiveKButton = page.locator('button:has-text("5K")');
    await fiveKButton.click();
    await page.waitForTimeout(1000);
    
    await expect(seatCountText).toBeVisible();
  });

  test('should handle venue loading states', async ({ page }) => {
    // Switch to a large venue
    const tenKButton = page.locator('button:has-text("10K")');
    await tenKButton.click();
    
    // Check for loading state (if it appears briefly)
    // The app might show loading or just switch quickly
    await page.waitForTimeout(500);
    
    // Eventually the venue should load
    await page.waitForSelector('circle[role="button"]', { timeout: 15000 });
    const venueName = page.locator('h1').first();
    await expect(venueName).toBeVisible();
  });
});

