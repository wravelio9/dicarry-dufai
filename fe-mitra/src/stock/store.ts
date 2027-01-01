import { useSyncExternalStore } from 'react';

import { MENUS } from '@/cashier/menus';
import { applyMovement, type Ingredient, type Mode } from './movement';

// Data dummy di memori, diganti tabel `ingredients` dan `recipes` saat BE tersambung.
let ingredients: Ingredient[] = [
  { id: 'cabai', name: 'Cabai', unit: 'g', stock: 200, low: 500, avgCost: 45 },
  { id: 'ayam', name: 'Ayam potong', unit: 'g', stock: 2400, low: 1000, avgCost: 38 },
  { id: 'beras', name: 'Beras', unit: 'g', stock: 4400, low: 1000, avgCost: 14 },
  { id: 'minyak', name: 'Minyak goreng', unit: 'ml', stock: 2400, low: 500, avgCost: 18 },
  { id: 'telur', name: 'Telur', unit: 'pcs', stock: 24, low: 10, avgCost: 2200 },
  { id: 'tahu', name: 'Tahu', unit: 'pcs', stock: 40, low: 10, avgCost: 800 },
];

/** Menu -> bahan. Menu yang tidak ada di sini belum punya resep. */
const RECIPES: Record<string, string[]> = {
  'ayam-geprek': ['ayam', 'cabai', 'beras', 'minyak'],
  'geprek-telur': ['telur', 'cabai', 'beras'],
  'tahu-krispi': ['tahu', 'minyak'],
};

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => { listeners.delete(l); };
};
function set(next: Ingredient[]) {
  ingredients = next;
  listeners.forEach((l) => l());
}

export const ingredientsNow = () => ingredients;
export const useIngredients = () => useSyncExternalStore(subscribe, ingredientsNow, ingredientsNow);

export const menusUsing = (id: string) => MENUS.filter((m) => RECIPES[m.id]?.includes(id)).map((m) => m.name);
export const menusWithoutRecipe = () => MENUS.filter((m) => !RECIPES[m.id]).length;

export const moveStock = (id: string, mode: Mode, qty: number, cost: number) =>
  set(ingredients.map((i) => (i.id === id ? applyMovement(i, mode, qty, cost) : i)));
export const addIngredient = (i: Pick<Ingredient, 'name' | 'unit' | 'low'>) =>
  set([...ingredients, { ...i, id: `bahan-${Date.now()}`, stock: 0, avgCost: 0 }]);
export const removeIngredient = (id: string) => set(ingredients.filter((i) => i.id !== id));
