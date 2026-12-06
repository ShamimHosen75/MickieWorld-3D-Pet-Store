import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Cap, Ell, coneGeo } from './parts';
import { eyeMaterial, fur, matte } from '../materials';
import type { AnimalProps } from './types';

/** Golden puppy: breathing, idle head tilt, floppy ears, tail wag. */
export function DogModel({ seed = 0, ...props }: AnimalProps) {
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const ears = useRef<THREE.Group[]>([]);
  const m = useMemo(
    () => ({
      coat: fur('#D7A05C', '#ffe2b4'),
      light: fur('#EDCB93', '#fff2d6'),
      dark: eyeMaterial('#2a2420'),
      eye: eyeMaterial('#3a2414'),
      tongue: matte('#D9777A', 0.5),
      shine: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    }),
    [],
  );
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime + seed * 2.3;
    if (body.current) {
      const b = Math.sin(t * 2.2) * 0.014;
      body.current.scale.set(1 + b, 1 + b * 0.5, 1 + b);
    }
    if (head.current) {
      head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, Math.sin(t * 0.45) * 0.14, 3, dt);
      head.current.rotation.y = Math.sin(t * 0.3) * 0.2;
    }
    if (tail.current) tail.current.rotation.y = Math.sin(t * 7) * 0.45;
    ears.current.forEach((e, i) => {
      if (e) e.rotation.x = Math.sin(t * 2 + i) * 0.06;
    });
  });
  return (
    <group {...props}>
      <group ref={body}>
        <Ell s={[0.34, 0.3, 0.38]} position={[0, 0.3, -0.08]} material={m.coat} />
        <Ell s={[0.26, 0.36, 0.26]} position={[0, 0.58, 0.06]} rotation={[-0.2, 0, 0]} material={m.coat} />
        <Ell s={[0.2, 0.28, 0.18]} position={[0, 0.56, 0.14]} rotation={[-0.2, 0, 0]} material={m.light} />
        {[-1, 1].map((x) => (
          <group key={x}>
            <Ell s={[0.16, 0.19, 0.24]} position={[x * 0.21, 0.21, -0.02]} material={m.coat} />
            <Ell s={[0.085, 0.055, 0.14]} position={[x * 0.24, 0.05, 0.13]} material={m.light} />
            <Cap radius={0.072} length={0.36} position={[x * 0.11, 0.24, 0.2]} rotation={[0.06, 0, 0]} material={m.coat} />
            <Ell s={[0.088, 0.058, 0.11]} position={[x * 0.11, 0.05, 0.27]} material={m.light} />
          </group>
        ))}
      </group>
      <group ref={head} position={[0, 0.98, 0.14]}>
        <Ell s={[0.23, 0.21, 0.21]} material={m.coat} />
        <Ell s={[0.13, 0.095, 0.14]} position={[0, -0.075, 0.16]} material={m.light} />
        <Ell s={[0.046, 0.032, 0.03]} position={[0, -0.04, 0.3]} material={m.dark} />
        <Ell s={[0.04, 0.012, 0.04]} position={[0, -0.13, 0.25]} rotation={[0.3, 0, 0]} material={m.tongue} />
        {[-1, 1].map((x) => (
          <group key={`e${x}`} position={[x * 0.085, 0.035, 0.18]}>
            <Ell s={[0.036, 0.04, 0.026]} material={m.eye} />
            <Ell s={[0.009, 0.009, 0.006]} position={[0.012, 0.014, 0.024]} material={m.shine} low />
          </group>
        ))}
        {[-1, 1].map((x, i) => (
          <group
            key={`ear${x}`}
            position={[x * 0.19, 0.08, -0.01]}
            ref={(el) => {
              if (el) ears.current[i] = el;
            }}
          >
            <Ell s={[0.075, 0.16, 0.045]} position={[x * 0.02, -0.11, 0]} rotation={[0, 0, x * 0.22]} material={m.coat} />
          </group>
        ))}
      </group>
      <group ref={tail} position={[0, 0.18, -0.42]}>
        <Cap radius={0.05} length={0.26} position={[0, 0.1, -0.08]} rotation={[-0.9, 0, 0]} material={m.light} />
      </group>
    </group>
  );
}

