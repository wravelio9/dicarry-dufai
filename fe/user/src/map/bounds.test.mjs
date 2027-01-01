import assert from 'node:assert/strict';
import { test } from 'node:test';

import { centerOn, clampView, fitScale } from './bounds.ts';
import { me, WORLD } from './world.ts';

const phone = { width: 400, height: 900 };
const covers = (v, s) => v.x <= 0 && v.y <= 0 && v.x + WORLD.width * v.scale >= s.width - 1e-6 && v.y + WORLD.height * v.scale >= s.height - 1e-6;

test('peta selalu menutup layar, sejauh apa pun digeser', () => {
  for (const screen of [phone, { width: 1400, height: 800 }])
    for (const d of [-9999, 0, 9999]) for (const scale of [0, 1]) assert.ok(covers(clampView({ x: d, y: d, scale }, screen), screen));
});

test('lokasi pembeli tepat di tengah', () => {
  const v = centerOn(me, 1, phone);
  assert.equal(v.x + me.x * v.scale, 200);
  assert.equal(v.y + me.y * v.scale, 405);
});

test('skala terkecil mengikuti sisi yang paling kurang', () => {
  assert.equal(fitScale(phone), 900 / 1300);
  assert.equal(fitScale({ width: 1400, height: 800 }), 1.4);
});
