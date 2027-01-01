import assert from 'node:assert/strict';
import { test } from 'node:test';

import { shops } from './data.ts';
import { filterShops, noFilters } from './filter.ts';

const ids = (patch) => filterShops(shops, { ...noFilters, ...patch }).map((s) => s.id);

test('awalnya hanya toko buka, urut dari yang terdekat', () => {
  const found = filterShops(shops, noFilters);
  assert.equal(found.length, 12);
  assert.ok(found.every((s, i) => s.open && (i === 0 || s.distance >= found[i - 1].distance)));
});

test('pencarian cocok dengan nama, makanan, dan area tanpa peduli huruf besar', () => {
  assert.deepEqual(ids({ query: '  BAKSO ' }), ['bakso']);
  assert.deepEqual(ids({ query: 'gorengan' }), ['martabak', 'batagor', 'tahu']);
  assert.deepEqual(ids({ query: 'palmerah minuman' }), ['buah']);
});

test('harga termasuk batasnya dan filter bisa digabung', () => {
  assert.deepEqual(ids({ maxPrice: 5000 }), ['geprek', 'esteh', 'tahu']);
  assert.deepEqual(ids({ maxPrice: 5000, kind: 'Booth' }), ['esteh']);
});

test('di bawah 1 km membuang toko yang jauh', () => {
  assert.ok(ids({ openOnly: false }).includes('bakwan'));
  assert.ok(!ids({ openOnly: false, near: true }).includes('bakwan'));
});