/** Cream rabbit: breathing, nose wiggle, independent ear movement. */
export function RabbitModel({ seed = 0, ...props }: AnimalProps) {
  const body = useRef<THREE.Group>(null);
  const nose = useRef<THREE.Mesh>(null);
  const ears = useRef<THREE.Group[]>([]);
  const m = useMemo(
    () => ({
      coat: fur('#F6F0E6', '#ffffff'),
      shade: fur('#E9DFCF', '#ffffff'),
      inner: matte('#E8B4AE', 0.9),
      eye: eyeMaterial('#231915'),
      nose: matte('#D99A98', 0.6),
      shine: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    }),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed * 1.7;
    if (body.current) {
      const b = Math.sin(t * 3) * 0.016;
      body.current.scale.set(1 + b, 1 + b * 0.5, 1 + b);
    }
    if (nose.current) nose.current.scale.y = 0.014 * (1 + Math.max(0, Math.sin(t * 14)) * 0.35 * (Math.sin(t * 0.7) > 0 ? 1 : 0));
    ears.current.forEach((e, i) => {
      if (!e) return;
      const side = i === 0 ? 1 : -1;
      e.rotation.z = side * (-0.12 + Math.sin(t * 0.8 + i * 1.4) * 0.07);
      e.rotation.x = -0.15 + Math.sin(t * 0.55 + i) * 0.08;
    });
  });
  return (
    <group {...props}>
      <group ref={body}>
        <Ell s={[0.3, 0.27, 0.36]} position={[0, 0.27, -0.04]} material={m.coat} />
        <Ell s={[0.2, 0.22, 0.18]} position={[0, 0.36, 0.16]} material={m.coat} />
        {[-1, 1].map((x) => (
          <group key={x}>
            <Ell s={[0.15, 0.15, 0.22]} position={[x * 0.17, 0.15, -0.08]} material={m.shade} />
            <Ell s={[0.07, 0.04, 0.17]} position={[x * 0.18, 0.035, 0.07]} material={m.coat} />
            <Ell s={[0.05, 0.05, 0.07]} position={[x * 0.07, 0.04, 0.27]} material={m.coat} />
          </group>
        ))}
        <Ell s={[0.075, 0.075, 0.075]} position={[0, 0.22, -0.4]} material={m.coat} />
      </group>
      <group position={[0, 0.56, 0.22]}>
        <Ell s={[0.17, 0.16, 0.17]} material={m.coat} />
        {[-1, 1].map((x) => (
          <Ell key={`c${x}`} s={[0.08, 0.07, 0.08]} position={[x * 0.065, -0.06, 0.1]} material={m.coat} />
        ))}
        <mesh ref={nose} geometry={coneGeo} material={m.nose} scale={[0.02, 0.014, 0.014]} position={[0, -0.02, 0.172]} rotation={[Math.PI, 0, 0]} />
        {[-1, 1].map((x) => (
          <group key={`e${x}`} position={[x * 0.115, 0.03, 0.08]} rotation={[0, x * 0.9, 0]}>
            <Ell s={[0.035, 0.04, 0.026]} material={m.eye} />
            <Ell s={[0.008, 0.008, 0.005]} position={[0.01, 0.012, 0.024]} material={m.shine} low />
          </group>
        ))}
        {[1, -1].map((x, i) => (
          <group
            key={`ear${x}`}
            position={[x * 0.06, 0.12, -0.03]}
            ref={(el) => {
              if (el) ears.current[i] = el;
            }}
          >
            <Ell s={[0.05, 0.21, 0.026]} position={[0, 0.19, 0]} material={m.coat} />
            <Ell s={[0.032, 0.16, 0.01]} position={[0, 0.19, 0.018]} material={m.inner} />
          </group>
        ))}
      </group>
    </group>
  );
}

