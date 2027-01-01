import { expect, test } from './app';

test('menambah dan mengurangi menu mengubah total', async ({ app }) => {
  await app.page.goto('/toko/geprek');
  await expect(app.text('Lokasi diperbarui 20 detik lalu')).toBeVisible();
  await expect(app.text('Bersertifikat halal')).toBeVisible();
  const order = app.page.getByRole('button', { name: 'Pesan', exact: true });
  await expect(order).toHaveCount(0);

  await app.button('Tambah Ayam geprek').click();
  await app.button('Tambah Ayam geprek').click();
  await app.button('Tambah Es teh').click();
  await expect(app.text('3 item')).toBeInViewport();
  await expect(app.text('Rp34.000')).toBeVisible();
  await expect(order).toBeInViewport({ ratio: 1 });

  await app.button('Kurangi Es teh').click();
  await expect(app.text('Rp30.000')).toBeVisible();
  await app.button('Kurangi Ayam geprek').click();
  await app.button('Kurangi Ayam geprek').click();
  await expect(order).toHaveCount(0);
  await expect(app.page.getByRole('button', { name: /^Kurangi/ })).toHaveCount(0);
});

test('favorit ikut dihitung di Beranda', async ({ app }) => {
  await app.page.goto('/');
  await app.button('Es Teh Senja, 57 m').click();
  await app.button('Tambah ke favorit').click();
  await expect(app.button('Hapus dari favorit')).toBeVisible();
  await app.button('Kembali').click();
  await expect(app.button('3 favorit dekat')).toBeVisible();
});

test('label toko di peta membuka halamannya', async ({ app }) => {
  await app.page.goto('/peta');
  await app.button('Bakso Pak Darmi, 87 m').click();
  await expect(app.text('Bakso urat')).toBeVisible();
});

test('toko tutup tidak bisa dipesan, dan toko tak dikenal kembali ke peta', async ({ app }) => {
  await app.page.goto('/toko/pecel');
  await expect(app.text('Toko sedang tutup. Menunya masih bisa dilihat.')).toBeVisible();
  await expect(app.page.getByRole('button', { name: /^Tambah Pecel/ })).toHaveCount(0);
  await app.page.goto('/toko/tidak-ada');
  await expect(app.button('Lihat daftar')).toBeVisible();
});
