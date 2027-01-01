import { expect, test } from './app';

test('pesanan dari konfirmasi sampai diambil', async ({ app }) => {
  await app.page.clock.install();
  await app.page.goto('/pesanan');
  await expect(app.button('Semua 10')).toBeVisible();
  await app.text('A-07, Raka').click();
  await expect(app.text('Catatan: Sambal dipisah')).toBeVisible();
  await app.button('Konfirmasi pesanan').click();
  await expect(app.text('Menunggu pembeli membayar')).toBeVisible();
  // Pembayaran disimulasikan 10 detik setelah konfirmasi.
  await app.page.clock.fastForward(11_000);
  await expect(app.text('Sudah dibayar Rp34.000')).toBeVisible();
  await app.button('Mulai buat').click();
  await app.button('Sudah jadi').click();
  await app.button('Sudah diambil').click();
  await expect(app.button('Semua 9')).toBeVisible();
  await expect(app.text('A-07, Raka')).toBeHidden();
});

test('tolak pesanan dengan alasan', async ({ app }) => {
  await app.page.goto('/pesanan');
  await app.button('Tolak').click();
  await expect(app.text('Tolak pesanan A-07')).toBeVisible();
  await app.page.getByRole('radio', { name: 'Toko segera tutup' }).click();
  await app.button('Tolak pesanan').click();
  await expect(app.button('Semua 9')).toBeVisible();
  await expect(app.text('A-07, Raka')).toBeHidden();
});

test('pesanan yang tidak dikonfirmasi kedaluwarsa', async ({ app }) => {
  await app.page.clock.install();
  await app.page.goto('/pesanan');
  await expect(app.button('Baru 4')).toBeVisible();
  await app.page.clock.fastForward('05:00');
  await expect(app.button('Baru 0')).toBeVisible();
});

test('pesanan yang tidak diambil keluar dari daftar', async ({ app }) => {
  await app.page.goto('/pesanan/2');
  await app.button('Tidak diambil').click();
  await expect(app.button('Jadi 2')).toBeVisible();
});
