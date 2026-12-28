import { test, expect } from '@playwright/test';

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
