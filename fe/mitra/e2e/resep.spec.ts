import { expect, test } from './app';

test.beforeEach(async ({ app }) => {
  await app.page.goto('/stok');
  await app.button('Menu dan resep').click();
});

test('buat resep baru sampai HPP dan harga tersimpan', async ({ app }) => {
  await app.button('Buat resep Tahu krispi').click();
  await expect(app.button('Simpan resep')).toBeDisabled();
  await app.button('Tambah bahan').click();
  await app.field('Cari bahan').fill('ta');
  await expect(app.text('Cabai')).toBeHidden();
  await app.page.getByRole('checkbox', { name: 'Tahu' }).click();
  await app.field('Cari bahan').fill('');
  for (const name of ['Minyak goreng', 'Tepung bumbu', 'Cabai']) await app.page.getByRole('checkbox', { name }).click();
  await app.button('Pakai 4 bahan').click();

  await app.field('Jumlah Tahu').fill('5');
  await app.field('Jumlah Minyak goreng').fill('40');
  await app.field('Jumlah Tepung bumbu').fill('25');
  await app.button('Tambah Tepung bumbu').click();
  await app.field('Kemasan').fill('500');
  await app.field('Biaya produksi').fill('195');
  await expect(app.text('Rp5.000')).toBeVisible();

  await app.button('Bantu harga').click();
  for (const price of ['Rp7.500', 'Rp8.500', 'Rp10.000']) await expect(app.text(price)).toBeVisible();
  await expect(app.text('Kenapa Rp8.500?')).toBeVisible();
  await app.button('Pakai Rp8.500').click();
  await expect(app.text('Dijual Rp8.500 setelah disimpan')).toBeVisible();
  await app.button('Simpan resep').click();
  await expect(app.text('4 bahan, dijual Rp8.500')).toBeVisible();

  await app.tab('Beranda').click();
  await expect(app.text('1 menu belum punya resep')).toBeVisible();
  await app.tab('Kasir').click();
  await expect(app.button('Tahu krispi, Rp8.500')).toBeVisible();
});

test('kembali tanpa menyimpan tidak mengubah resep', async ({ app }) => {
  await app.button('Ubah resep Geprek telur').click();
  await expect(app.text('Rp5.800')).toBeVisible();
  await app.button('Tambah Telur').click();
  await expect(app.text('Rp8.000')).toBeVisible();
  await app.button('Kembali').click();
  await expect(app.text('4 bahan, dijual Rp12.000')).toBeVisible();
  await expect(app.text('Rp5.800')).toBeVisible();
});

test('harga yang sudah di atas target tidak disarankan turun', async ({ app }) => {
  await app.button('Ubah resep Geprek telur').click();
  await app.button('Bantu harga').click();
  await expect(app.text('Harga sekarang sudah cukup')).toBeVisible();
  await expect(app.button('Tetap Rp12.000')).toBeVisible();
  await app.button('Atur harga sendiri').click();
  await app.field('Harga jual').fill('5000');
  await expect(app.text('rugi Rp800')).toBeVisible();
  await app.field('Harga jual').fill('13000');
  await app.button('Pakai Rp13.000').click();
  await app.button('Simpan perubahan').click();
  await expect(app.text('4 bahan, dijual Rp13.000')).toBeVisible();
});

test('hapus resep, menu tetap dijual', async ({ app }) => {
  await app.button('Ubah resep Geprek telur').click();
  await app.button('Hapus resep Geprek telur').click();
  await app.button('Tidak jadi').click();
  await app.button('Hapus resep Geprek telur').click();
  await app.button('Hapus resep').click();
  await expect(app.button('Buat resep Geprek telur')).toBeVisible();
  await app.tab('Kasir').click();
  await expect(app.button('Geprek telur, Rp12.000')).toBeVisible();
});

test('bahan baru dari pilih bahan tidak menghilangkan isian', async ({ app }) => {
  await app.button('Resep baru').click();
  await app.field('Kemasan').fill('300');
  await app.button('Tambah bahan').click();
  await app.page.getByRole('checkbox', { name: 'Beras' }).click();
  await app.button('Bahan belum ada di daftar').click();
  await app.field('Nama bahan').fill('Teh');
  await app.button('Simpan bahan').click();
  await app.page.getByRole('checkbox', { name: 'Teh' }).click();
  await app.button('Pakai 2 bahan').click();
  await expect(app.field('Kemasan')).toHaveValue('Rp300');
  // Teh belum pernah dibeli, jadi HPP belum bisa dipakai untuk menentukan harga.
  await expect(app.text('HPP belum lengkap')).toBeVisible();
  await expect(app.button('Bantu harga')).toBeDisabled();
});

test('ganti menu membawa isian resep baru', async ({ app }) => {
  await app.button('Buat resep Es teh').click();
  await app.field('Kemasan').fill('300');
  await app.button('Ganti').click();
  await app.button('Tahu krispi').click();
  await expect(app.text('Dijual Rp8.000')).toBeVisible();
  await expect(app.field('Kemasan')).toHaveValue('Rp300');
});

test('menghapus bahan menandai resepnya belum lengkap', async ({ app }) => {
  await app.button('Bahan').click();
  await app.button('Hapus Cabai').click();
  await app.button('Hapus cabai').click();
  await app.button('Menu dan resep').click();
  await expect(app.text('HPP belum lengkap')).toBeVisible();
  await app.button('Ubah resep Ayam geprek').click();
  await expect(app.text('Ada bahan resep ini yang sudah dihapus dari stok. Cek lagi sebelum disimpan.')).toBeVisible();
});

test('penjualan di kasir mengurangi stok, batal mengembalikannya', async ({ app }) => {
  await app.button('Bahan').click();
  await app.tab('Kasir').click();
  await app.button(/^Ayam geprek/).click();
  await app.button(/^Ayam geprek/).click();
  await app.button('Bayar Rp30.000').click();
  await app.button('Lanjut').click();
  await app.button('Pembayaran sudah masuk').click();
  await app.button('Batalkan penjualan ini').click();
  await app.tab('Stok').click();
  await expect(app.text('200 g')).toBeVisible();
  await app.tab('Kasir').click();
  await app.button('Bayar Rp30.000').click();
  await app.button('Lanjut').click();
  await app.button('Pembayaran sudah masuk').click();
  await app.button('Transaksi baru').click();
  await app.tab('Stok').click();
  await expect(app.text('160 g')).toBeVisible();
  await expect(app.text('2.360 g')).toBeVisible();
});

test('pesanan yang diambil mengurangi stok', async ({ app }) => {
  await app.button('Bahan').click();
  await app.tab('Pesanan').click();
  await app.text('A-02, Arif').click();
  await app.button('Sudah diambil').click();
  await app.tab('Stok').click();
  await expect(app.text('180 g')).toBeVisible();
});
