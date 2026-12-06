import { expect, test } from '@playwright/test';
import { openSimple } from './helpers';

test('filter, search and sort the collection', async ({ page }) => {
  await openSimple(page);
  const grid = page.locator('#collection-grid');
  await grid.scrollIntoViewIfNeeded();
  const count = grid.getByTestId('result-count');
  await expect(count).toContainText('33');
  await grid.getByRole('group', { name: 'Filter by pet' }).getByRole('button', { name: 'Birds' }).click();
  await expect(count).toContainText('5');
  await grid.getByTestId('collection-search').fill('seed');
  await expect(count).toContainText('3');
  await grid.getByRole('button', { name: 'Clear all filters' }).first().click();
  await expect(count).toContainText('33');
  await grid.getByTestId('collection-search').fill('qqqzzz');
  await expect(grid.getByText('Nothing here yet.')).toBeVisible();
});

test('product detail: variant changes price, add to cart, cart persists', async ({ page }) => {
  await openSimple(page);
  await page.locator('#collection-grid').scrollIntoViewIfNeeded();
  await page.locator('#collection-grid').getByRole('button', { name: 'View details for Premium Adult Cat Food — Chicken & Fish' }).first().click();
  const modal = page.getByTestId('product-modal');
  await modal.getByRole('radio', { name: /3kg/ }).click();
  await expect(modal.getByTestId('modal-unit-price')).toHaveText('৳1,850');
  await modal.getByRole('button', { name: /Increase quantity/ }).click();
  await expect(modal.getByTestId('modal-total')).toHaveText('৳3,700');
  await modal.getByTestId('modal-add').click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');
  await page.reload();
  await expect(page.getByTestId('cart-count')).toHaveText('2');
  await page.getByTestId('cart-button').click();
  await expect(page.getByTestId('cart-subtotal')).toHaveText('৳3,700');
  await page.getByRole('button', { name: /Remove Premium Adult Cat Food/ }).click();
  await expect(page.getByText('Your bag is empty.')).toBeVisible();
});

test('3D product viewer opens for supported products', async ({ page }) => {
  await openSimple(page);
  await page.locator('#collection-grid').scrollIntoViewIfNeeded();
  await page.locator('#collection-grid').getByRole('button', { name: 'View details for Pet Grooming Shampoo' }).click();
  await page.getByTestId('view-3d').click();
  await expect(page.getByRole('group', { name: /Interactive 3D view of Pet Grooming Shampoo/ }).locator('canvas')).toBeVisible({ timeout: 30_000 });
});

test('wishlist saves products', async ({ page }) => {
  await openSimple(page);
  await page.locator('#collection-grid').scrollIntoViewIfNeeded();
  await page.locator('#collection-grid').getByRole('button', { name: 'Save Kitten Dry Food to wishlist' }).click();
  await page.getByRole('button', { name: /Wishlist, 1 saved/ }).click();
  await expect(page.getByRole('dialog', { name: /Saved for later \(1\)/ })).toBeVisible();
});

test('essentials builder adds a care box to the cart', async ({ page }) => {
  await openSimple(page);
  await page.locator('#builder').scrollIntoViewIfNeeded();
  await page.getByTestId('builder-food').selectOption('cat-kitten-dry');
  await page.getByTestId('builder-bowl').selectOption('cat-ceramic-bowl');
  await expect(page.getByTestId('bundle-total')).toHaveText('৳870');
  await page.getByTestId('bundle-add').click();
  await expect(page.getByTestId('cart-lines').locator('li')).toHaveCount(2);
  await expect(page.getByText('Cat care box').first()).toBeVisible();
});

test('COD checkout validates and prepares the WhatsApp message', async ({ page }) => {
  await openSimple(page);
  await page.locator('#collection-grid').scrollIntoViewIfNeeded();
  await page.locator('#collection-grid').getByRole('button', { name: /Add Rope Chew Toy/ }).click();
  await page.getByTestId('cart-button').click();
  await page.getByTestId('cart-checkout').click();
  const checkout = page.getByTestId('checkout');
  await checkout.getByTestId('prepare-order').click();
  await expect(checkout.getByText('Please enter your full name')).toBeVisible();
  await checkout.getByLabel('Full name').fill('Rahim Uddin');
  await checkout.getByLabel('Phone number').fill('0171234567');
  await checkout.getByLabel('District / city').fill('Dhaka');
  await checkout.getByLabel('Delivery area').fill('Dhanmondi');
  await checkout.getByLabel('Delivery zone').selectOption('dhaka-inside');
  await checkout.getByLabel('Full delivery address').fill('House 12, Road 5, near the park');
  await checkout.getByTestId('prepare-order').click();
  await expect(checkout.getByText(/valid Bangladeshi mobile/)).toBeVisible();
  await checkout.getByLabel('Phone number').fill('01712345678');
  await expect(checkout.getByTestId('checkout-total')).toHaveText('৳340');
  await checkout.getByTestId('prepare-order').click();
  await expect(checkout.getByTestId('order-ready')).toContainText('Your order details are ready.');
  const msg = checkout.getByTestId('order-message');
  await expect(msg).toContainText('Name: Rahim Uddin');
  await expect(msg).toContainText('Estimated Total: ৳340 BDT');
  const href = await checkout.getByTestId('open-whatsapp').getAttribute('href');
  expect(href).toMatch(/^https:\/\/wa\.me\/(\d+)?\?text=Hello%20MickieWorld!/);
  // customer details are not persisted
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  expect(stored).not.toContain('Rahim');
});

test('home shows 12 products and "See all" opens the full shop page', async ({ page }) => {
  await openSimple(page);
  const grid = page.locator('#collection-grid');
  await grid.scrollIntoViewIfNeeded();
  await expect(grid.getByTestId('product-card')).toHaveCount(12);
  await expect(grid.getByTestId('result-count')).toContainText('Showing 12 of 33');
  await grid.getByTestId('see-all-products').click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('#collection-grid').getByTestId('product-card')).toHaveCount(33);
  await expect(page.getByTestId('see-all-products')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('#collection-grid').getByTestId('product-card')).toHaveCount(12);
});

test('shop page loads directly and keeps the pet filter from the home page', async ({ page }) => {
  await openSimple(page);
  const grid = page.locator('#collection-grid');
  await grid.scrollIntoViewIfNeeded();
  await grid.getByRole('group', { name: 'Filter by pet' }).getByRole('button', { name: 'Cats' }).click();
  await grid.getByTestId('see-all-products').click();
  await expect(page).toHaveURL(/\/shop\?pet=cats$/);
  await page.reload();
  await expect(page.locator('#collection-grid').getByTestId('result-count')).toContainText('14');
  await expect(page.locator('#collection-grid').getByTestId('product-card')).toHaveCount(14);
});
