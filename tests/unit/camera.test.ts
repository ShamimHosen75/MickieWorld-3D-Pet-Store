import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { desktopKeyframes, mobileKeyframes } from '../../src/config/camera';
import { chapterIndexForProgress, createCameraPath, evaluateCamera, progressToCurveParam } from '../../src/utils/cameraPath';

describe('camera path', () => {
  it('hits every keyframe exactly at its checkpoint', () => {
    for (const kfs of [desktopKeyframes, mobileKeyframes]) {
      const path = createCameraPath(kfs);
      const pos = new THREE.Vector3();
      const tgt = new THREE.Vector3();
      kfs.forEach((k) => {
        const fov = evaluateCamera(path, k.at, pos, tgt);
        expect(pos.distanceTo(new THREE.Vector3(...k.position))).toBeLessThan(1e-6);
        expect(fov).toBeCloseTo(k.fov);
      });
    }
  });

  it('is monotonic and reversible (same input, same output)', () => {
    let last = -1;
    for (let p = 0; p <= 1; p += 0.01) {
      const { u } = progressToCurveParam(p, desktopKeyframes);
      expect(u).toBeGreaterThanOrEqual(last);
      last = u;
    }
    expect(progressToCurveParam(0.37, desktopKeyframes)).toEqual(progressToCurveParam(0.37, desktopKeyframes));
  });

  it('maps progress to the nearest chapter', () => {
    expect(chapterIndexForProgress(0, desktopKeyframes)).toBe(0);
    expect(chapterIndexForProgress(0.51, desktopKeyframes)).toBe(2);
    expect(chapterIndexForProgress(1, desktopKeyframes)).toBe(4);
  });
});
