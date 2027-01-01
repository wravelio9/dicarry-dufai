import { createStore } from '@/lib/store';
import { changeQty, type Cart } from './cart';

// Keranjang dipisah per toko, karena satu pesanan hanya untuk satu toko.
const carts = createStore<Record<string, Cart>>({});
const empty: Cart = {};

export const useCart = (shopId: string) => carts.useStore((s) => s[shopId] ?? empty);
export const addToCart = (shopId: string, itemId: string, by: number) =>
  carts.set({ ...carts.get(), [shopId]: changeQty(carts.get()[shopId] ?? empty, itemId, by) });