/** Small parrot / budgie: bird-like head snaps, body bob, occasional wing ruffle. */
export function BirdModel({ seed = 0, colors, ...props }: AnimalProps & { colors?: { body: string; belly: string; face: string; wing: string; tail: string; beak: string } }) {
  const c = colors ?? { body: '#79AB49', belly: '#A9C95A', face: '#E8CC58', wing: '#4D7E39', tail: '#3C7A6C', beak: '#E59A55' };
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const wings = useRef<THREE.Mesh[]>([]);
  const st = useRef({ next: 0.5 + seed, tilt: 0, turn: 0 });
  const m = useMemo(
    () => ({
      body: fur(c.body, '#e6ffd0'),
      belly: fur(c.belly, '#ffffff'),
      face: fur(c.face, '#fff6cf'),
      wing: fur(c.wing, '#d4f0c0'),
      tail: fur(c.tail, '#d4f0e0'),
      beak: matte(c.beak, 0.4),
      eye: eyeMaterial('#151515'),
      ring: matte('#ffffff', 0.5),
      feet: matte('#B9918A', 0.7),
    }),
    [c.body, c.belly, c.face, c.wing, c.tail, c.beak],
  );
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime + seed;
    const s = st.current;
    if (t > s.next) {
      s.tilt = (Math.random() - 0.5) * 0.7;
      s.turn = (Math.random() - 0.5) * 1.2;
      s.next = t + 0.6 + Math.random() * 1.6;
    }
    if (head.current) {
      head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, s.tilt, 14, dt);
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, s.turn, 14, dt);
    }
    if (body.current) body.current.position.y = Math.abs(Math.sin(t * 1.4)) * 0.006;
    const ruffle = Math.sin(t * 0.4) > 0.93 ? Math.sin(t * 40) * 0.25 : 0;
    wings.current.forEach((w, i) => {
      if (w) w.rotation.z = (i === 0 ? 1 : -1) * (0.12 + ruffle);
    });
  });
  return (
    <group {...props}>
      <group ref={body}>
        <Ell s={[0.11, 0.15, 0.11]} position={[0, 0.2, 0]} rotation={[0.25, 0, 0]} material={m.body} />
        <Ell s={[0.088, 0.11, 0.075]} position={[0, 0.17, 0.045]} rotation={[0.25, 0, 0]} material={m.belly} />
        {[-1, 1].map((x, i) => (
          <Ell
            key={x}
            ref={(el) => {
              if (el) wings.current[i] = el;
            }}
            s={[0.035, 0.13, 0.085]}
            position={[x * 0.09, 0.2, -0.02]}
            rotation={[0.35, 0, x * 0.12]}
            material={m.wing}
          />
        ))}
        <Ell s={[0.032, 0.17, 0.02]} position={[0, 0.03, -0.12]} rotation={[-0.75, 0, 0]} material={m.tail} />
        {[-1, 1].map((x) => (
          <Ell key={`f${x}`} s={[0.022, 0.015, 0.04]} position={[x * 0.04, 0.012, 0.03]} material={m.feet} low />
        ))}
        <group ref={head} position={[0, 0.36, 0.03]}>
          <Ell s={[0.09, 0.09, 0.09]} material={m.body} />
          <Ell s={[0.078, 0.072, 0.06]} position={[0, -0.01, 0.04]} material={m.face} />
          <mesh geometry={coneGeo} material={m.beak} scale={[0.028, 0.06, 0.03]} position={[0, -0.03, 0.095]} rotation={[Math.PI / 2 + 0.7, 0, 0]} castShadow />
          {[-1, 1].map((x) => (
            <group key={`e${x}`} position={[x * 0.058, 0.018, 0.055]} rotation={[0, x * 0.6, 0]}>
              <Ell s={[0.016, 0.016, 0.006]} material={m.ring} low />
              <Ell s={[0.011, 0.011, 0.008]} position={[0, 0, 0.003]} material={m.eye} low />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

/** Goldfish in a glass bowl: swims in a slow loop, tail fin sways. */
export function FishModel({ seed = 0, ...props }: AnimalProps) {
  const fish = useRef<THREE.Group>(null);
  const tailFin = useRef<THREE.Mesh>(null);
  const m = useMemo(
    () => ({
      fish: matte('#E8873F', 0.35),
      fin: new THREE.MeshPhysicalMaterial({ color: '#F2A660', roughness: 0.3, transparent: true, opacity: 0.85 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transmission: 0.9, thickness: 0.05, transparent: true, opacity: 0.35 }),
      water: new THREE.MeshPhysicalMaterial({ color: '#BFD8CF', roughness: 0.1, transparent: true, opacity: 0.35 }),
      pebble: matte('#CECEAE', 0.9),
      eye: eyeMaterial('#151515'),
    }),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.6 + seed;
    if (fish.current) {
      fish.current.position.set(Math.cos(t) * 0.12, 0.3 + Math.sin(t * 2) * 0.03, Math.sin(t) * 0.12);
      fish.current.rotation.y = -t;
    }
    if (tailFin.current) tailFin.current.rotation.y = Math.sin(clock.elapsedTime * 6) * 0.4;
  });
  return (
    <group {...props}>
      <mesh material={m.glass} position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.32, 40, 28, 0, Math.PI * 2, 0.35, Math.PI - 0.35]} />
      </mesh>
      <mesh material={m.water} position={[0, 0.26, 0]}>
        <sphereGeometry args={[0.3, 32, 20, 0, Math.PI * 2, 0.75, Math.PI - 0.75]} />
      </mesh>
      <Ell s={[0.22, 0.04, 0.22]} position={[0, 0.06, 0]} material={m.pebble} />
      <group ref={fish}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <Ell s={[0.05, 0.06, 0.1]} material={m.fish} />
          <Ell s={[0.012, 0.012, 0.006]} position={[0.035, 0.015, 0.06]} material={m.eye} low />
          <Ell s={[0.012, 0.012, 0.006]} position={[-0.035, 0.015, 0.06]} material={m.eye} low />
          <mesh ref={tailFin} position={[0, 0, -0.1]}>
            <Ell s={[0.008, 0.06, 0.06]} position={[0, 0, -0.04]} material={m.fin} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
