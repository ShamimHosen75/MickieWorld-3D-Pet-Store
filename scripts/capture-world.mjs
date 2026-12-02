// Captures the immersive world at each chapter. Usage:
//   node scripts/capture-world.mjs <baseUrl> <outDir> [width] [height] [prefix]
// Used for visual comparison (docs/VISUAL_COMPARISON.md) and the Simpler View static renders.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const [base = 'http://127.0.0.1:5173', out = 'references/screenshots/mickieworld', w = '1280', h = '720', prefix = 'chapter'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForSelector('canvas', { timeout: 60000 });
await page.waitForFunction(() => !document.querySelector('[aria-label^="Loading MickieWorld"]'), null, { timeout: 90000 });
// CLEAN=1 hides the HTML overlays so only the canvas is captured (used for the Simpler View renders).
if (process.env.CLEAN) await page.addStyleTag({ content: 'body *{visibility:hidden!important} #world canvas{visibility:visible!important}' });
const stops = [0, 0.25, 0.5, 0.75, 1];
for (let i = 0; i < stops.length; i++) {
  await page.evaluate((at) => {
    const el = document.getElementById('world');
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + (el.offsetHeight - window.innerHeight) * at + (at === 1 ? -2 : 2));
  }, stops[i]);
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${out}/${prefix}-${i + 1}.png` });
  console.log('captured', i + 1);
}
if (errors.length) console.log('PAGE ERRORS:\n' + [...new Set(errors)].join('\n'));
await browser.close();
