import type { BaseUnit } from './units';

export type Ingredient = {
  id: string;
  name: string;
  unit: BaseUnit;
  /** Dalam satuan dasar: g, ml, atau buah. */
  stock: number;
  /** Ingatkan jika stok sama atau di bawah angka ini. */
  low?: number;
  /** Rupiah per satuan dasar. */
  avgCost: number;
};

export type Mode = 'buy' | 'waste' | 'count';

export function stockAfter(stock: number, mode: Mode, qty: number) {
  return mode === 'buy' ? stock + qty : mode === 'waste' ? stock - qty : qty;
}

/** Biaya rata-rata mengikuti PRD bagian 5: stok minus dianggap nol. */
export function applyMovement(i: Ingredient, mode: Mode, qty: number, cost: number): Ingredient {
  const stock = stockAfter(i.stock, mode, qty);
  if (mode !== 'buy') return { ...i, stock };
  const before = Math.max(0, i.stock);
  return { ...i, stock, avgCost: (before * i.avgCost + cost) / (before + qty) };
}

export const isLow = (i: Ingredient) => i.low !== undefined && i.stock <= i.low;
