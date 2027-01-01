import type { Ingredient } from './movement';

export type Recipe = {
  /** Pemakaian per porsi, dalam satuan dasar bahan. */
  lines: { id: string; qty: number }[];
  packaging: number;
  overhead: number;
  /** Ada bahan yang dihapus dari stok sejak resep terakhir disimpan. */
  missing?: boolean;
};

/** HPP per porsi (PRD bagian 5), dibulatkan sekali di akhir. Belum lengkap jika ada bahan tanpa biaya. */
export function costOf(recipe: Recipe, ingredients: Ingredient[]) {
  const costs = recipe.lines.map((l) => l.qty * (ingredients.find((i) => i.id === l.id)?.avgCost ?? 0));
  return {
    hpp: Math.round(costs.reduce((sum, c) => sum + c, 0) + recipe.packaging + recipe.overhead),
    complete: !recipe.missing && costs.length > 0 && costs.every((c) => c > 0),
  };
}

/** HPP / (1 - margin), dibulatkan ke atas ke kelipatan Rp500. Margin dalam persen bulat supaya tidak ada galat desimal. */
export const suggestPrice = (hpp: number, margin: number) => Math.ceil((hpp * 100) / ((100 - margin) * 500)) * 500;

/** Bahan yang terpakai untuk sejumlah menu terjual. Menu tanpa resep tidak memakai apa-apa. */
export function usageOf(sold: { id: string; qty: number }[], recipes: Record<string, Recipe>) {
  const usage: Record<string, number> = {};
  for (const menu of sold) {
    for (const l of recipes[menu.id]?.lines ?? []) usage[l.id] = (usage[l.id] ?? 0) + l.qty * menu.qty;
  }
  return usage;
}
