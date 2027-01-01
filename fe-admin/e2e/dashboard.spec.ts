import { expect, test } from './app.ts'

test.beforeEach(({ page }) => page.goto('/'))

test('filter, jenis, dan pencarian digabung, lalu bisa dihapus', async ({ page }) => {
  const showing = page.getByRole('status')
  await expect(showing).toHaveText('Menampilkan 7 dari 152 mitra')
  await page.getByRole('button', { name: 'Ditolak' }).click()
  await expect(showing).toHaveText('Menampilkan 7 dari 14 mitra')
  await page.getByLabel('Saring jenis').selectOption('Booth')
  await expect(showing).toHaveText('Menampilkan 4 dari 4 mitra')
  await page.getByLabel('Cari mitra').fill('zzz')
  await expect(page.getByText('Tidak ada mitra yang cocok.')).toBeVisible()
  await page.getByRole('button', { name: 'Hapus filter' }).click()
  await expect(showing).toHaveText('Menampilkan 7 dari 152 mitra')
})

test('halaman berikutnya berhenti di akhir daftar', async ({ page }) => {
  await page.getByRole('button', { name: 'Ditolak' }).click()
  await expect(page.getByRole('button', { name: 'Sebelumnya' })).toBeDisabled()
  await page.getByRole('button', { name: 'Berikutnya' }).click()
  await expect(page.getByRole('button', { name: 'Berikutnya' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Sebelumnya' })).toBeEnabled()
})

test('filter dan halaman tetap setelah kembali dari detail', async ({ page }) => {
  await page.getByRole('button', { name: 'Ditolak' }).click()
  await page.getByRole('button', { name: 'Berikutnya' }).click()
  await page.getByRole('link', { name: 'Lihat Soto Teh Lilis' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Soto Teh Lilis')
  await page.goBack()
  await expect(page.getByRole('link', { name: 'Lihat Soto Teh Lilis' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ditolak' })).toHaveAttribute('aria-pressed', 'true')
})
