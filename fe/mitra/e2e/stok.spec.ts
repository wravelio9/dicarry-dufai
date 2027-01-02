import { expect, test } from './app';

test('beli bahan menambah stok dan menghapus tanda hampir habis', async ({ app }) => {
  await app.page.goto('/stok');
  await expect(app.text('Hampir habis')).toBeVisible();
  await app.field('Tambah stok Cabai').click();
  await expect(app.text('Rp45 per gram')).toBeVisible();
  await app.page.getByLabel(/^500 gram/).click();
  for (const key of ['3', '5', '0']) await app.button(key).click();
  await expect(app.text('550 g')).toBeVisible();
  await app.button('Simpan 350 gram').click();
  await expect(app.text('550 g')).toBeVisible();
  await expect(app.text('Hampir habis')).toBeHidden();
});

test('bahan terbuang tidak boleh melebihi stok', async ({ app }) => {
  await app.page.goto('/stok');
  await app.field('Tambah stok Cabai').click();
  await app.button('Terbuang').click();
  await expect(app.button('Simpan stok')).toBeDisabled();
});

test('tambah bahan baru, nama yang sama ditolak', async ({ app }) => {
  await app.page.goto('/stok');
  await app.button('Bahan baru').click();
  await expect(app.field('Nama bahan')).not.toBeFocused();
  await app.field('Nama bahan').fill('tahu');
  await expect(app.text('tahu sudah ada di stok.')).toBeVisible();
  await expect(app.button('Simpan bahan')).toBeDisabled();
  await app.field('Nama bahan').fill('Timun');
  await app.page.getByRole('radio', { name: /Buah atau butir/ }).click();
  await app.button('Simpan bahan').click();
  await expect(app.text('Timun')).toBeVisible();
  await expect(app.text('0 buah')).toBeVisible();
});

test('hapus bahan meminta konfirmasi', async ({ app }) => {
  await app.page.goto('/stok');
  await app.button('Hapus Cabai').click();
  await app.button('Tidak jadi').click();
  await expect(app.text('Cabai')).toBeVisible();
  await app.button('Hapus Cabai').click();
  await app.button('Hapus cabai').click();
  await expect(app.text('Cabai')).toBeHidden();
  await app.tab('Beranda').click();
  await expect(app.text('2 menu belum punya resep')).toBeVisible();
});
