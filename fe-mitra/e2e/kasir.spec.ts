import { expect, test } from './app';

test('penjualan dari pilih menu sampai transaksi baru', async ({ app }) => {
  await app.page.goto('/kasir');
  await expect(app.text('Belum ada transaksi')).toBeVisible();
  await app.button(/^Ayam geprek/).click();
  await app.button(/^Ayam geprek/).click();
  await app.button(/^Geprek telur/).click();
  await app.button(/^Es teh/).click();
  await app.button('Bayar Rp46.000').click();
  await expect(app.text('Tunjukkan ke pembeli')).toBeVisible();
  await app.button('Pembayaran sudah masuk').click();
  await expect(app.text('Penjualan dicatat')).toBeVisible();
  await app.button('Transaksi baru').click();
  await expect(app.text('Belum ada transaksi')).toBeVisible();
});

test('batal dan ubah transaksi tidak menghilangkan isinya', async ({ app }) => {
  await app.page.goto('/kasir');
  await app.button(/^Es teh/).click();
  await app.button('Tambah Es teh').click();
  const pay = app.button(/^Bayar Rp/);
  const label = await pay.innerText();
  await pay.click();
  await app.button('Ubah transaksi').click();
  await expect(pay).toHaveText(label);
  await pay.click();
  await app.button('Pembayaran sudah masuk').click();
  await app.button('Batalkan penjualan ini').click();
  await expect(pay).toHaveText(label);
  await app.button('Hapus semua').click();
  await expect(app.text('Belum ada transaksi')).toBeVisible();
});
