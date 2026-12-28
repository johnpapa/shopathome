import { test, expect } from '@playwright/test';
import { findOverflow } from './overflow';

test.use({ viewport: { width: 393, height: 727 }, isMobile: true, hasTouch: true });

const pages = [
  { path: './', heading: 'Shop at Home' },
  { path: './products', heading: 'My List' },
  { path: './discounts', heading: 'My Discounts' },
];

for (const { path, heading } of pages) {
  test(`${heading} fits a phone screen`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    if (path !== './') await expect(page.locator('.card').first()).toBeVisible();
    expect(await findOverflow(page.locator('body'))).toEqual([]);
  });
}
