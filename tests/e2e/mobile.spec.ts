import { expect, test } from '@playwright/test';
import { openSimple } from './helpers';

test('mobile menu navigates to the shop', async ({ page }) => {
  await openSimple(page);
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Shop' }).click();
  await expect(page.locator('#shop')).toBeInViewport({ timeout: 10_000 });
});

test('mobile cart sheet and no horizontal overflow', async ({ page }) => {
  await openSimple(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.locator('#collection-grid').scrollIntoViewIfNeeded();
  await page.locator('#collection-grid').getByRole('button', { name: /Add Kitten Dry Food/ }).click();
  await page.getByTestId('cart-button').click();
  await expect(page.getByRole('dialog', { name: /Your bag/ })).toBeVisible();
  await expect(page.getByTestId('cart-checkout')).toBeVisible();
});

test('mobile immersive hero renders the cat world', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('#world canvas', { timeout: 60_000 });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
