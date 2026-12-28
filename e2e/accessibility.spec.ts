import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

const pages = [
  { path: './', ready: 'Shop at Home' },
  { path: './products', ready: 'My List' },
  { path: './discounts', ready: 'My Discounts' },
];

for (const { path, ready } of pages) {
  test(`${ready} has no critical accessibility problems`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: ready })).toBeVisible();

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    const critical = violations.filter((v) => v.impact === 'critical');
    expect(critical.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
}

test('the keyboard can reach the page', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Shop at Home' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toBeVisible();
});
