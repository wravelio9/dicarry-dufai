import { menusNow } from '@/cashier/menus';
import { createStore } from '@/lib/store';
import { applyMovement, type Ingredient, type Mode } from './movement';
import { usageOf, type Recipe } from './pricing';

// Data dummy di memori, diganti tabel `ingredients` dan `recipes` saat BE tersambung.
const store = createStore<{ ingredients: Ingredient[]; /** Kunci: id menu. */ recipes: Record<string, Recipe> }>({
  ingredients: [
    { id: 'cabai', name: 'Cabai', unit: 'g', stock: 200, low: 500, avgCost: 45 },
    { id: 'ayam', name: 'Ayam potong', unit: 'g', stock: 2600, low: 1000, avgCost: 38 },
    { id: 'beras', name: 'Beras', unit: 'g', stock: 6400, low: 1000, avgCost: 14 },
    { id: 'minyak', name: 'Minyak goreng', unit: 'ml', stock: 2400, low: 500, avgCost: 18 },
    { id: 'telur', name: 'Telur', unit: 'pcs', stock: 24, low: 10, avgCost: 2200 },
    { id: 'tahu', name: 'Tahu', unit: 'pcs', stock: 40, low: 10, avgCost: 600 },
    { id: 'tepung', name: 'Tepung bumbu', unit: 'g', stock: 1900, low: 500, avgCost: 12 },
  ],
  recipes: {
    'ayam-geprek': {
      lines: [{ id: 'ayam', qty: 120 }, { id: 'minyak', qty: 30 }, { id: 'tepung', qty: 30 }, { id: 'beras', qty: 100 }, { id: 'cabai', qty: 20 }],
      packaging: 800, overhead: 440,
    },
    'geprek-telur': {
      lines: [{ id: 'telur', qty: 1 }, { id: 'minyak', qty: 20 }, { id: 'beras', qty: 100 }, { id: 'cabai', qty: 15 }],
      packaging: 800, overhead: 365,
    },
    'nasi-putih': { lines: [{ id: 'beras', qty: 100 }], packaging: 200, overhead: 100 },
  },
});

const setIngredients = (ingredients: Ingredient[]) => store.set({ ...store.get(), ingredients });

export const ingredientsNow = () => store.get().ingredients;
export const useIngredients = () => store.useStore((s) => s.ingredients);
export const useRecipes = () => store.useStore((s) => s.recipes);

export const menusUsing = (id: string) =>
  menusNow().filter((m) => store.get().recipes[m.id]?.lines.some((l) => l.id === id)).map((m) => m.name);
export const menusWithoutRecipe = () => menusNow().filter((m) => !store.get().recipes[m.id]).length;

export const moveStock = (id: string, mode: Mode, qty: number, cost: number) =>
  setIngredients(ingredientsNow().map((i) => (i.id === id ? applyMovement(i, mode, qty, cost) : i)));
export const addIngredient = (i: Pick<Ingredient, 'name' | 'unit' | 'low'>) =>
  setIngredients([...ingredientsNow(), { ...i, id: `bahan-${Date.now()}`, stock: 0, avgCost: 0 }]);

/** Bahan ikut keluar dari resep. Resep yang jadi kosong dianggap belum ada. */
export function removeIngredient(id: string) {
  const { ingredients, recipes } = store.get();
  const next = Object.entries(recipes).map(([menu, r]): [string, Recipe] => {
    const lines = r.lines.filter((l) => l.id !== id);
    return [menu, lines.length === r.lines.length ? r : { ...r, lines, missing: true }];
  });
  store.set({
    ingredients: ingredients.filter((i) => i.id !== id),
    recipes: Object.fromEntries(next.filter(([, r]) => r.lines.length > 0)),
  });
}

export function saveRecipe(menuId: string, { lines, packaging, overhead }: Recipe) {
  const { ingredients, recipes } = store.get();
  store.set({ ingredients, recipes: { ...recipes, [menuId]: { lines, packaging, overhead } } });
}

export function removeRecipe(menuId: string) {
  const { [menuId]: _, ...recipes } = store.get().recipes;
  store.set({ ...store.get(), recipes });
}

/** Kurangi stok sesuai resep; stok boleh minus (PRD M-06). Hasilnya fungsi untuk membatalkan. */
export function sell(sold: { id: string; qty: number }[]) {
  const usage = usageOf(sold, store.get().recipes);
  const shift = (sign: 1 | -1) =>
    setIngredients(ingredientsNow().map((i) => (usage[i.id] ? { ...i, stock: i.stock + sign * usage[i.id] } : i)));
  shift(-1);
  return () => shift(1);
}
