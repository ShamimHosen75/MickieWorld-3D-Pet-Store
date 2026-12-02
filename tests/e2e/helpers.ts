import type { Page } from '@playwright/test';

/** Start in Simpler View (no WebGL work) for fast commerce tests. */
export async function openSimple(page: Page) {
  await page.addInitScript(() => localStorage.setItem('mw:view-mode', JSON.stringify('simple')));
  await page.goto('/');
  await page.waitForFunction(() => !document.querySelector('[aria-label^="Loading MickieWorld"]'));
}

export async function waitForWorld(page: Page) {
  await page.goto('/');
  await page.waitForSelector('#world canvas', { timeout: 60_000 });
  await page.waitForFunction(() => !document.querySelector('[aria-label^="Loading MickieWorld"]'), null, { timeout: 90_000 });
}
