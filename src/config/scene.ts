/**
 * Immersive world layout — separate from rendering logic so displays can be moved or added
 * without touching scene components. Units: 1 ≈ 30 cm (miniature diorama scale).
 */
export interface ProductDisplayConfig {
  productId: string;
  position: [number, number, number];
  rotationY: number;
  scale: number;
  podium?: { radius: number; height: number; color: 'clay' | 'sage' | 'cream'; pillar?: boolean };
  interaction: 'detail' | 'none';
}

export const corridor = {
  halfWidth: 4.6,
  wallHeight: 4.2,
  zStart: 6.5,
  zEnd: -29,
};

/** Freestanding arches spanning the corridor (z positions). */
export const archZ = [3.4, -2.4, -8.2, -14.4, -19.8, -25.6];

export const productDisplays: ProductDisplayConfig[] = [
  { productId: 'cat-adult-chicken-fish', position: [-0.55, 0.55, -13.4], rotationY: 0.35, scale: 1.75, podium: { radius: 0.58, height: 0.55, color: 'cream' }, interaction: 'detail' },
  { productId: 'pet-grooming-shampoo', position: [0.75, 0.9, -13.9], rotationY: -0.2, scale: 1.6, podium: { radius: 0.34, height: 0.9, color: 'cream', pillar: true }, interaction: 'detail' },
  { productId: 'cat-ceramic-bowl', position: [1.75, 0.46, -12.5], rotationY: 0, scale: 1.6, podium: { radius: 0.58, height: 0.46, color: 'sage' }, interaction: 'detail' },
  { productId: 'dog-rope-toy', position: [0.85, 0.32, -11.6], rotationY: 0.3, scale: 1.5, podium: { radius: 0.55, height: 0.32, color: 'sage' }, interaction: 'detail' },
  { productId: 'cat-salmon-treats', position: [-1.6, 0.42, -11.9], rotationY: 0.5, scale: 1.5, podium: { radius: 0.42, height: 0.42, color: 'clay' }, interaction: 'detail' },
  { productId: 'cat-scratching-post', position: [-2.6, 0.1, -15.2], rotationY: 0.2, scale: 1.45, podium: { radius: 0.7, height: 0.1, color: 'clay' }, interaction: 'detail' },
  { productId: 'cat-collar-bell', position: [2.75, 0.62, -15.0], rotationY: -0.5, scale: 1.4, podium: { radius: 0.36, height: 0.62, color: 'cream', pillar: true }, interaction: 'detail' },
  { productId: 'cat-soft-bed', position: [-2.4, 0.08, -17.2], rotationY: 0, scale: 1.5, interaction: 'detail' },
  { productId: 'cat-feather-wand', position: [-1.0, 0.3, -16.4], rotationY: 0.8, scale: 1.3, podium: { radius: 0.45, height: 0.3, color: 'sage' }, interaction: 'detail' },
];

export interface PlantConfig {
  position: [number, number, number];
  kind: 'snake' | 'leafy' | 'fern';
  scale: number;
}

export const plants: PlantConfig[] = [
  { position: [2.95, 0, 0.5], kind: 'snake', scale: 1.4 },
  { position: [-3.6, 0, 1.2], kind: 'leafy', scale: 1.4 },
  { position: [3.6, 0, -4.4], kind: 'leafy', scale: 1.5 },
  { position: [-3.2, 0, -8.8], kind: 'snake', scale: 1.2 },
  { position: [3.7, 0, -11.2], kind: 'fern', scale: 1.2 },
  { position: [-3.6, 0, -13.0], kind: 'leafy', scale: 1.2 },
  { position: [3.3, 0, -20.8], kind: 'snake', scale: 1.45 },
  { position: [0.2, 0, -23.8], kind: 'leafy', scale: 1.3 },
  { position: [-3.4, 0, -21.6], kind: 'fern', scale: 1.4 },
];

/** Stepped philosophy podium (tiers from the floor up). */
export const philosophyPodium = {
  position: [1.9, 0, -22.2] as [number, number, number],
  tiers: [
    { radius: 1.75, height: 0.3 },
    { radius: 1.35, height: 0.28 },
    { radius: 0.92, height: 0.28 },
  ],
};
