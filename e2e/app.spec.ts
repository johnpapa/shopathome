import { test, expect, type Page } from '@playwright/test';

// The same tests run against all four apps. They check what is on the page and
// not only the address, because an app can build and route but render nothing.

const card = (page: Page, name: string) =>
  page.locator('.card').filter({ has: page.getByText(name, { exact: true }) });

const uniqueName = (label: string) =>
  `${label} ${test.info().project.name} ${Date.now()}`;

async function addProduct(page: Page, name: string) {
  await page.getByRole('button', { name: 'add' }).click();
  await page.locator('input[name="name"]').fill(name);
  await page.locator('input[name="description"]').fill('Bag of 12');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(card(page, name)).toBeVisible();
}

test('home page shows its content', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle(/.+/);
  await expect(page.getByRole('heading', { name: 'Shop at Home' })).toBeVisible();
});

test('menu opens My List and My Discounts', async ({ page }) => {
  await page.goto('./');
  const menu = page.locator('nav.menu');

  await menu.getByRole('link', { name: 'My List' }).click();
  await expect(page).toHaveURL(/products/);
  await expect(page.getByRole('heading', { name: 'My List' })).toBeVisible();
  await expect(page.locator('.card').first()).toBeVisible();

  await menu.getByRole('link', { name: 'My Discounts' }).click();
  await expect(page).toHaveURL(/discounts/);
  await expect(page.getByRole('heading', { name: 'My Discounts' })).toBeVisible();
  await expect(page.getByText('contoso30')).toBeVisible();
});

test('pages open from their own address', async ({ page }) => {
  await page.goto('./products');
  await expect(page.locator('.card').first()).toBeVisible();
  await page.goto('./discounts');
  await expect(page.getByText('contoso30')).toBeVisible();
});

test('unknown address shows the not found page', async ({ page }) => {
  await page.goto('./nope');
  await expect(page.getByText("These aren't the bits you're looking for")).toBeVisible();
});

test('can add, edit and delete an item', async ({ page }) => {
  const name = uniqueName('Kiwis');
  const newName = uniqueName('Limes');
  await page.goto('./products');
  await addProduct(page, name);

  await card(page, name).getByRole('button', { name: 'Edit' }).click();
  await page.locator('input[name="name"]').fill(newName);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(card(page, newName)).toBeVisible();
  await expect(card(page, name)).toHaveCount(0);

  await card(page, newName).getByRole('button', { name: 'Delete' }).click();
  // Some apps remove the card before the API answers, so wait for the delete to
  // finish. The Pages demo has no network call to wait for: it saves in the tab.
  const inBrowser = page.url().includes('/shopathome/');
  const deleted = inBrowser
    ? undefined
    : page.waitForResponse((r) => r.request().method() === 'DELETE');
  await page.getByRole('button', { name: 'Yes' }).click();
  if (deleted) {
    expect((await deleted).ok()).toBe(true);
  } else {
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('shopathome:products')))
      .not.toContain(newName);
  }
  await expect(card(page, newName)).toHaveCount(0);

  // The API has the change too, not only the page.
  await page.reload();
  await expect(page.locator('.card').first()).toBeVisible();
  await expect(card(page, newName)).toHaveCount(0);
});

test('canceling keeps the list as it was', async ({ page }) => {
  const name = uniqueName('Pears');
  await page.goto('./products');
  await addProduct(page, name);

  await card(page, name).getByRole('button', { name: 'Edit' }).click();
  await page.locator('input[name="name"]').fill('Changed');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(card(page, name)).toBeVisible();

  await card(page, name).getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'No', exact: true }).click();
  await expect(card(page, name)).toBeVisible();
});
