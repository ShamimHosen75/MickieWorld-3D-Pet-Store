import type { PetSlug } from '../types';

export type Species = 'cat' | 'dog' | 'bird' | 'rabbit' | 'fish';

export interface AnimalConfig {
  id: string;
  species: Species;
  variant?: string;
  name: string;
  /** Optional licensed rigged GLB (public/models/animals/...). Empty → sculpted procedural model. */
  modelPath?: string;
  idleClip?: string;
  thumbnail: string;
  position: [number, number, number];
  rotationY: number;
  scale: number;
  petCategory: PetSlug;
  /** Short story shown in the Companions hotspot card. */
  blurb: string;
  /** Height above the podium where the HTML hotspot is anchored. */
  hotspotY: number;
  podium?: { radius: number; height: number; color: 'clay' | 'sage' | 'cream'; pillar?: boolean };
  /** Chapter this animal is introduced in. */
  zone: 'arrival' | 'companions' | 'philosophy';
  interactive: boolean;
  attribution: string;
}

const SCULPTED = 'Original procedural sculpt (MickieWorld, this repository) — no third-party asset';

/** World placements. The corridor runs along -Z; see docs/SCENE_BREAKDOWN.md for the floor plan. */
export const animals: AnimalConfig[] = [
  {
    id: 'hero-cat',
    species: 'cat',
    name: 'Mickie',
    thumbnail: '/images/animals/cats.webp',
    position: [1.55, 0.62, 1.4],
    rotationY: -0.35,
    scale: 1.3,
    petCategory: 'cats',
    blurb: 'The little host of MickieWorld. Curious, gentle and always first to say hello.',
    hotspotY: 1.5,
    podium: { radius: 1.05, height: 0.62, color: 'clay' },
    zone: 'arrival',
    interactive: true,
    attribution: SCULPTED,
  },
  {
    id: 'companion-dog',
    species: 'dog',
    name: 'Biscuit',
    thumbnail: '/images/animals/dogs.webp',
    position: [-0.2, 0.5, -7.3],
    rotationY: 0.2,
    scale: 0.9,
    petCategory: 'dogs',
    blurb: 'Loyal walk-time partner and enthusiastic fan of every single visitor.',
    hotspotY: 1.25,
    podium: { radius: 0.75, height: 0.5, color: 'sage' },
    zone: 'companions',
    interactive: true,
    attribution: SCULPTED,
  },
  {
    id: 'companion-cat',
    species: 'cat',
    variant: 'grey',
    name: 'Pepper',
    thumbnail: '/images/animals/cats.webp',
    position: [2.1, 0.75, -6.3],
    rotationY: -0.45,
    scale: 0.82,
    petCategory: 'cats',
    blurb: 'A calm British-shorthair-style soul who prefers sunbeams and soft beds.',
    hotspotY: 1.3,
    podium: { radius: 0.72, height: 0.75, color: 'sage' },
    zone: 'companions',
    interactive: true,
    attribution: SCULPTED,
  },
  {
    id: 'companion-rabbit',
    species: 'rabbit',
    name: 'Cotton',
    thumbnail: '/images/animals/rabbits.webp',
    position: [0.85, 0.38, -4.3],
    rotationY: -0.15,
    scale: 1.05,
    petCategory: 'rabbits',
    blurb: 'Soft, quiet and always nibbling something green.',
    hotspotY: 1.05,
    podium: { radius: 0.62, height: 0.38, color: 'clay' },
    zone: 'companions',
    interactive: true,
    attribution: SCULPTED,
  },
  {
    id: 'companion-bird',
    species: 'bird',
    name: 'Kiwi',
    thumbnail: '/images/animals/birds.webp',
    position: [3.3, 1.25, -8.6],
    rotationY: -0.6,
    scale: 1.35,
    petCategory: 'birds',
    blurb: 'A chatty little budgie who narrates everything that happens in the gallery.',
    hotspotY: 1.0,
    podium: { radius: 0.32, height: 1.25, color: 'cream', pillar: true },
    zone: 'companions',
    interactive: true,
    attribution: SCULPTED,
  },
  {
    id: 'philosophy-cat',
    species: 'cat',
    name: 'Mickie',
    thumbnail: '/images/animals/cats.webp',
    position: [1.9, 0.86, -22.2],
    rotationY: -0.25,
    scale: 1.05,
    petCategory: 'cats',
    blurb: 'Taking a well-earned rest on the sunny steps.',
    hotspotY: 1.4,
    zone: 'philosophy',
    interactive: false,
    attribution: SCULPTED,
  },
];

export const companionAnimals = animals.filter((a) => a.zone === 'companions');
