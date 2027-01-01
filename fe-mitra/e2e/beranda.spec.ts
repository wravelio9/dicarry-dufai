import { expect, test } from './app';

test('toko awalnya tutup, lalu bisa dibuka dan ditutup', async ({ app }) => {
  await app.page.goto('/');
  await expect(app.text('Toko tutup')).toBeVisible();
  await app.button('Buka toko').click();
  await expect(app.text('Toko buka')).toBeVisible();
  await expect(app.text('4 pesanan baru masuk menunggu konfirmasi')).toBeVisible();
  await app.button('Tutup toko').click();
  await expect(app.text('Toko tutup')).toBeVisible();
  await expect(app.text('4 pesanan baru masuk menunggu konfirmasi')).toBeHidden();
});

test('konfirmasi di Pesanan mengurangi pesanan baru di Beranda', async ({ app }) => {
  await app.page.goto('/');
  await app.button('Buka toko').click();
  await app.tab('Pesanan').click();
  await app.button('Konfirmasi').click();
  await expect(app.button('Baru 3')).toBeVisible();
  await app.tab('Beranda').click();
  await expect(app.text('3 pesanan baru masuk menunggu konfirmasi')).toBeVisible();
});
