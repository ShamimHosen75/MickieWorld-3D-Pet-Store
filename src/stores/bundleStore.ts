import { create } from 'zustand';
import type { BundleSlot, PetSlug } from '../types';
import { productById, products } from '../data/products';
import { getVariant } from '../utils/pricing';

export interface BundleLine {
  productId: string;
  variantId: string;
  quantity: number;
}

export const bundlePets: PetSlug[] = ['cats', 'dogs', 'birds', 'rabbits'];
export const bundleSlots: { slot: BundleSlot; label: string }[] = [
  { slot: 'food', label: 'Food' },
  { slot: 'treats', label: 'Treats' },
  { slot: 'bowl', label: 'Feeding bowl' },
  { slot: 'toy', label: 'Toy' },
  { slot: 'grooming', label: 'Grooming' },
  { slot: 'accessory', label: 'Accessory' },
];

/** Products that may fill a slot for a pet. Grooming tools are shared between cats and dogs only. */
export function optionsFor(pet: PetSlug, slot: BundleSlot) {
  return products.filter((p) => {
    if (p.bundleSlot !== slot) return false;
    if (!p.variants.some((v) => v.available)) return false;
    if (p.pet === pet) return true;
    return slot === 'grooming' && p.id === 'pet-grooming-shampoo' && (pet === 'cats' || pet === 'dogs');
  });
}

interface BundleState {
  pet: PetSlug;
  lines: Partial<Record<BundleSlot, BundleLine>>;
  setPet: (pet: PetSlug) => void;
  choose: (slot: BundleSlot, productId: string | null) => void;
  setVariant: (slot: BundleSlot, variantId: string) => void;
  setQuantity: (slot: BundleSlot, quantity: number) => void;
  reset: () => void;
}

export const useBundleStore = create<BundleState>((set, get) => ({
  pet: 'cats',
  lines: {},
  // Changing pet clears the selection — products are only suggested for the selected species.
  setPet: (pet) => set({ pet, lines: {} }),
  choose: (slot, productId) => {
    const lines = { ...get().lines };
    if (!productId) delete lines[slot];
    else {
      const product = productById[productId];
      if (!product) return;
      lines[slot] = { productId, variantId: getVariant(product).id, quantity: 1 };
    }
    set({ lines });
  },
  setVariant: (slot, variantId) => {
    const line = get().lines[slot];
    if (!line) return;
    const v = productById[line.productId]?.variants.find((x) => x.id === variantId);
    if (!v?.available) return;
    set({ lines: { ...get().lines, [slot]: { ...line, variantId } } });
  },
  setQuantity: (slot, quantity) => {
    const line = get().lines[slot];
    if (!line) return;
    set({ lines: { ...get().lines, [slot]: { ...line, quantity: Math.max(1, Math.min(20, Math.floor(quantity))) } } });
  },
  reset: () => set({ lines: {} }),
}));

export function bundleLinesArray(lines: BundleState['lines']) {
  return bundleSlots.flatMap(({ slot }) => {
    const l = lines[slot];
    if (!l) return [];
    const product = productById[l.productId];
    const variant = product && getVariant(product, l.variantId);
    return product && variant ? [{ slot, line: l, product, variant, unitPrice: variant.price }] : [];
  });
}
