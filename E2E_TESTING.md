# End-to-End Testing Guide

This document provides comprehensive information about running and understanding the Playwright E2E tests for the booking application.

## Overview

The E2E test suite covers all major functionality of the seat booking application, including:
- Seat selection and deselection
- Venue switching
- Map interactions (zoom, pan, click)
- Find adjacent seats feature
- Selection summary and pricing
- Theme toggle and heat map
- Keyboard navigation
- Accessibility features

## Prerequisites

1. **Node.js** (v18 or higher recommended)
2. **npm** or **pnpm** package manager
3. **Playwright browsers** installed (will be installed automatically)

## Installation

If you haven't already installed the dependencies:

```bash
npm install
```

Playwright and its dependencies should already be installed. If you need to install Playwright browsers:

```bash
npx playwright install --with-deps chromium
```

## Running Tests

### Run All Tests

Run all E2E tests in headless mode (default):

```bash
npm run test:e2e
```

This command will:
1. Start the development server automatically
2. Run all tests in the `e2e/` directory
3. Generate test reports

### Run Tests with UI Mode

For a better debugging experience, run tests in UI mode:

```bash
npm run test:e2e:ui
```

This opens Playwright's interactive UI where you can:
- See all tests and their status
- Watch tests run in real-time
- Debug individual tests
- View test traces and screenshots

### Run Tests in Headed Mode

To see the browser while tests run:

```bash
npm run test:e2e:headed
```

### Debug Tests

To debug a specific test:

```bash
npm run test:e2e:debug
```

This opens Playwright Inspector where you can:
- Step through test execution
- Inspect page state
- Modify selectors and actions

### Run Specific Test Files

Run a specific test file:

```bash
npx playwright test e2e/seat-selection.spec.ts
```

Run tests matching a pattern:

```bash
npx playwright test seat-selection
```

### Run Tests in Specific Browser

By default, tests run in Chromium. To run in other browsers:

```bash
# Firefox
npx playwright test --project=firefox

# WebKit (Safari)
npx playwright test --project=webkit
```

Note: You may need to uncomment the browser projects in `playwright.config.ts` first.

## Test Structure

The test suite is organized into the following files:

### 1. `seat-selection.spec.ts`
Tests core seat selection functionality:
- Selecting available seats
- Maximum selection limit (8 seats)
- Deselecting seats
- Preventing selection of unavailable seats
- LocalStorage persistence

### 2. `venue-switching.spec.ts`
Tests venue loading and switching:
- Loading different venue sizes (500, 1K, 5K, 10K)
- Clearing selections when switching venues
- Displaying correct seat counts
- Handling loading states

### 3. `map-interactions.spec.ts`
Tests map interaction features:
- Mouse wheel zoom in/out
- Mouse drag panning
- Click to zoom
- Double-click zoom
- Seat tooltips
- Touch gestures

### 4. `find-adjacent.spec.ts`
Tests the find adjacent seats feature:
- Finding and selecting adjacent seats
- Respecting max selection limit
- Handling cases where no adjacent seats are found
- Input validation

### 5. `selection-summary.spec.ts`
Tests the selection summary popover:
- Displaying selected seats
- Calculating and showing subtotal
- Showing individual seat prices
- Clearing all selections
- Remaining seats count

### 6. `theme-and-heatmap.spec.ts`
Tests theme and heat map features:
- Toggling light/dark theme
- Enabling/disabling heat map
- Color changes with heat map
- Legend updates

### 7. `keyboard-navigation.spec.ts`
Tests keyboard accessibility:
- Arrow key navigation
- Enter/Space key selection
- ARIA labels
- Tabindex attributes
- Focus indicators

### 8. `accessibility.spec.ts`
Tests accessibility features:
- Semantic HTML structure
- ARIA roles and labels
- Focus indicators
- Keyboard-only navigation
- Text contrast

## Viewing Test Results

### HTML Report

After running tests, view the HTML report:

```bash
npm run test:e2e:report
```

This opens an interactive HTML report showing:
- Test results (passed/failed)
- Execution time
- Screenshots of failures
- Test traces
- Error messages

