import { test, expect } from '@playwright/test';

test.describe('Seat Selection', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=Select up to 8 seats', { timeout: 10000 });
  });

  test('should display venue information', async ({ page }) => {
    await page.waitForSelector('h1', { timeout: 10000 });
    
    const venueName = page.locator('h1').first();
    await expect(venueName).toBeVisible();
    
    const venueText = await venueName.textContent();
    expect(venueText).toBeTruthy();
    expect(venueText!.length).toBeGreaterThan(0);
    
    const limitText = page.locator('text=/Select up to \\d+ seats/');
    await expect(limitText).toBeVisible();
  });

  test('should allow selecting available seats', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    await firstSeat.dblclick();
    await page.waitForTimeout(500);
    
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    await expect(firstSeat).toHaveAttribute('aria-pressed', 'true');
    
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await expect(myTicketsButton).toContainText('1');
  });

  test('should prevent selecting more than 8 seats', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const seats = await availableSeats.all();
    
    for (let i = 0; i < Math.min(8, seats.length); i++) {
      const seat = seats[i];
      await seat.dblclick();
      await page.waitForTimeout(200);
      await seat.click();
      await page.waitForTimeout(200);
    }
    
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await expect(myTicketsButton).toContainText('8');
    
    if (seats.length > 8) {
      const ninthSeat = seats[8];
      await ninthSeat.dblclick();
      await page.waitForTimeout(200);
      await ninthSeat.click();
      await page.waitForTimeout(200);
      
      await expect(myTicketsButton).toContainText('8');
    }
  });

  test('should allow deselecting seats', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    
    await firstSeat.dblclick();
    await page.waitForTimeout(500);
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    await expect(firstSeat).toHaveAttribute('aria-pressed', 'true');
    
    const buttonTextBefore = await myTicketsButton.textContent();
    expect(buttonTextBefore).toContain('1');
    
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    await expect(firstSeat).toHaveAttribute('aria-pressed', 'false');
    
    const buttonTextAfter = await myTicketsButton.textContent();
    const badge = myTicketsButton.locator('span').filter({ hasText: /^\d+$/ });
    await expect(badge).toHaveCount(0);
  });

  test('should prevent selecting unavailable seats', async ({ page }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    const soldSeats = page.locator('circle[role="button"][aria-label*="Sold"]');
    const reservedSeats = page.locator('circle[role="button"][aria-label*="Reserved"]');
    
    const soldCount = await soldSeats.count();
    const reservedCount = await reservedSeats.count();
    
    if (soldCount > 0) {
      const soldSeat = soldSeats.first();
      await soldSeat.dblclick();
      await page.waitForTimeout(200);
      await soldSeat.click();
      await page.waitForTimeout(300);
      
      await expect(soldSeat).toHaveAttribute('tabindex', '-1');
    }
    
    if (reservedCount > 0) {
      const reservedSeat = reservedSeats.first();
      await reservedSeat.dblclick();
      await page.waitForTimeout(200);
      await reservedSeat.click();
      await page.waitForTimeout(300);
      
      await expect(reservedSeat).toHaveAttribute('tabindex', '-1');
    }
  });

  test('should persist seat selection in localStorage', async ({ page, context }) => {
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    await firstSeat.dblclick();
    await page.waitForTimeout(200);
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    const ariaLabel = await firstSeat.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    
    const localStorage = await page.evaluate(() => {
      return localStorage.getItem('seat-selection');
    });
    
    expect(localStorage).toBeTruthy();
    const selection = JSON.parse(localStorage!);
    expect(Array.isArray(selection)).toBe(true);
    expect(selection.length).toBeGreaterThan(0);
    
    await page.reload();
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
    
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await expect(myTicketsButton).toContainText('1');
  });
});

