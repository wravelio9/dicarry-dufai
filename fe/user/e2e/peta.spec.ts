import { expect, test } from './app';

test('daftar bisa dibuka, ditutup, dan ditarik', async ({ app }) => {
  await app.page.goto('/peta');
  const geprek = app.button(/^Geprek Bu Rini Keliling, mulai Rp4\.000 4,7 dari 128 ulasan/);
  await expect(geprek).toBeHidden();
  await app.button('Lihat daftar').click();
  await expect(geprek).toBeInViewport();
  await app.button('Tutup daftar').click();
  await expect(geprek).toBeHidden();

  const title = app.text('12 jajanan buka');
  await app.page.waitForTimeout(500); // lembar selesai turun
  const box = (await title.boundingBox())!;
  await app.page.mouse.move(box.x + 20, box.y + 10);
  await app.page.mouse.down();
  await app.page.mouse.move(box.x + 20, box.y - 400, { steps: 50 }); // langkah kecil: mouse di web harus mulai bergerak di dalam lembar
  await app.page.mouse.up();
  await expect(app.button('Tutup daftar')).toBeVisible();
  await expect(geprek).toBeInViewport();
});

test('memilih toko di daftar membuka halamannya, lalu kembali ke toko itu di peta', async ({ app }) => {
  await app.page.goto('/peta');
  await app.button('Lihat daftar').click();
  await app.button(/^Dapur Mbah Ninik Warung/).click();
  await expect(app.text('Nasi rames')).toBeVisible();
  await app.button('Kembali').click();
  await expect(app.button('Lihat daftar')).toBeVisible();
  const label = app.button('Dapur Mbah Ninik, 256 m');
  await expect(label).toHaveAttribute('aria-selected', 'true');
  await expect(label).toBeInViewport({ ratio: 1 });
});

test('pencarian kosong memberi jalan keluar', async ({ app }) => {
  await app.page.goto('/peta');
  await app.field('Cari jajanan atau area').fill('sushi');
  await expect(app.text('0 jajanan buka')).toBeVisible();
  await app.button('Hapus filter').click();
  await expect(app.text('12 jajanan buka')).toBeVisible();
});

test('filter buka, jarak, harga, dan jenis penjual', async ({ app }) => {
  await app.page.goto('/peta');
  await app.button('Buka').click();
  await expect(app.text('14 jajanan')).toBeVisible();
  await app.button('< 1 km').click();
  await expect(app.text('13 jajanan')).toBeVisible();
  await app.button('Buka').click();
  await app.button('Harga').click();
  await app.page.getByRole('radio', { name: 'Sampai Rp5.000' }).click();
  await expect(app.text('3 jajanan buka')).toBeVisible();
  await app.button('Filter').click();
  await app.page.getByRole('radio', { name: 'Booth' }).click();
  await expect(app.text('1 jajanan buka')).toBeVisible();
  await expect(app.button('Geprek Bu Rini, 55 m')).toBeHidden();
});

test('peta bisa digeser, lalu kembali ke lokasi saya', async ({ app }) => {
  await app.page.goto('/peta');
  const label = app.button('Geprek Bu Rini, 55 m');
  await expect(label).toBeVisible();
  await app.page.waitForTimeout(1100); // animasi pembuka
  const start = (await label.boundingBox())!;
  await app.page.mouse.move(120, 420);
  await app.page.mouse.down();
  await app.page.mouse.move(220, 480, { steps: 6 });
  await app.page.waitForTimeout(120);
  await app.page.mouse.up();
  await expect.poll(async () => (await label.boundingBox())!.x - start.x).toBeGreaterThan(80);
  await app.button('Ke lokasi saya').click();
  await expect.poll(async () => Math.abs((await label.boundingBox())!.x - start.x)).toBeLessThan(2);
  await app.button('Perkecil peta').click();
  await expect(app.button('Perbesar peta')).toBeVisible();
});
