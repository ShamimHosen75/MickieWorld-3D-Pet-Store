// Core domain types for MickieWorld. Money is always stored in integer minor units (poisha, 1 BDT = 100).

export type PetSlug = 'cats' | 'dogs' | 'birds' | 'rabbits' | 'fish';

export type ProductCategorySlug = 'food' | 'treats' | 'grooming' | 'accessories' | 'toys' | 'litter-care';

/** Procedural 3D model kinds that exist in src/three/products. Used for thumbnails, viewers and the world. */
export type ProductModelKind =
  | 'bag'
  | 'pouch'
  | 'can'
  | 'tube'
  | 'bottle'
  | 'bowl'
  | 'post'
  | 'bed'
  | 'wand'
  | 'rope'
  | 'collar'
  | 'harness'
  | 'brush'
  | 'tub'
  | 'perch'
  | 'jar';

export interface PetCategory {
  id: string;
  slug: PetSlug;
  name: string;
  shopLabel: string;
  description: string;
  image: string;
  modelPath?: string;
  displayOrder: number;
  accentColor: string;
  productCategories: ProductCategorySlug[];
}

export interface ProductCategory {
  slug: ProductCategorySlug;
  name: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  weight?: string;
  size?: string;
  color?: string;
  /** Selling price in minor units. */
  price: number;
  /** Regular price in minor units — only set when an approved discount exists. */
  regularPrice?: number;
  available: boolean;
  stockQuantity?: number;
}

export interface ProductModelConfig {
  kind: ProductModelKind;
  /** Primary package / object colour. */
  color: string;
  /** Secondary label / accent colour. */
  accent: string;
  /** Short label printed on packaging. */
  label?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  pet: PetSlug;
  category: ProductCategorySlug;
  /** Human-readable sub type, e.g. "Dry cat food". */
  type: string;
  shortDescription: string;
  description: string;
  images: string[];
  model: ProductModelConfig;
  /** True when the product is offered in the interactive 3D viewer. */
  viewer3d: boolean;
  currency: 'BDT';
  variants: ProductVariant[];
  featured: boolean;
  tags: string[];
  /** Only filled from verified manufacturer information. Empty = not supplied. */
  ingredients?: string;
  feedingInstructions?: string;
  allergens?: string;
  /** Essentials builder slot this product can fill. */
  bundleSlot?: BundleSlot;
  /** ISO date when real catalogue data supplies it. */
  addedAt?: string;
  /** Demonstration data flag. */
  demo: boolean;
}

export type BundleSlot = 'food' | 'treats' | 'bowl' | 'toy' | 'grooming' | 'accessory';

export interface CartBundleInfo {
  bundleId: string;
  pet: PetSlug;
  name: string;
}

export interface CartItem {
  /** productId::variantId(::bundleId) */
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  pet: PetSlug;
  quantity: number;
  unitPrice: number;
  image: string;
  bundle?: CartBundleInfo;
}

export interface DeliveryZone {
  id: string;
  name: string;
  /** Delivery charge in minor units, or null when it must be confirmed by the seller. */
  charge: number | null;
}

export interface StoreConfig {
  brandName: string;
  domain: string;
  tagline: string;
  slogan: string;
  logo: string;
  icon: string;
  favicon: string;
  currency: { code: 'BDT'; symbol: string; locale: string };
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  businessHours: string | null;
  social: { label: string; url: string | null }[];
  deliveryZones: DeliveryZone[];
  orderingNote: string;
  maxQuantityPerLine: number;
}

export type SortKey = 'featured' | 'name-asc' | 'price-asc' | 'price-desc';

export interface ProductFilters {
  query: string;
  pets: PetSlug[];
  categories: ProductCategorySlug[];
  brands: string[];
  sizes: string[];
  minPrice: number | null;
  maxPrice: number | null;
  inStockOnly: boolean;
  sort: SortKey;
}

export type ChapterId = 'arrival' | 'companions' | 'collection' | 'philosophy' | 'world';

export interface CameraKeyframe {
  chapter: ChapterId;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  /** Normalised scroll progress (0–1) at which this keyframe is fully reached. */
  at: number;
}
