// Jalankan: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { applyMovement, isLow, stockAfter } from './movement.ts';

const cabai = { id: 'c', name: 'Cabai', unit: 'g', stock: 200, low: 500, avgCost: 60 };

test('beli menambah stok dan merata-ratakan biaya', () => {
  const after = applyMovement(cabai, 'buy', 300, 12000);
  assert.equal(after.stock, 500);
  assert.equal(after.avgCost, (200 * 60 + 12000) / 500);
});

test('stok minus dianggap nol saat menghitung biaya', () => {
  const after = applyMovement({ ...cabai, stock: -100 }, 'buy', 500, 20000);
  assert.equal(after.stock, 400);
  assert.equal(after.avgCost, 40);
});

test('terbuang dan hitung ulang tidak mengubah biaya', () => {
  assert.deepEqual(applyMovement(cabai, 'waste', 50, 0), { ...cabai, stock: 150 });
  assert.deepEqual(applyMovement(cabai, 'count', 0, 0), { ...cabai, stock: 0 });
  assert.equal(stockAfter(200, 'waste', 250), -50);
});

test('peringatan stok tepat di batas, dan tidak ada tanpa batas', () => {
  assert.equal(isLow({ ...cabai, stock: 500 }), true);
  assert.equal(isLow({ ...cabai, stock: 501 }), false);
  assert.equal(isLow({ ...cabai, stock: 0, low: undefined }), false);
});
