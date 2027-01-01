import { expect, test } from './app.ts'

test('riwayat bisa disaring per tindakan', async ({ page }) => {
  await page.goto('/#/mitra/0')
  const events = page.getByRole('main').getByRole('listitem').filter({ has: page.getByRole('time') })
  await expect(events).toHaveCount(5)
  await page.getByLabel('Saring tindakan').selectOption('Disetujui')
  await expect(events).toHaveCount(2)
})

test('menangguhkan mitra wajib memakai alasan dan mengubah Dashboard', async ({ page }) => {
  await page.goto('/#/mitra/0')
  await page.getByRole('button', { name: 'Tangguhkan mitra' }).click()
  const dialog = page.getByRole('dialog')
  const submit = dialog.getByRole('button', { name: 'Tangguhkan mitra' })
  await expect(dialog.getByLabel('Alasan')).toBeFocused()
  await page.keyboard.type('   ')
  await expect(submit).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()

  await page.getByRole('button', { name: 'Tangguhkan mitra' }).click()
  await page.keyboard.type('Banyak laporan')
  await submit.click()
  await expect(page.getByText('Nadia: Banyak laporan')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tangguhkan mitra' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Ditangguhkan' })).toHaveText('Ditangguhkan 4')
})

test('ID yang tidak dikenal menampilkan Dashboard', async ({ page }) => {
  await page.goto('/#/mitra/999')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard')
})
