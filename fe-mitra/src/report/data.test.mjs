// Jalankan: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as d from './data.ts';

const sum = (list) => list.reduce((a, b) => a + b, 0);

test('laba harian, bulanan, dan tahunan cocok dengan rinciannya', () => {
  assert.equal(d.profitOf(d.TODAY), 184000);
  assert.equal(d.DAYS.at(-1).profit, d.profitOf(d.TODAY));
  assert.equal(d.DAYS.at(-1).revenue, d.TODAY.revenue);
  assert.equal(d.profitOf(d.MONTH), 4960000);
  assert.equal(sum(d.WEEK_PROFITS), d.profitOf(d.MONTH));
  assert.equal(d.MONTH_PROFITS.at(-1), d.profitOf(d.MONTH));
  assert.equal(d.profitOf(d.YEAR), 45470000);
  assert.equal(sum(d.MONTH_PROFITS), d.profitOf(d.YEAR));
});
