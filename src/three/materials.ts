import * as THREE from 'three';
import { palette } from '../config/brand';

/**
 * Shared, cached materials and procedural textures. Sharing materials keeps the draw-state
 * changes low and lets the GPU resources be disposed from one place.
 */
const cache = new Map<string, THREE.Material>();
const texCache = new Map<string, THREE.Texture>();

const isBrowser = typeof document !== 'undefined';

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Fine value-noise used as a bump map to give painted surfaces and fur a soft, tactile grain. */
export function grainTexture(scale = 1): THREE.Texture | null {
  if (!isBrowser) return null;
  const key = `grain-${scale}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = canvas(256, 256);
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + Math.random() * 60;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4 * scale, 4 * scale);
  texCache.set(key, t);
  return t;
}

/** Directional fur strands drawn on a canvas — used as bump so fur catches the sunlight. */
export function furTexture(): THREE.Texture | null {
  if (!isBrowser) return null;
  const hit = texCache.get('fur');
  if (hit) return hit;
  const c = canvas(256, 256);
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const len = 4 + Math.random() * 7;
    const shade = Math.floor(90 + Math.random() * 90);
    ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 2, y + len);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  texCache.set('fur', t);
  return t;
}

/** Matte architectural plaster. */
export function plaster(color: string = palette.wall): THREE.MeshStandardMaterial {
  const key = `plaster-${color}`;
  const hit = cache.get(key) as THREE.MeshStandardMaterial | undefined;
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 });
  const g = grainTexture(2);
  if (g) {
    m.bumpMap = g;
    m.bumpScale = 0.15;
  }
  cache.set(key, m);
  return m;
}

/** Soft velvet-like fur using the physical sheen lobe — cheap, no strands. */
export function fur(color: string, sheenColor = '#ffffff'): THREE.MeshPhysicalMaterial {
  const key = `fur-${color}-${sheenColor}`;
  const hit = cache.get(key) as THREE.MeshPhysicalMaterial | undefined;
  if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.95,
    metalness: 0,
    sheen: 1,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(sheenColor),
  });
  const f = furTexture();
  if (f) {
    m.bumpMap = f;
    m.bumpScale = 0.6;
  }
  cache.set(key, m);
  return m;
}

export function glossy(color: string, roughness = 0.25): THREE.MeshPhysicalMaterial {
  const key = `glossy-${color}-${roughness}`;
  const hit = cache.get(key) as THREE.MeshPhysicalMaterial | undefined;
  if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  cache.set(key, m);
  return m;
}

export function matte(color: string, roughness = 0.8): THREE.MeshStandardMaterial {
  const key = `matte-${color}-${roughness}`;
  const hit = cache.get(key) as THREE.MeshStandardMaterial | undefined;
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
  cache.set(key, m);
  return m;
}

export function eyeMaterial(color: string): THREE.MeshPhysicalMaterial {
  const key = `eye-${color}`;
  const hit = cache.get(key) as THREE.MeshPhysicalMaterial | undefined;
  if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 });
  cache.set(key, m);
  return m;
}

/** Stripe texture (rope toys, scratching sisal, tabby tail rings). */
export function stripeTexture(a: string, b: string, stripes = 8, diagonal = true): THREE.Texture | null {
  if (!isBrowser) return null;
  const key = `stripe-${a}-${b}-${stripes}-${diagonal}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = canvas(128, 128);
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = b;
  const w = 128 / stripes;
  for (let i = -stripes; i < stripes * 2; i += 2) {
    ctx.beginPath();
    if (diagonal) {
      ctx.moveTo(i * w, 0);
      ctx.lineTo(i * w + w, 0);
      ctx.lineTo(i * w + w + 128, 128);
      ctx.lineTo(i * w + 128, 128);
    } else {
      ctx.rect(0, i * w, 128, w);
    }
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
}

/**
 * Original MickieWorld demonstration packaging label. Drawn on a canvas so no external
 * packaging artwork is required.
 */
export function labelTexture(opts: {
  bg: string;
  accent: string;
  title: string;
  subtitle?: string;
  w?: number;
  h?: number;
}): THREE.Texture | null {
  if (!isBrowser) return null;
  const { bg, accent, title, subtitle = '', w = 256, h = 360 } = opts;
  const key = `label-${bg}-${accent}-${title}-${subtitle}-${w}-${h}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = canvas(w, h);
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // brand wordmark
  ctx.fillStyle = palette.primary;
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(w * 0.1)}px "DM Sans", Arial, sans-serif`;
  ctx.fillText('mickieworld.', w / 2, h * 0.16);
  // accent medallion
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.42, w * 0.2, 0, Math.PI * 2);
  ctx.fill();
  // paw print
  ctx.fillStyle = bg;
  const cx = w / 2;
  const cy = h * 0.44;
  const r = w * 0.045;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.6, r * 1.5, r * 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [dx, dy] of [
    [-1.6, -0.9],
    [-0.55, -1.9],
    [0.55, -1.9],
    [1.6, -0.9],
  ]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx * r, cy + dy * r, r * 0.55, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // title
  ctx.fillStyle = palette.primary;
  ctx.font = `italic 600 ${Math.round(w * 0.11)}px "Cormorant Garamond", Georgia, serif`;
  wrapText(ctx, title, w / 2, h * 0.73, w * 0.86, w * 0.12);
  if (subtitle) {
    ctx.font = `600 ${Math.round(w * 0.055)}px "Manrope", Arial, sans-serif`;
    ctx.fillStyle = palette.secondary;
    ctx.fillText(subtitle.toUpperCase(), w / 2, h * 0.93);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texCache.set(key, t);
  return t;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  lines.push(line);
  const start = y - ((lines.length - 1) * lh) / 2;
  lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, x, start + i * lh));
}

/** Free GPU memory for every cached material and texture (called when the world unmounts). */
export function disposeSharedResources() {
  cache.forEach((m) => m.dispose());
  texCache.forEach((t) => t.dispose());
  cache.clear();
  texCache.clear();
}
