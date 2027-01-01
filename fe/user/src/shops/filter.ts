import type { Shop, ShopKind } from './data';

export type Filters = { query: string; openOnly: boolean; near: boolean; maxPrice: number | null; kind: ShopKind | null };

export const noFilters: Filters = { query: '', openOnly: true, near: false, maxPrice: null, kind: null };

export function filterShops(shops: Shop[], f: Filters) {
  const words = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  return shops.filter((s) => {
    const text = [s.name, s.area, ...s.foods].join(' ').toLowerCase();
    return (!f.openOnly || s.open)
      && (!f.near || s.distance < 1000)
      && (f.maxPrice === null || s.priceFrom <= f.maxPrice)
      && (f.kind === null || s.kind === f.kind)
      && words.every((w) => text.includes(w));
  });
}
