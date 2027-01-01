// Uji terhadap Supabase lokal yang sedang berjalan: `npm run test:functions`.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';

const { API_URL, PUBLISHABLE_KEY } = process.env;
const RINI = 'b0000000-0000-4000-8000-000000000001';

const post = (path, body, token) =>
  fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });
const login = async (email) =>
  (await (await post('/auth/v1/token?grant_type=password', { email, password: 'geprek123' })).json()).access_token;
const setStatus = (body, token) => post('/functions/v1/merchant-status', body, token);

const rini = await login('rini@contoh.test');
const asep = await login('asep@contoh.test');
const isOpen = async () => (await (await post('/rest/v1/rpc/my_merchant_home', {}, rini)).json()).merchant.is_open;

after(() => setStatus({ merchant_id: RINI, is_open: false }, rini));

test('pemilik membuka lalu menutup toko', async () => {
  for (const open of [true, false]) {
    const res = await setStatus({ merchant_id: RINI, is_open: open }, rini);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { id: RINI, is_open: open });
    assert.equal(await isOpen(), open);
  }
});

test('pemilik toko lain ditolak dan status tidak berubah', async () => {
  const res = await setStatus({ merchant_id: RINI, is_open: true }, asep);
  assert.equal(res.status, 403);
  assert.equal(await isOpen(), false);
});

test('tanpa login ditolak', async () => {
  assert.equal((await setStatus({ merchant_id: RINI, is_open: true })).status, 401);
});

test('input tidak valid ditolak', async () => {
  for (const body of [{ merchant_id: 'x', is_open: true }, { merchant_id: RINI, is_open: 'true' }, null]) {
    assert.equal((await setStatus(body, rini)).status, 400);
  }
});
