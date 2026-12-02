// Renders listing images from the real procedural 3D models via /?thumb=… and writes WebP files.
// Usage: node scripts/render-thumbnails.mjs <baseUrl> [onlyId]
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdirSync, readFileSync } from 'node:fs';

const [base = 'http://127.0.0.1:5173', only] = process.argv.slice(2);
const src = readFileSync('src/data/products.ts', 'utf8');
const productIds = [...src.matchAll(/^\s{4}id: '([a-z0-9-]+)',$/gm)].map((m) => m[1]);
const animals = ['cat', 'dog', 'bird', 'rabbit', 'fish'];
const animalFile = { cat: 'cats', dog: 'dogs', bird: 'birds', rabbit: 'rabbits', fish: 'fish' };
mkdirSync('public/images/products', { recursive: true });
mkdirSync('public/images/animals', { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 1 });
const jobs = [
  ...productIds.map((id) => ({ spec: `product:${id}`, out: `public/images/products/${id}.webp` })),
  ...animals.map((a) => ({ spec: `animal:${a}`, out: `public/images/animals/${animalFile[a]}.webp` })),
].filter((j) => !only || j.spec.endsWith(only));
for (const job of jobs) {
  await page.goto(`${base}/?thumb=${job.spec}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('body[data-ready="1"]', { timeout: 60000 });
  await page.waitForTimeout(400);
  const png = await page.screenshot({ omitBackground: true });
  await sharp(png).trim({ threshold: 1 }).resize(560, 560, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).extend({ top: 20, bottom: 20, left: 20, right: 20, background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 86 }).toFile(job.out);
  console.log('rendered', job.out);
}
await browser.close();
