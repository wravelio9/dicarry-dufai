import type { MenuItem } from '@/shops/menus';

/** Jumlah per id menu. Menu yang tidak dipesan tidak punya isi. */
export type Cart = Record<string, number>;

export function changeQty(cart: Cart, id: string, by: number): Cart {
  const { [id]: now = 0, ...rest } = cart;
  const qty = now + by;
  return qty > 0 ? { ...rest, [id]: qty } : rest;
}

export function summary(cart: Cart, menu: MenuItem[]) {
  let count = 0, total = 0;
  for (const m of menu) {
    const qty = cart[m.id] ?? 0;
    count += qty;
    total += qty * m.price;
  }
  return { count, total };
}
