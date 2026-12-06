#!/usr/bin/env node
/**
 * Builds the site's photos from the owner-supplied pictures in references/photos, as listed in
 * scripts/photos.manifest.json. Each cut-out photo is centred on a soft backdrop at the slot's size and
 * written as webp.
 *
 *   node scripts/build-photos.mjs            # every slot
 *   node scripts/build-photos.mjs dog-collar  # only slots whose output path contains the text
 */
import { readFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';

const manifest = JSON.parse(await readFile(new URL('./photos.manifest.json', import.meta.url), 'utf8'));
const filter = process.argv[2];

for (const slot of manifest.slots) {
  if (filter && !slot.out.includes(filter)) continue;
  const [w, h] = slot.size;
  const inner = await sharp(slot.photo).resize(Math.round(w * 0.86), Math.round(h * 0.9), { fit: 'inside' }).toBuffer();
  await mkdir(dirname(slot.out), { recursive: true });
  const info = await sharp({ create: { width: w, height: h, channels: 3, background: slot.background ?? manifest.background } })
    .composite([{ input: inner, gravity: 'south' }])
    .webp({ quality: w > 800 ? 74 : 78, effort: 6 })
    .toFile(slot.out);
  console.log(`✓ ${slot.out} ← ${slot.photo} (${(info.size / 1024).toFixed(1)} KB)`);
}
