import { create } from 'zustand';
import { productById } from '../data/products';
import { readJSON, writeJSON } from '../utils/storage';
import { track } from '../utils/analytics';

const KEY = 'mw:wishlist:v1';

const restore = (): string[] => {
  const raw = readJSON<unknown>(KEY, []);
  return Array.isArray(raw) ? Array.from(new Set(raw.filter((id): id is string => typeof id === 'string' && Boolean(productById[id])))) : [];
};

interface WishlistState {
  ids: string[];
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
  has: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  ids: restore(),
  toggle: (id) => {
    const has = get().ids.includes(id);
    set({ ids: has ? get().ids.filter((x) => x !== id) : [...get().ids, id] });
    if (!has) track('add_to_wishlist', { item_id: id });
    return !has;
  },
  remove: (id) => set({ ids: get().ids.filter((x) => x !== id) }),
  has: (id) => get().ids.includes(id),
}));

useWishlistStore.subscribe((s) => writeJSON(KEY, s.ids));
