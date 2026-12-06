import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Cap, Ell, coneGeo, cylGeo } from './parts';
import { eyeMaterial, fur, matte } from '../materials';
import type { AnimalProps } from './types';

export interface CatColors {
  coat: string;
  coatDeep: string;
  white: string;
  eye: string;
  nose: string;
}

export const gingerCat: CatColors = {
  coat: '#D98A4A',
  coatDeep: '#C2702F',
  white: '#FBF4E8',
  eye: '#A5B348',
  nose: '#E59A98',
};

export const greyCat: CatColors = {
  coat: '#9A9A98',
  coatDeep: '#7E7F7E',
  white: '#F4F1EA',
  eye: '#D4A23A',
  nose: '#C98E8E',
};

/**
 * Sculpted ginger-and-white cat. A hierarchical rig of shaped parts (body, head, ears, eyes,
 * tail chain) — animation only rotates/scales real pivots (no vertex distortion):
 * breathing, blinking, ear twitches, slow tail sway, idle head motion and cursor-aware gaze.
 */
export function CatModel({ colors = gingerCat, lookAtPointer = false, seed = 0, ...props }: AnimalProps & {
  colors?: CatColors;
}) {
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group[]>([]);
  const ears = useRef<THREE.Group[]>([]);
  const tail = useRef<THREE.Group[]>([]);
  const state = useRef({ nextBlink: 1.5 + seed, blinkUntil: 0, nextTwitch: 2 + seed, twitchUntil: 0, twitchEar: 0 });

  const m = useMemo(
    () => ({
      coat: fur(colors.coat, '#ffd9b0'),
      deep: fur(colors.coatDeep, '#ffcf9e'),
      white: fur(colors.white, '#ffffff'),
      pink: matte(colors.nose, 0.6),
      innerEar: matte('#EDB2A8', 0.9),
      eye: eyeMaterial(colors.eye),
      pupil: eyeMaterial('#1d1a14'),
      shine: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      whisker: matte('#ffffff', 0.4),
    }),
    [colors],
  );

  const tailSegments = 10;

  useFrame(({ clock, pointer }, dt) => {
    const t = clock.elapsedTime + seed * 3.1;
    const s = state.current;
    // Breathing — a gentle 1.6 rad/s chest swell.
    if (body.current) {
      const b = Math.sin(t * 1.6) * 0.012;
      body.current.scale.set(1 + b, 1 + b * 0.6, 1 + b);
    }
    // Head: slow idle look-around plus optional cursor-aware gaze.
    if (head.current) {
      const idleY = Math.sin(t * 0.35) * 0.18 + Math.sin(t * 0.13) * 0.1;
      const idleX = Math.sin(t * 0.5) * 0.04;
      const targetY = lookAtPointer ? idleY * 0.4 + pointer.x * 0.45 : idleY;
      const targetX = lookAtPointer ? idleX - pointer.y * 0.18 : idleX;
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, targetY, 3, dt);
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, targetX, 3, dt);
      head.current.rotation.z = Math.sin(t * 0.27) * 0.05;
    }
    // Blink.
    if (t > s.nextBlink) {
      s.blinkUntil = t + 0.13;
      s.nextBlink = t + 2.2 + Math.random() * 3.5;
    }
    const lid = t < s.blinkUntil ? 0.08 : 1;
    eyes.current.forEach((e) => {
      if (e) e.scale.y = THREE.MathUtils.damp(e.scale.y, lid, 40, dt);
    });
    // Ear twitch.
    if (t > s.nextTwitch) {
      s.twitchUntil = t + 0.25;
      s.twitchEar = Math.random() > 0.5 ? 1 : 0;
      s.nextTwitch = t + 3 + Math.random() * 5;
    }
    ears.current.forEach((e, i) => {
      if (!e) return;
      const side = i === 0 ? 1 : -1;
      const twitch = t < s.twitchUntil && s.twitchEar === i ? 0.35 : 0;
      e.rotation.z = THREE.MathUtils.damp(e.rotation.z, side * (0.2 + twitch), 18, dt);
    });
    // Tail: travelling wave down the chain, tip moves most.
    tail.current.forEach((seg, i) => {
      if (!seg) return;
      const k = i / tailSegments;
      seg.rotation.y = -0.3 + Math.sin(t * 1.1 - i * 0.55) * 0.06 * (0.3 + k);
      seg.rotation.x = i > tailSegments - 4 ? -0.18 - Math.sin(t * 1.1 - i * 0.5) * 0.05 : 0;
    });
  });

  // Build the tail as nested groups so each segment pivots from the end of the previous one.
  const tailChain = useMemo(() => {
    const segLen = 0.085;
    const build = (i: number): React.ReactNode => {
      if (i >= tailSegments) return null;
      const ring = i >= 4 && i % 2 === 0;
      const r = 0.058 - i * 0.0012;
      return (
        <group
          ref={(el) => {
            if (el) tail.current[i] = el;
          }}
          position={[0, 0, i === 0 ? 0 : segLen]}
        >
          <Cap radius={r} length={segLen} material={ring ? m.white : i > 6 ? m.deep : m.coat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, segLen / 2]} />
          {build(i + 1)}
        </group>
      );
    };
    return build(0);
  }, [m]);

  return (
    <group {...props}>
      <group ref={body}>
        {/* haunches and torso */}
        <Ell s={[0.37, 0.27, 0.36]} position={[0, 0.25, -0.12]} material={m.coat} />
        <Ell s={[0.26, 0.35, 0.24]} position={[0, 0.55, 0]} rotation={[-0.3, 0, 0]} material={m.coat} />
        <Ell s={[0.24, 0.22, 0.26]} position={[0, 0.5, -0.1]} material={m.deep} />
        {/* white bib from chin to chest */}
        <Ell s={[0.19, 0.3, 0.15]} position={[0, 0.56, 0.1]} rotation={[-0.25, 0, 0]} material={m.white} />
        {[-1, 1].map((x) => (
          <group key={x}>
            {/* hind thigh + paw */}
            <Ell s={[0.15, 0.17, 0.22]} position={[x * 0.2, 0.18, -0.02]} material={m.coat} />
            <Ell s={[0.06, 0.04, 0.11]} position={[x * 0.22, 0.035, 0.15]} material={m.white} />
            {/* straight front leg + paw */}
            <Cap radius={0.062} length={0.32} position={[x * 0.09, 0.23, 0.2]} material={m.white} />
            <Ell s={[0.066, 0.045, 0.086]} position={[x * 0.09, 0.04, 0.258]} material={m.white} />
          </group>
        ))}
      </group>

      {/* head */}
      <group ref={head} position={[0, 0.96, 0.1]}>
        <Ell s={[0.25, 0.21, 0.21]} material={m.coat} />
        <Ell s={[0.15, 0.1, 0.11]} position={[0, -0.075, 0.12]} material={m.white} />
        <Ell s={[0.035, 0.09, 0.03]} position={[0, 0.03, 0.18]} material={m.white} />
        {[-1, 1].map((x) => (
          <Ell key={`pad${x}`} s={[0.055, 0.045, 0.05]} position={[x * 0.038, -0.07, 0.195]} material={m.white} />
        ))}
        <Ell s={[0.055, 0.035, 0.045]} position={[0, -0.135, 0.14]} material={m.white} />
        <Ell s={[0.03, 0.02, 0.02]} position={[0, -0.03, 0.232]} material={m.pink} />
        {/* cheek fluff */}
        {[-1, 1].map((x) => (
          <Ell key={`ch${x}`} s={[0.095, 0.085, 0.09]} position={[x * 0.15, -0.065, 0.04]} material={m.white} />
        ))}
        {/* eyes */}
        {[-1, 1].map((x, i) => (
          <group
            key={`eye${x}`}
            position={[x * 0.085, 0.025, 0.186]}
            ref={(el) => {
              if (el) eyes.current[i] = el;
            }}
          >
            <Ell s={[0.04, 0.044, 0.026]} material={m.eye} />
            <Ell s={[0.012, 0.038, 0.01]} position={[0, 0, 0.024]} material={m.pupil} />
            <Ell s={[0.009, 0.009, 0.006]} position={[0.014, 0.016, 0.029]} material={m.shine} low />
          </group>
        ))}
        {/* ears */}
        {[1, -1].map((x, i) => (
          <group
            key={`ear${x}`}
            position={[x * 0.125, 0.14, -0.01]}
            ref={(el) => {
              if (el) ears.current[i] = el;
            }}
          >
            <mesh geometry={coneGeo} material={m.coat} scale={[0.095, 0.2, 0.06]} position={[0, 0.09, 0]} castShadow />
            <mesh geometry={coneGeo} material={m.innerEar} scale={[0.062, 0.14, 0.03]} position={[0, 0.08, 0.028]} />
          </group>
        ))}
        {/* whiskers */}
        {[-1, 1].map((x) =>
          [0, 1, 2].map((k) => (
            <mesh
              key={`w${x}${k}`}
              geometry={cylGeo}
              material={m.whisker}
              scale={[0.0022, 0.24, 0.0022]}
              position={[x * 0.13, -0.07 - k * 0.012, 0.19]}
              rotation={[0, x * 0.35, x * (1.5 + (k - 1) * 0.12)]}
            />
          )),
        )}
      </group>

      {/* tail wraps around the right side on the podium */}
      <group position={[0.16, 0.07, -0.4]} rotation={[0, 1.2, 0]}>
        {tailChain}
      </group>
    </group>
  );
}
