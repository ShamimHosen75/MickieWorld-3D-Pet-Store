// Generates favicon / PWA sizes and optimized brand images from the supplied MickieWorld artwork.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SRC_ICON = 'references/favicon-transparent-source.png';
const SRC_FULL = 'references/logo-full-source.png';
mkdirSync('public/icons', { recursive: true });
mkdirSync('public/branding', { recursive: true });

const sizes = [16, 32, 48, 180, 192, 512];
for (const size of sizes) {
  await sharp(SRC_ICON).resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 }).toFile(`public/icons/favicon-${size}.png`);
}
// Apple touch icon: iOS does not respect transparency, so place on brand cream.
await sharp(SRC_ICON).resize(160, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .extend({ top: 10, bottom: 10, left: 10, right: 10, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .flatten({ background: '#F3EFE3' }).png().toFile('public/icons/apple-touch-icon.png');
await sharp(SRC_ICON).resize(256, 256).webp({ quality: 90 }).toFile('public/branding/mickie-icon.webp');
await sharp(SRC_ICON).resize(96, 96).webp({ quality: 90 }).toFile('public/branding/mickie-icon-96.webp');
await sharp(SRC_FULL).resize(720).webp({ quality: 88 }).toFile('public/branding/logo-full.webp');
// Social preview 1200x630 on cream.
const logo = await sharp(SRC_FULL).resize(760).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#F3EFE3' } })
  .composite([{ input: logo, blend: 'multiply', gravity: 'center' }]).jpeg({ quality: 86 }).toFile('public/branding/og-image.jpg');
console.log('icons generated');
