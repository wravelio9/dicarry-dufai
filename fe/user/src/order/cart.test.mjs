import assert from 'node:assert/strict';
import { test } from 'node:test';

import { shops } from '../shops/data.ts';
import { menus } from '../shops/menus.ts';
import { changeQty, summary } from './cart.ts';

test('total menghitung jumlah kali harga', () => {
  let cart = {};
  for (const id of ['ayam', 'ayam', 'teh']) cart = changeQty(cart, id, 1);
  assert.deepEqual(summary(cart, menus.geprek), { count: 3, total: 34000 });
});

test('jumlah nol menghapus menu dan tidak pernah minus', () => {
  const cart = changeQty({ ayam: 1 }, 'ayam', -1);
  assert.deepEqual(cart, {});
  assert.deepEqual(changeQty(cart, 'ayam', -1), {});
});

test('setiap toko punya menu, dan harga termurahnya sama dengan "mulai Rp"', () => {
  for (const s of shops) {
    assert.equal(Math.min(...menus[s.id].map((m) => m.price)), s.priceFrom, s.id);
    assert.equal(new Set(menus[s.id].map((m) => m.id)).size, menus[s.id].length, s.id);
  }
});
