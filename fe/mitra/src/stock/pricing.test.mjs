// Jalankan: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { costOf, suggestPrice, usageOf } from './pricing.ts';

const bahan = (id, avgCost) => ({ id, name: id, unit: 'g', stock: 0, avgCost });
const stok = [bahan('tahu', 600), bahan('minyak', 18), bahan('tepung', 12), bahan('cabai', 45), bahan('baru', 0)];
const tahuKrispi = {
  lines: [{ id: 'tahu', qty: 5 }, { id: 'minyak', qty: 40 }, { id: 'tepung', qty: 30 }, { id: 'cabai', qty: 5 }],
  packaging: 500, overhead: 195,
};

test('HPP sesuai mockup R21', () => {
  assert.deepEqual(costOf(tahuKrispi, stok), { hpp: 5000, complete: true });
});

test('HPP belum lengkap jika bahan tanpa biaya, dihapus, atau kosong', () => {
  const dengan = (id) => ({ ...tahuKrispi, lines: [...tahuKrispi.lines, { id, qty: 1 }] });
  assert.equal(costOf(dengan('baru'), stok).complete, false);
  assert.equal(costOf(dengan('tidak-ada'), stok).complete, false);
  assert.equal(costOf({ ...tahuKrispi, missing: true }, stok).complete, false);
  assert.equal(costOf({ ...tahuKrispi, lines: [] }, stok).complete, false);
});

test('saran harga sesuai PRD dan mockup R25', () => {
  assert.equal(suggestPrice(9000, 40), 15000);
  assert.deepEqual([30, 40, 50].map((m) => suggestPrice(5000, m)), [7500, 8500, 10000]);
});

test('pemakaian bahan dijumlahkan antar menu', () => {
  const recipes = { a: tahuKrispi, b: { lines: [{ id: 'cabai', qty: 20 }], packaging: 0, overhead: 0 } };
  const usage = usageOf([{ id: 'a', qty: 2 }, { id: 'b', qty: 1 }, { id: 'tanpa-resep', qty: 9 }], recipes);
  assert.deepEqual(usage, { tahu: 10, minyak: 80, tepung: 60, cabai: 30 });
});
