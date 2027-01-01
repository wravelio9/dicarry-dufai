import { expect, test } from './app.ts'

test.beforeEach(({ page }) => page.goto('/#/persetujuan'))

test('menyetujui butuh semua centang dan alasan, lalu lanjut ke profil', async ({ page }) => {
  await page.getByRole('button', { name: /Batagor Mang Asep/ }).click()
  const approve = page.getByRole('button', { name: 'Setujui dan pasang label halal' })
  await expect(approve).toBeDisabled()
  for (const box of await page.getByRole('checkbox').all()) await box.check()
  await expect(approve).toBeDisabled()
  await page.getByLabel(/Alasan keputusan/).fill('Nomor dan nama cocok.')
  await approve.click()
  await expect(page.getByRole('status')).toHaveText('Sertifikat halal Batagor Mang Asep disetujui.')
  await expect(page.getByRole('button', { name: 'Setujui profil' })).toBeDisabled()
  await expect(page.getByRole('heading', { level: 2 })).toBeFocused()
})

test('menolak dokumen mencatat alasan di riwayat mitra', async ({ page }) => {
  await page.getByRole('button', { name: /Geprek Bu Rini/ }).click()
  await page.getByRole('button', { name: 'Tolak', exact: true }).click()
  await page.getByRole('radio', { name: 'Nomor tidak ditemukan' }).check()
  await page.getByLabel('Catatan untuk mitra').fill('Mohon cek lagi')
  await page.getByRole('button', { name: 'Tolak dokumen' }).click()
  await expect(page.getByRole('link', { name: 'Persetujuan' })).toHaveText('Persetujuan7')
  await page.goto('/#/mitra/0')
  await expect(page.getByText('Nadia: Nomor tidak ditemukan. Mohon cek lagi')).toBeVisible()
})

test('antrean bisa dicari dan foto bisa diperbesar', async ({ page }) => {
  await page.getByRole('searchbox').fill('geprek')
  await expect(page.getByRole('list', { name: 'Antrean pemeriksaan' }).getByRole('listitem')).toHaveCount(1)
  await page.getByRole('button', { name: 'Perbesar' }).click()
  await expect(page.getByRole('dialog', { name: 'Foto PIRT' })).toBeVisible()
  await page.getByRole('button', { name: 'Tutup' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('antrean habis setelah semuanya diputuskan', async ({ page }) => {
  // Tanpa animasi supaya sebelas keputusan berjalan cepat.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // Delapan mitra, tiga di antaranya punya dokumen dan profil.
  for (let i = 0; i < 11; i++) {
    await page.getByRole('button', { name: 'Tolak', exact: true }).click()
    await page.getByRole('button', { name: /^Tolak (dokumen|profil)$/ }).click()
  }
  await expect(page.getByText('Tidak ada yang perlu diperiksa.')).toBeVisible()
})
