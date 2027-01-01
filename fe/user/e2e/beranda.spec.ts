import { expect, test } from './app';

test('menampilkan sapaan, toko buka, dan favorit', async ({ app }) => {
  await app.page.goto('/');
  await expect(app.text('Hai, Raka!')).toBeVisible();
  await expect(app.button('12 toko buka')).toBeVisible();
  await expect(app.button('2 favorit dekat')).toBeVisible();
  await expect(app.text('Geprek Bu Rini sedang buka, 55 m dari Anda')).toBeVisible();
});

test('kategori makanan membuka daftar yang sudah disaring', async ({ app }) => {
  await app.page.goto('/');
  await app.button('Gorengan').click();
  await expect(app.text('3 jajanan buka')).toBeVisible();
  await expect(app.field('Cari jajanan atau area')).toHaveValue('Gorengan');
  await expect(app.button(/^Batagor Mang Asep Keliling/)).toBeInViewport();
});

test('kartu Peta membuka peta tanpa filter dari kunjungan sebelumnya', async ({ app }) => {
  await app.page.goto('/');
  await app.button('Nasi').click();
  await expect(app.text('3 jajanan buka')).toBeVisible();
  await app.tab('Beranda').click();
  await app.button('Peta. Lihat yang buka').click();
  await expect(app.text('12 jajanan buka')).toBeVisible();
  await expect(app.button('Lihat daftar')).toBeVisible();
});

test('Lihat menu membuka halaman toko', async ({ app }) => {
  await app.page.goto('/');
  await app.button('Lihat menu').click();
  await expect(app.page).toHaveURL(/\/toko\/geprek$/);
  await expect(app.text('Ayam tepung, sambal bawang, nasi')).toBeVisible();
});

test('banner bisa digeser ke toko berikutnya', async ({ app }) => {
  await app.page.goto('/');
  await expect(app.text('Ayam geprek hangat, dekat sini')).toBeInViewport({ ratio: 1 });
  await expect(app.text('Es teh dingin buat sore ini')).not.toBeInViewport();
  await app.page.mouse.move(200, 150);
  await app.page.mouse.wheel(412, 0);
  await expect(app.text('Es teh dingin buat sore ini')).toBeInViewport({ ratio: 1 });
});
