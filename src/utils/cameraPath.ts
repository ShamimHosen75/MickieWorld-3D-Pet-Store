import * as THREE from 'three';
import type { CameraKeyframe } from '../types';

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Fraction of each segment where the camera rests on a chapter so text can be read. */
export const HOLD = 0.18;

export interface CameraPath {
  positions: THREE.CatmullRomCurve3;
  targets: THREE.CatmullRomCurve3;
  keyframes: CameraKeyframe[];
}

export function createCameraPath(keyframes: CameraKeyframe[]): CameraPath {
  return {
    keyframes,
    positions: new THREE.CatmullRomCurve3(keyframes.map((k) => new THREE.Vector3(...k.position)), false, 'centripetal'),
    targets: new THREE.CatmullRomCurve3(keyframes.map((k) => new THREE.Vector3(...k.target)), false, 'centripetal'),
  };
}

/** Map scroll progress (0–1) to a curve parameter with eased travel and short holds at chapters. */
export function progressToCurveParam(progress: number, keyframes: CameraKeyframe[]): { u: number; segment: number; local: number } {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  const n = keyframes.length;
  let seg = n - 2;
  for (let i = 0; i < n - 1; i++) {
    if (p <= keyframes[i + 1].at) {
      seg = i;
      break;
    }
  }
  const a = keyframes[seg].at;
  const b = keyframes[seg + 1].at;
  const raw = b > a ? (p - a) / (b - a) : 1;
  const held = THREE.MathUtils.clamp((raw - HOLD) / (1 - 2 * HOLD), 0, 1);
  const local = easeInOutCubic(held);
  return { u: (seg + local) / (n - 1), segment: seg, local };
}

export function evaluateCamera(path: CameraPath, progress: number, outPos: THREE.Vector3, outTarget: THREE.Vector3): number {
  const { u, segment, local } = progressToCurveParam(progress, path.keyframes);
  path.positions.getPoint(u, outPos);
  path.targets.getPoint(u, outTarget);
  const k = path.keyframes;
  return THREE.MathUtils.lerp(k[segment].fov, k[segment + 1].fov, local);
}

/** Index of the chapter nearest to the given progress. */
export function chapterIndexForProgress(progress: number, keyframes: CameraKeyframe[]): number {
  let best = 0;
  let dist = Infinity;
  keyframes.forEach((k, i) => {
    const d = Math.abs(k.at - progress);
    if (d < dist) {
      dist = d;
      best = i;
    }
  });
  return best;
}
