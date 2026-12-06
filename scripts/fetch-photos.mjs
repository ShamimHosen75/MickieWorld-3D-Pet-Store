#!/usr/bin/env node
/**
 * Downloads the real photographs listed in scripts/photos.manifest.json from Unsplash,
 * crops them to each slot's size, writes optimized webp files and regenerates
 * docs/PHOTO_CREDITS.md.
 *
 *   node scripts/fetch-photos.mjs            # every slot
 *   node scripts/fetch-photos.mjs dog-collar  # only slots whose output path contains the text
 *
 * Only free Unsplash photos are used: Unsplash+ (premium) candidates are skipped.
 * Needs a free Unsplash API access key (https://unsplash.com/developers) in UNSPLASH_ACCESS_KEY, and network
 * access to api.unsplash.com and images.unsplash.com. (The old keyless unsplash.com/napi route now answers 401.)
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';

const manifest = JSON.parse(await readFile(new URL('./photos.manifest.json', import.meta.url), 'utf8'));
const filter = process.argv[2];
const creditsPath = 'docs/PHOTO_CREDITS.md';
const creditsJsonPath = 'scripts/photos.credits.json';
const UA = 'MickieWorld-site-build/1.0';
const KEY = process.env.UNSPLASH_ACCESS_KEY;
const needsUnsplash = manifest.slots.some((s) => !s.local && (!filter || s.out.includes(filter)));
if (needsUnsplash && !KEY) {
  console.error('Set UNSPLASH_ACCESS_KEY to a free Unsplash API access key (https://unsplash.com/developers).');
  process.exit(1);
}
const apiHeaders = { 'User-Agent': UA, Accept: 'application/json', 'Accept-Version': 'v1', Authorization: `Client-ID ${KEY}` };

let previous = {};
try {
  previous = JSON.parse(await readFile(creditsJsonPath, 'utf8'));
} catch {
  /* first run */
}

async function photoMeta(id) {
  const res = await fetch(`https://api.unsplash.com/photos/${encodeURIComponent(id)}`, { headers: apiHeaders });
  if (!res.ok) throw new Error(`metadata ${id}: HTTP ${res.status}`);
  return res.json();
}

async function download(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`download: HTTP ${res.status}`);
  const type = res.headers.get('content-type') ?? '';
  if (!type.startsWith('image/')) throw new Error(`download: not an image (${type})`);
  return Buffer.from(await res.arrayBuffer());
}

async function writeWebp(input, slot) {
  const [w, h] = slot.size;
  let img = sharp(input).rotate();
  if (slot.background) {
    // Client cut-out photo: centre it on a soft backdrop so it sits like the other photos.
    const inner = await sharp(input).resize(Math.round(w * 0.86), Math.round(h * 0.9), { fit: 'inside' }).toBuffer();
    img = sharp({ create: { width: w, height: h, channels: 3, background: slot.background } }).composite([{ input: inner, gravity: 'south' }]);
  } else {
    img = img.resize(w, h, { fit: 'cover', position: sharp.strategy.attention });
  }
  await mkdir(dirname(slot.out), { recursive: true });
  const info = await img.webp({ quality: w > 800 ? 74 : 78, effort: 6 }).toFile(slot.out);
  return info.size;
}

const credits = { ...previous };
const failures = [];

for (const slot of manifest.slots) {
  if (filter && !slot.out.includes(filter)) continue;
  if (slot.local) {
    const size = await writeWebp(await readFile(slot.local), slot);
    credits[slot.out] = { source: 'client', credit: slot.credit, file: slot.local };
    console.log(`✓ ${slot.out} ← ${slot.local} (${(size / 1024).toFixed(1)} KB)`);
    continue;
  }
  let done = false;
  for (const id of slot.candidates) {
    try {
      const meta = await photoMeta(id);
      if (meta.premium || meta.plus) {
        console.log(`  skip ${id}: Unsplash+ (not free)`);
        continue;
      }
      const [w, h] = slot.size;
      const raw = meta.urls?.raw;
      if (!raw) throw new Error('no raw url');
      const src = `${raw}${raw.includes('?') ? '&' : '?'}w=${Math.max(w, h) * 2}&q=85&fm=jpg`;
      const size = await writeWebp(await download(src), slot);
      // Unsplash asks API users to ping the download endpoint when a photo is used.
      if (meta.links?.download_location) fetch(meta.links.download_location, { headers: apiHeaders }).catch(() => {});
      credits[slot.out] = {
        source: 'unsplash',
        id,
        description: meta.alt_description ?? meta.description ?? '',
        photographer: meta.user?.name ?? 'Unknown',
        profile: `https://unsplash.com/@${meta.user?.username}`,
        page: meta.links?.html ?? `https://unsplash.com/photos/${id}`,
      };
      console.log(`✓ ${slot.out} ← ${id} by ${meta.user?.name} (${(size / 1024).toFixed(1)} KB)`);
      done = true;
      break;
    } catch (err) {
      console.log(`  skip ${id}: ${err.message}`);
    }
  }
  if (!done) failures.push(slot.out);
}

await writeFile(creditsJsonPath, JSON.stringify(credits, null, 2) + '\n');

const rows = Object.entries(credits)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([out, c]) =>
    c.source === 'client'
      ? `| \`${out.replace('public', '')}\` | ${c.credit} | Client-supplied photo |`
      : `| \`${out.replace('public', '')}\` | [${c.photographer}](${c.profile}) — [photo](${c.page}) | [Unsplash License](https://unsplash.com/license) |`,
  );
await writeFile(
  creditsPath,
  `# Photo credits

Every photograph on the MickieWorld site is a real photo. Apart from the client-supplied cat photo, they come
from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license): free for
commercial use, no permission needed. Credit is not required, but we give it gladly.

Generated by \`scripts/fetch-photos.mjs\` from \`scripts/photos.manifest.json\` — edit the manifest and re-run
it instead of editing this table.

| Image | Photographer | Licence |
| --- | --- | --- |
${rows.join('\n')}
`,
);

if (failures.length) {
  console.error(`\n${failures.length} slot(s) failed:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`\nWrote ${creditsPath}`);
