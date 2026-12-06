import type { PetCategory, ProductCategory } from '../types';

export const petCategories: PetCategory[] = [
  {
    id: 'pet-cats',
    slug: 'cats',
    name: 'Cats',
    shopLabel: 'Shop for Cats',
    description: 'Food, treats, litter, beds and toys for curious little hunters.',
    image: '/images/animals/cats.webp',
    displayOrder: 1,
    accentColor: '#E7C3A4',
    productCategories: ['food', 'treats', 'grooming', 'accessories', 'toys', 'litter-care'],
  },
  {
    id: 'pet-dogs',
    slug: 'dogs',
    name: 'Dogs',
    shopLabel: 'Shop for Dogs',
    description: 'Everyday meals, chews, collars and walk-time essentials.',
    image: '/images/animals/dogs.webp',
    displayOrder: 2,
    accentColor: '#E8D7B0',
    productCategories: ['food', 'treats', 'grooming', 'accessories', 'toys'],
  },
  {
    id: 'pet-birds',
    slug: 'birds',
    name: 'Birds',
    shopLabel: 'Shop for Birds',
    description: 'Seed mixes, feeders and perches for feathered friends.',
    image: '/images/animals/birds.webp',
    displayOrder: 3,
    accentColor: '#D4D9B3',
    productCategories: ['food', 'treats', 'accessories', 'toys'],
  },
  {
    id: 'pet-rabbits',
    slug: 'rabbits',
    name: 'Rabbits',
    shopLabel: 'Shop for Rabbits',
    description: 'Hay, pellets, bowls and cosy bedding for small pets.',
    image: '/images/animals/rabbits.webp',
    displayOrder: 4,
    accentColor: '#EADFCB',
    productCategories: ['food', 'accessories'],
  },
  {
    id: 'pet-fish',
    slug: 'fish',
    name: 'Fish',
    shopLabel: 'Shop for Fish',
    description: 'Flakes, pellets and calm little aquarium touches.',
    image: '/images/animals/fish.webp',
    displayOrder: 5,
    accentColor: '#D3DCCB',
    productCategories: ['food', 'accessories'],
  },
];

export const productCategories: ProductCategory[] = [
  { slug: 'food', name: 'Food' },
  { slug: 'treats', name: 'Treats' },
  { slug: 'grooming', name: 'Grooming' },
  { slug: 'accessories', name: 'Accessories' },
  { slug: 'toys', name: 'Toys' },
  { slug: 'litter-care', name: 'Litter & Care' },
];

export const petBySlug = Object.fromEntries(petCategories.map((p) => [p.slug, p])) as Record<
  PetCategory['slug'],
  PetCategory
>;
