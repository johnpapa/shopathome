import { test, expect } from '@playwright/test';

test.use({ colorScheme: 'dark' });

// The apps only have light colors, so Bulma must not switch to its dark ones.
test('stays light when the computer is in dark mode', async ({ page }) => {
  await page.goto('./products');
  await expect(page.locator('.card').first()).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('.card').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});
