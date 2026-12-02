import { expect, test } from '@playwright/test';
import { waitForWorld } from './helpers';

test('homepage loads the immersive world with the arrival chapter', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await waitForWorld(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A little world of');
  await expect(page.locator('#world canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: /Chapter 1: The Arrival/ })).toHaveAttribute('aria-current', 'step');
  expect(errors).toEqual([]);
});

test('chapter navigation moves through all five chapters and back', async ({ page }) => {
  // Software WebGL (SwiftShader) in CI renders the full world at ~1–2 fps, so each click is slow.
  test.setTimeout(240_000);
  await waitForWorld(page);
  for (const [i, name] of ['The Companions', 'The Collection', 'Our Philosophy', 'Their World'].entries()) {
    await page.getByRole('button', { name: new RegExp(`Chapter ${i + 2}: ${name}`) }).click();
    await expect(page.getByRole('button', { name: new RegExp(`Chapter ${i + 2}`) })).toHaveAttribute('aria-current', 'step', { timeout: 20_000 });
  }
  await page.getByRole('button', { name: /Chapter 1: The Arrival/ }).click();
  await expect(page.getByRole('button', { name: /Chapter 1/ })).toHaveAttribute('aria-current', 'step', { timeout: 20_000 });
});

test('simpler view toggle switches to the static experience and persists', async ({ page }) => {
  await waitForWorld(page);
  await page.getByRole('switch', { name: 'Simpler view' }).first().click();
  await expect(page.locator('#world canvas')).toHaveCount(0);
  await expect(page.getByRole('img', { name: /The Arrival/ })).toBeVisible();
  await page.reload();
  await expect(page.locator('#world canvas')).toHaveCount(0);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('defaults to Simpler View', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('switch', { name: 'Simpler view' }).first()).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('#world canvas')).toHaveCount(0);
  });
});
