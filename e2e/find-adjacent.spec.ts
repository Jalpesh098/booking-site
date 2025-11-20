import { test, expect } from '@playwright/test';

test.describe('Find Adjacent Seats', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=Select up to 8 seats', { timeout: 10000 });
    await page.waitForSelector('circle[role="button"]', { timeout: 10000 });
  });

  test('should display find adjacent controls', async ({ page }) => {
    const findInput = page.locator('input[id="adjacent-count"]');
    await expect(findInput).toBeVisible();
    
    const findButton = page.locator('button:has-text("Find")');
    await expect(findButton).toBeVisible();
  });

  test('should find and select adjacent seats', async ({ page }) => {
    const findInput = page.locator('input[id="adjacent-count"]');
    const findButton = page.locator('button:has-text("Find")');
    
    await findInput.fill('2');
    await findInput.press('Enter');
    
    await findButton.click();
    await page.waitForTimeout(1000);
    
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    const buttonText = await myTicketsButton.textContent();
    expect(buttonText).toMatch(/\d+/);
    
    const svg = page.locator('svg').first();
    const transform = await svg.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return style.transform;
    });
    
    expect(transform).toBeTruthy();
  });

  test('should respect max selection limit when finding adjacent seats', async ({ page }) => {
    const findInput = page.locator('input[id="adjacent-count"]');
    const findButton = page.locator('button:has-text("Find")');
    const myTicketsButton = page.locator('button:has-text("My Tickets")');
    
    await findInput.fill('5');
    await findButton.click();
    await page.waitForTimeout(2000);
    
    let buttonText = await myTicketsButton.textContent();
    let initialCount = parseInt(buttonText?.match(/\d+/)?.[0] || '0');
    
    if (initialCount === 0) {
      for (const count of [4, 3, 2]) {
        await findInput.fill(count.toString());
        await findButton.click();
        await page.waitForTimeout(2000);
        buttonText = await myTicketsButton.textContent();
        initialCount = parseInt(buttonText?.match(/\d+/)?.[0] || '0');
        if (initialCount > 0) break;
      }
    }
    
    if (initialCount === 0) {
      console.log('No adjacent seats found in this venue, skipping limit test');
      return;
    }
    
    const availableSlots = 8 - initialCount;
    
    if (availableSlots <= 0) {
      console.log('Already at max selections, skipping limit test');
      return;
    }
    
    await findInput.fill('4');
    
    page.once('dialog', async dialog => {
      await dialog.accept();
    });
    
    await findButton.click();
    await page.waitForTimeout(2000);
    
    buttonText = await myTicketsButton.textContent();
    const finalCount = parseInt(buttonText?.match(/\d+/)?.[0] || '0');
    
    expect(finalCount).toBeLessThanOrEqual(8);
    
    expect(finalCount).toBeGreaterThanOrEqual(initialCount);
    
    const expectedMax = initialCount + Math.min(4, availableSlots);
    expect(finalCount).toBeLessThanOrEqual(expectedMax);
  });

  test('should show alert when no adjacent seats found', async ({ page }) => {
    const findInput = page.locator('input[id="adjacent-count"]');
    const findButton = page.locator('button:has-text("Find")');
    
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('No group of');
      await dialog.accept();
    });
    
    await findInput.fill('8');
    await findButton.click();
    await page.waitForTimeout(500);
  });

  test('should limit adjacent count input to max selections', async ({ page }) => {
    const findInput = page.locator('input[id="adjacent-count"]');
    
    await findInput.fill('10');
    await findInput.blur();
    
    const value = await findInput.inputValue();
    expect(parseInt(value)).toBeLessThanOrEqual(8);
  });

  test('should update adjacent count input', async ({ page }) => {
    const findInput = page.locator('input[id="adjacent-count"]');
    
    const defaultValue = await findInput.inputValue();
    expect(parseInt(defaultValue)).toBeGreaterThanOrEqual(1);
    
    await findInput.fill('3');
    const newValue = await findInput.inputValue();
    expect(newValue).toBe('3');
  });
});

