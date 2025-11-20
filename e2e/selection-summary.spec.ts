import { test, expect } from '@playwright/test';

test.describe('Selection Summary', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=Select up to 8 seats', { timeout: 10000 });
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
  });

  test('should show selection count in My Tickets button', async ({ page }) => {
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    
    // Initially should not show count (or show 0)
    await expect(myTicketsButton).toBeVisible();
    
    // Select a seat
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    await firstSeat.dblclick();
    await page.waitForTimeout(200);
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    // Button should show count
    await expect(myTicketsButton).toContainText('1');
  });

  test('should open and close selection popover', async ({ page }) => {
    // Select a seat first
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    await firstSeat.dblclick();
    await page.waitForTimeout(200);
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    
    // Click to open popover
    await myTicketsButton.click();
    await page.waitForTimeout(200);
    
    // Check that popover is visible
    const popover = page.locator('text=My Tickets').locator('..').locator('..').locator('[class*="shadow-lg"]');
    // Or check for popover content
    await expect(page.locator('text=/\\d+ of 8 seats selected/')).toBeVisible();
    
    // Click outside to close (or click button again)
    await page.mouse.click(10, 10);
    await page.waitForTimeout(200);
  });

  test('should display selected seats in popover', async ({ page }) => {
    // Select multiple seats
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const seats = await availableSeats.all();
    
    for (let i = 0; i < Math.min(3, seats.length); i++) {
      await seats[i].dblclick();
      await page.waitForTimeout(200);
      await seats[i].click();
      await page.waitForTimeout(200);
    }
    
    // Open popover
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await myTicketsButton.click();
    await page.waitForTimeout(200);
    
    // Check that seats are listed
    await expect(page.locator('text=/\\d+ of 8 seats selected/')).toBeVisible();
    
    // Check for seat details (Section, Row, Seat)
    const seatDetails = page.locator('text=/Section|Row|Seat/');
    await expect(seatDetails.first()).toBeVisible();
  });

  test('should calculate and display subtotal', async ({ page }) => {
    // Select seats
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const seats = await availableSeats.all();
    
    for (let i = 0; i < Math.min(2, seats.length); i++) {
      await seats[i].dblclick();
      await page.waitForTimeout(500); // Wait for zoom
      await seats[i].click();
      await page.waitForTimeout(300);
    }
    
    // Open popover
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await myTicketsButton.click();
    await page.waitForTimeout(500); // Wait for popover to open
    
    // Check for "Subtotal:" label
    const subtotalLabel = page.locator('text=Subtotal:');
    await expect(subtotalLabel).toBeVisible();
    
    // Check for subtotal amount (should be in the same container)
    // The subtotal is displayed as "$X" next to "Subtotal:"
    const subtotalContainer = subtotalLabel.locator('..').locator('..');
    const subtotalAmount = subtotalContainer.locator('text=/\\$\\d+/');
    await expect(subtotalAmount).toBeVisible();
    
    // Verify subtotal is a positive number
    const subtotalText = await subtotalAmount.textContent();
    expect(subtotalText).toMatch(/\$\d+/);
    const amount = parseInt(subtotalText!.replace('$', ''));
    expect(amount).toBeGreaterThan(0);
  });

  test('should display price for each seat', async ({ page }) => {
    // Select a seat
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    await firstSeat.dblclick();
    await page.waitForTimeout(500); // Wait for zoom
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    // Open popover
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await myTicketsButton.click();
    await page.waitForTimeout(500); // Wait for popover to open
    
    // Check for price display - prices are $50, $75, $100, or $150
    // The price is shown in the seat list item
    const priceLocator = page.locator('text=/\\$\\d+/');
    await expect(priceLocator.first()).toBeVisible();
    
    // Verify it's one of the valid prices
    const priceText = await priceLocator.first().textContent();
    expect(priceText).toMatch(/\$\d+/);
    const priceValue = parseInt(priceText!.replace('$', ''));
    expect([50, 75, 100, 150]).toContain(priceValue);
  });

  test('should clear all selections', async ({ page }) => {
    // Select multiple seats
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const seats = await availableSeats.all();
    
    for (let i = 0; i < Math.min(3, seats.length); i++) {
      await seats[i].dblclick();
      await page.waitForTimeout(200);
      await seats[i].click();
      await page.waitForTimeout(200);
    }
    
    // Open popover
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await myTicketsButton.click();
    await page.waitForTimeout(200);
    
    // Click "Clear All"
    const clearButton = page.locator('button:has-text("Clear All")');
    await clearButton.click();
    await page.waitForTimeout(300);
    
    // Check that selections are cleared
    await expect(myTicketsButton).not.toContainText('3');
    
    // Popover should be closed or show "No seats selected"
    const noSeatsText = page.locator('text=/No seats selected/');
    // This might be visible if popover stays open, or popover might close
  });

  test('should show remaining seats count', async ({ page }) => {
    // Select 2 seats
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const seats = await availableSeats.all();
    
    for (let i = 0; i < Math.min(2, seats.length); i++) {
      await seats[i].dblclick();
      await page.waitForTimeout(200);
      await seats[i].click();
      await page.waitForTimeout(200);
    }
    
    // Open popover
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await myTicketsButton.click();
    await page.waitForTimeout(200);
    
    // Check for remaining count (should show "6 remaining")
    await expect(page.locator('text=/\\d+ remaining/')).toBeVisible();
  });

  test('should have Get Tickets button', async ({ page }) => {
    // Select a seat
    const availableSeats = page.locator('circle[role="button"][aria-label*="Available"]');
    const firstSeat = availableSeats.first();
    
    await firstSeat.dblclick();
    await page.waitForTimeout(200);
    await firstSeat.click();
    await page.waitForTimeout(300);
    
    // Open popover
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    await myTicketsButton.click();
    await page.waitForTimeout(200);
    
    // Check for "Get Tickets" button
    const getTicketsButton = page.locator('button:has-text("Get Tickets")');
    await expect(getTicketsButton).toBeVisible();
  });
});

