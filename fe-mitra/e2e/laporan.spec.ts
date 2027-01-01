import { expect, test } from './app';

test('laporan hari, bulan, dan tahun', async ({ app }) => {
  await app.page.goto('/laporan');
  for (const x of ['Selasa, 29 Des', 'Rp184.000', 'Naik 12%', 'Rp233.400', '16 sampai 24 ayam geprek']) await expect(app.text(x)).toBeVisible();
  await app.button('Bulan').click();
  for (const x of ['Desember 2026', 'Rp4.960.000', 'Naik 10%', 'Dibandingkan dengan November: Rp4.510.000']) await expect(app.text(x)).toBeVisible();
  await expect(app.text('Siapkan besok')).toBeHidden();
  await app.button('Tahun').click();
  for (const x of ['Rp45.470.000', 'Terbaik: Des', 'Laba per bulan, Januari sampai Desember']) await expect(app.text(x)).toBeVisible();
});

test('laba hari ini sama di Beranda dan Laporan', async ({ app }) => {
  await app.page.goto('/');
  await expect(app.text('Rp184.000')).toBeVisible();
  await expect(app.text('Naik 12%')).toBeVisible();
});

test('Google Sheets: pengaturan, putus, dan sambung lagi', async ({ app }) => {
  await app.page.goto('/laporan');
  await app.button('Google Sheets').click();
  await expect(app.text('489.000')).toBeVisible();
  const auto = app.page.getByRole('switch', { name: 'Kirim otomatis' });
  await expect(auto).toBeChecked();
  await auto.click();
  await expect(auto).not.toBeChecked();
  await app.button('Putuskan sambungan').click();
  await expect(app.text('Belum tersambung')).toBeVisible();
  await expect(app.text('Isi terakhir')).toBeHidden();
  await app.button('Sambungkan Google Sheets').click();
  await expect(app.text('Tersambung')).toBeVisible();
});

test('Tanya AI menjawab dengan sumber, dan jujur jika data tidak ada', async ({ app }) => {
  await app.page.goto('/laporan');
  await app.button('Tanya AI').click();
  await app.button('Minggu ini paling laku apa?').click();
  await expect(app.text('118 porsi terjual')).toBeVisible();
  await expect(app.text('Sheets, 23 sampai 29 Des')).toBeVisible();
  await app.button('Desember lebih untung dari November?').click();
  await expect(app.text('Ya. Laba Desember Rp4.960.000, naik Rp450.000 dari November.')).toBeVisible();
  await app.button('Hari paling ramai?').click();
  await expect(app.text('Sabtu paling ramai minggu ini, omzetnya Rp489.000.')).toBeVisible();
  await app.field('Tulis pertanyaan').fill('Berapa gaji karyawan?');
  await app.button('Kirim pertanyaan').click();
  await expect(app.text('Data untuk pertanyaan itu belum ada. Coba salah satu contoh di bawah.')).toBeVisible();
  await app.button('Tanya lewat suara').click();
  await expect(app.text('Tanya lewat suara belum tersedia. Tulis dulu pertanyaannya.')).toBeVisible();
  await app.button('Kembali').click();
  await expect(app.text('Laba perkiraan')).toBeVisible();
});

test('nota: jumlah yang ragu wajib diisi sebelum disimpan', async ({ app }) => {
  await app.page.goto('/');
  await app.button('Foto nota').click();
  await expect(app.text('Periksa jumlahnya')).toBeVisible();
  await expect(app.button('Simpan 4 bahan')).toBeDisabled();
  await app.field('Jumlah Cabai').fill('600');
  await app.button('Ubah jumlah Telur').click();
  await app.field('Jumlah Telur').fill('12');
  await app.button('Simpan 4 bahan').click();
  for (const x of ['800 g', '4.600 g', '11.400 g', '36 buah']) await expect(app.text(x)).toBeVisible();
});

test('suara: penjualan mengurangi dan pembelian menambah stok', async ({ app }) => {
  await app.page.goto('/');
  await app.button('Bicara').click();
  await expect(app.text('Rp75.000')).toBeVisible();
  await expect(app.button('Simpan 2 catatan')).toBeDisabled();
  await app.field('Jumlah Cabai').fill('500');
  await app.button('Simpan 2 catatan').click();
  // Cabai 200 - 5 x 20 + 500, ayam 2.600 - 5 x 120.
  await expect(app.text('600 g')).toBeVisible();
  await expect(app.text('2.000 g')).toBeVisible();
});

test('bahan yang sudah dihapus tidak ikut disimpan dari nota', async ({ app }) => {
  await app.page.goto('/stok');
  await app.button('Hapus Cabai').click();
  await app.button('Hapus cabai').click();
  await app.tab('Beranda').click();
  await app.button('Foto nota').click();
  await expect(app.text('Tidak ada di stok, tidak ikut disimpan')).toBeVisible();
  await app.button('Simpan 3 bahan').click();
  await expect(app.text('34 buah')).toBeVisible();
});
