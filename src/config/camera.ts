import type { CameraKeyframe } from '../types';

/**
 * Camera checkpoints for the five-chapter journey. World units ≈ metres at 1:10 diorama scale.
 * The gallery corridor runs along -Z. `at` is normalised scroll progress of the immersive section.
 * Values were tuned against frames of the reference recording (see docs/CAMERA_PATH.md).
 */
export const desktopKeyframes: CameraKeyframe[] = [
  { chapter: 'arrival', position: [-0.3, 2.1, 7.7], target: [-0.7, 1.3, 0.8], fov: 42, at: 0 },
  { chapter: 'companions', position: [-2.3, 2.4, 0.2], target: [-0.5, 0.95, -6.8], fov: 42, at: 0.25 },
  { chapter: 'collection', position: [-2.3, 2.2, -7.9], target: [-0.1, 1.0, -14.2], fov: 40, at: 0.5 },
  { chapter: 'philosophy', position: [-0.7, 2.25, -16.9], target: [0.95, 1.05, -22.2], fov: 40, at: 0.75 },
  { chapter: 'world', position: [8.5, 14.5, 1.5], target: [-3.2, 0, -13.5], fov: 38, at: 1 },
];

/** Mobile: pull back and centre subjects so the headline (top) never covers the pet (bottom). */
export const mobileKeyframes: CameraKeyframe[] = [
  { chapter: 'arrival', position: [0.9, 2.35, 6.9], target: [1.35, 1.7, 1.4], fov: 52, at: 0 },
  { chapter: 'companions', position: [0.4, 2.8, -0.4], target: [0.9, 1.3, -6.8], fov: 54, at: 0.25 },
  { chapter: 'collection', position: [0.4, 2.6, -8.0], target: [1.1, 0.75, -15.4], fov: 52, at: 0.5 },
  { chapter: 'philosophy', position: [0.9, 2.6, -16.9], target: [1.9, 1.55, -22.2], fov: 52, at: 0.75 },
  { chapter: 'world', position: [12, 19, -2.5], target: [0, 0, -17], fov: 46, at: 1 },
];