The report is also saved in `playwright-report/` directory.

### JSON Report

Test results are also saved as JSON in `test-results/results.json` for CI/CD integration.

## Test Configuration

The Playwright configuration is in `playwright.config.ts`. Key settings:

- **Base URL**: `http://localhost:5173` (Vite dev server)
- **Test Directory**: `./e2e`
- **Browsers**: Chromium (default)
- **Retries**: 2 retries on CI, 0 locally
- **Screenshots**: Taken on failure
- **Traces**: Collected on first retry

### Web Server

The config automatically starts the dev server before tests:

```typescript
webServer: {
  command: 'npm run dev',
  url: 'http://localhost:5173',
  reuseExistingServer: !process.env.CI,
}
```

This means you don't need to manually start the dev server - Playwright handles it.

## Debugging Failed Tests

### 1. Check Screenshots

Failed tests automatically capture screenshots. Find them in:
```
test-results/
```

### 2. View Traces

Traces are captured for failed tests. View them:

```bash
npx playwright show-trace test-results/path-to-trace.zip
```

### 3. Run in Debug Mode

Use debug mode to step through test execution:

```bash
npm run test:e2e:debug
```

### 4. Use UI Mode

UI mode provides the best debugging experience:

```bash
npm run test:e2e:ui
```

### 5. Add Console Logs

Add temporary logging in tests:

```typescript
console.log(await page.locator('selector').textContent());
```

### 6. Use Playwright Inspector

Pause test execution:

```typescript
await page.pause(); // Add this line in your test
```

## Common Issues and Solutions

### Tests Timeout

If tests timeout, increase the timeout in `playwright.config.ts`:

```typescript
use: {
  actionTimeout: 10000, // Increase timeout
}
```

Or for specific tests:

```typescript
test('my test', async ({ page }) => {
  test.setTimeout(60000); // 60 seconds
});
```

### Dev Server Not Starting

If the dev server fails to start:
1. Check if port 5173 is already in use
2. Verify `npm run dev` works manually
3. Check the `webServer.timeout` in config

### Flaky Tests

If tests are flaky (sometimes pass, sometimes fail):
1. Add explicit waits: `await page.waitForTimeout(500)`
2. Use `waitForSelector` instead of fixed timeouts
3. Check for race conditions
4. Increase retries in config

### Selectors Not Found

If selectors aren't found:
1. Use Playwright's codegen to find selectors:
   ```bash
   npx playwright codegen http://localhost:5173
   ```
2. Check if elements are in shadow DOM
3. Verify elements are visible (not hidden)
4. Wait for elements to appear

## Best Practices

1. **Use data-testid attributes** (if added to components) for more stable selectors
2. **Wait for elements** instead of using fixed timeouts
3. **Use page object models** for complex pages (optional)
4. **Keep tests independent** - each test should work in isolation
5. **Clean up state** - clear localStorage between tests if needed
6. **Use descriptive test names** - they serve as documentation

## CI/CD Integration

### GitHub Actions Example

```yaml
name: E2E Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## Test Coverage

The current test suite covers:

✅ Seat selection and deselection  
✅ Maximum selection limit enforcement  
✅ Venue switching  
✅ Map zoom and pan  
✅ Find adjacent seats  
✅ Selection summary and pricing  
✅ Theme toggle  
✅ Heat map toggle  
✅ Keyboard navigation  
✅ Accessibility features  
✅ LocalStorage persistence  

## Adding New Tests

To add new tests:

1. Create a new test file in `e2e/` directory
2. Follow the existing test structure
3. Use descriptive test names
4. Group related tests with `test.describe()`
5. Use `test.beforeEach()` for common setup

Example:

```typescript
import { test, expect } from '@playwright/test';

test.describe('New Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('selector');
  });

  test('should do something', async ({ page }) => {
    // Your test code
  });
});
```

## Resources

- [Playwright Documentation](https://playwright.dev/)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Playwright API Reference](https://playwright.dev/docs/api/class-playwright)

## Support

If you encounter issues:
1. Check the test output for error messages
2. Review the HTML report for detailed failure information
3. Check Playwright documentation
4. Review the test code and application code

