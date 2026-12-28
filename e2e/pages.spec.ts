import { test, expect, type Page } from '@playwright/test';
import { findOverflow } from './overflow';

// Only for the GitHub Pages build: addresses, reloads and the switch bar.

const app = () => test.info().project.name;
const title = () => app()[0].toUpperCase() + app().slice(1);

test('start page opens this app', async ({ page }) => {
  await page.goto('/shopathome/');
  await page.getByRole('link', { name: title() }).click();
  await expect(page).toHaveURL(new RegExp(`/shopathome/${app()}/`));
  await expect(page.getByRole('heading', { name: 'Shop at Home' })).toBeVisible();
});

test('home page buttons stay inside the app', async ({ page }) => {
  await page.goto('./home');
  await page.locator('.button-group').getByText('My List').click();
  await expect(page).toHaveURL(new RegExp(`/shopathome/${app()}/products$`));
  await expect(page.locator('.card').first()).toBeVisible();
});

test('main pages answer 200 and survive a reload', async ({ page }) => {
  for (const [path, text] of [
    ['products', 'My List'],
    ['discounts', 'My Discounts'],
  ]) {
    const response = await page.goto(`./${path}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: text })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: text })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/shopathome/${app()}/${path}$`));
  }
});

test('an address with no file still opens in the app', async ({ page }) => {
  await page.goto('./no/such/page?a=1');
  await expect(page.getByText("These aren't the bits you're looking for")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/shopathome/${app()}/no/such/page`));
});

test('the bar opens the same page and list in another app', async ({ page }) => {
  await page.goto('./products');
  await page.getByRole('button', { name: 'add' }).click();
  await page.locator('input[name="name"]').fill('Mangoes');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Mangoes', { exact: true })).toBeVisible();

  const other = app() === 'vue' ? 'React' : 'Vue';
  await page.locator('.demo-bar').getByRole('link', { name: other }).click();
  await expect(page).toHaveURL(new RegExp(`/${other.toLowerCase()}/products$`));
  await expect(page.getByText('Mangoes', { exact: true })).toBeVisible();
});

test('damaged saved data falls back to the sample list', async ({ page }) => {
  await page.goto('./home');
  await page.evaluate(() => sessionStorage.setItem('shopathome:products', '{oops'));
  await page.goto('./products');
  await expect(page.getByText('Strawberries', { exact: true })).toBeVisible();
});

test.describe('all four together', () => {
  const names = ['Angular', 'React', 'Svelte', 'Vue'];
  const frame = (page: Page, name: string) => page.frameLocator(`iframe[title="${name} app"]`);
  const item = (page: Page, name: string, text: string) =>
    frame(page, name).locator('.card').getByText(text, { exact: true });
  const others = () => names.filter((name) => name !== title());

  test.beforeEach(async ({ page }) => {
    await page.goto('/shopathome/');
    await page.getByRole('link', { name: 'See all four together' }).click();
    for (const name of names) await expect(item(page, name, 'Apples')).toBeVisible();
  });

  test('a change here shows in the other three', async ({ page }) => {
    const here = frame(page, title());
    await here.getByRole('button', { name: 'add' }).click();
    await here.locator('input[name="name"]').fill('Mangoes');
    await here.getByRole('button', { name: 'Save' }).click();
    for (const name of names) await expect(item(page, name, 'Mangoes')).toBeVisible();

    const card = here.locator('.card', { hasText: 'Apples' });
    await card.locator('.delete-item').click();
    await here.locator('.modal-yes').click();
    for (const name of names) await expect(item(page, name, 'Apples')).toHaveCount(0);
  });

  test('a change elsewhere waits for an open form', async ({ page }) => {
    const here = frame(page, title());
    await here.locator('.card', { hasText: 'Sliced bread' }).locator('.edit-item').click();
    await here.locator('input[name="name"]').fill('Half typed');

    const other = frame(page, others()[0]);
    await other.locator('.card', { hasText: 'Apples' }).locator('.delete-item').click();
    await other.locator('.modal-yes').click();
    await expect(item(page, others()[1], 'Apples')).toHaveCount(0);
    await page.waitForTimeout(700);
    await expect(here.locator('input[name="name"]')).toHaveValue('Half typed');

    await here.getByRole('button', { name: 'Cancel' }).click();
    await expect(item(page, title(), 'Apples')).toHaveCount(0);
    await expect(item(page, title(), 'Strawberries')).toBeVisible();
  });

  test('a change elsewhere waits for an open delete question', async ({ page }) => {
    const here = frame(page, title());
    await here.locator('.card', { hasText: 'Sliced bread' }).locator('.delete-item').click();

    const other = frame(page, others()[0]);
    await other.locator('.card', { hasText: 'Apples' }).locator('.delete-item').click();
    await other.locator('.modal-yes').click();
    await expect(item(page, others()[1], 'Apples')).toHaveCount(0);
    await page.waitForTimeout(700);
    await here.locator('.modal-yes').click();
    for (const name of names) {
      await expect(item(page, name, 'Sliced bread')).toHaveCount(0);
      await expect(item(page, name, 'Apples')).toHaveCount(0);
      await expect(item(page, name, 'Strawberries')).toBeVisible();
    }
  });

  test('saving an item that was deleted elsewhere keeps the rest', async ({ page }) => {
    const here = frame(page, title());
    await here.locator('.card', { hasText: 'Strawberries' }).locator('.edit-item').click();
    await here.locator('input[name="name"]').fill('Blueberries');

    const other = frame(page, others()[0]);
    await other.locator('.card', { hasText: 'Strawberries' }).locator('.delete-item').click();
    await other.locator('.modal-yes').click();
    await expect(item(page, others()[1], 'Strawberries')).toHaveCount(0);
    await here.getByRole('button', { name: 'Save' }).click();
    for (const name of names) {
      await expect(item(page, name, 'Blueberries')).toBeVisible();
      await expect(item(page, name, 'Apples')).toBeVisible();
      await expect(item(page, name, 'Sliced bread')).toBeVisible();
    }
  });

  test('Back leaves the page after changes from another app', async ({ page }) => {
    const before = await page.evaluate(() => history.length);
    const other = frame(page, others()[0]);
    await other.locator('.card', { hasText: 'Apples' }).locator('.delete-item').click();
    await other.locator('.modal-yes').click();
    await expect(item(page, title(), 'Apples')).toHaveCount(0);
    // React adds a step for its own delete. The other apps must not add any.
    expect(await page.evaluate(() => history.length)).toBeLessThanOrEqual(before + 1);
  });

  test('each app moves on its own and opens alone', async ({ page }) => {
    const here = frame(page, title());
    await here.getByRole('link', { name: 'My Discounts' }).first().click();
    await expect(here.getByRole('heading', { name: 'My Discounts' })).toBeVisible();
    await expect(frame(page, others()[0]).getByRole('heading', { name: 'My List' })).toBeVisible();
    await expect(here.locator('.demo-bar')).toHaveCount(0);

    await page.getByRole('link', { name: `Open ${title()} alone` }).click();
    await expect(page).toHaveURL(new RegExp(`/shopathome/${app()}/products$`));
    await page.getByRole('link', { name: 'All four together' }).click();
    await expect(page).toHaveURL(/\/shopathome\/all\/$/);
  });

  for (const [width, height] of [[1024, 768], [1504, 778], [1920, 1080]]) {
    test(`every page fits its frame at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const here = frame(page, title());
      const body = here.locator('body');
      const menu = (name: string) => here.locator('.menu').getByText(name).click();
      expect(await findOverflow(body)).toEqual([]);

      await menu('Home');
      await expect(here.getByRole('heading', { name: 'Shop at Home' })).toBeVisible();
      expect(await findOverflow(body)).toEqual([]);

      await menu('My Discounts');
      await expect(here.getByText('Northwind-Mart')).toBeVisible();
      expect(await findOverflow(body)).toEqual([]);

      await menu('My List');
      await here.locator('.edit-item').first().click();
      await expect(here.getByRole('button', { name: 'Save' })).toBeInViewport({ ratio: 0.99 });
      expect(await findOverflow(body)).toEqual([]);

      await here.getByRole('button', { name: 'Cancel' }).click();
      await here.locator('.delete-item').first().click();
      await expect(here.locator('.modal-yes')).toBeInViewport({ ratio: 0.99 });
      expect(await findOverflow(body)).toEqual([]);
    });
  }
});

test('start page fits a phone, and the picture loads', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/shopathome/');
  expect(await findOverflow(page.locator('body'))).toEqual([]);
  const widths = await page.locator('img').evaluateAll((images) =>
    images.map((image) => (image as HTMLImageElement).naturalWidth),
  );
  expect(widths.every((width) => width > 0)).toBe(true);
});
