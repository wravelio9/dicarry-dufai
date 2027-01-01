import { createStore } from '@/lib/store';
import { shops } from './data';

const favorites = createStore<string[]>(shops.filter((s) => s.favorite).map((s) => s.id));

export const useFavorites = () => favorites.useStore((ids) => ids);
export function toggleFavorite(id: string) {
  const ids = favorites.get();
  favorites.set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
}
