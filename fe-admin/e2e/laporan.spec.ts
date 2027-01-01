import { expect, test } from './app.ts'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Laporan mitra' }).click()
})

test('kartu laporan sesuai mockup', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Laporan mitra' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('article')).toHaveCount(3)
  const expected = [
    ['Martabak Mila', '3 pembeli melapor, 1 hari lalu', 'Baru', 'Hubungi mitra', 'Tangguhkan mitra'],
    ['Kue Cubit Kiki', '1 pembeli melapor, 1 hari lalu', 'Baru', 'Tutup laporan', 'Hubungi mitra'],
    ['Bakso Pak Darmi', '2 pembeli melapor, 3 hari lalu', 'Diproses', 'Cek dokumen', 'Selesaikan'],
  ]
  for (const [name, ...texts] of expected) {
    const card = page.getByRole('article', { name })
    for (const text of texts) await expect(card.getByText(text, { exact: true }).first()).toBeVisible()
  }
})

test('menghubungi mitra memindahkan laporan ke Diproses', async ({ page }) => {
  const card = page.getByRole('article', { name: 'Kue Cubit Kiki' })
  await card.getByRole('button', { name: 'Hubungi mitra' }).click()
  const dialog = page.getByRole('dialog', { name: 'Hubungi Kue Cubit Kiki' })
  await expect(dialog.getByLabel('Pesan untuk mitra')).toBeFocused()
  await expect(dialog.getByRole('button', { name: 'Hubungi mitra' })).toBeDisabled()
  await page.keyboard.type('Mohon samakan harga')
  await dialog.getByRole('button', { name: 'Hubungi mitra' }).click()
  await expect(card.getByText('Diproses', { exact: true })).toBeVisible()
  await expect(card.getByRole('button', { name: 'Selesaikan' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Laporan mitra' })).toHaveText('Laporan mitra1')
  await page.goto('/#/mitra/2')
  await expect(page.getByText('Nadia: Mohon samakan harga')).toBeVisible()
})

test('menangguhkan dari laporan mengubah status mitra dan Dashboard', async ({ page }) => {
  await page.getByRole('article', { name: 'Martabak Mila' }).getByRole('button', { name: 'Tangguhkan mitra' }).click()
  await page.keyboard.type('Tiga pesanan tidak dilayani')
  await page.getByRole('dialog').getByRole('button', { name: 'Tangguhkan mitra' }).click()
  await expect(page.getByRole('article')).toHaveCount(2)
  await expect(page.getByRole('status')).toHaveText('Martabak Mila ditangguhkan.')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.getByRole('button', { name: 'Ditangguhkan' })).toHaveText('Ditangguhkan 4')
  await expect(page.getByRole('definition').nth(3)).toHaveText('1')
})

test('cek dokumen membuka detail mitra', async ({ page }) => {
  await page.getByRole('link', { name: 'Cek dokumen' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bakso Pak Darmi')
})

test('batal tidak mengubah apa pun, dan semua laporan bisa ditutup', async ({ page }) => {
  await page.getByRole('button', { name: 'Tutup laporan' }).click()
  await page.keyboard.type('Salah')
  await page.getByRole('button', { name: 'Batal' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('article')).toHaveCount(3)

  const actions = [['Kue Cubit Kiki', 'Tutup laporan'], ['Martabak Mila', 'Tangguhkan mitra'], ['Bakso Pak Darmi', 'Selesaikan']]
  for (const [name, action] of actions) {
    await page.getByRole('article', { name }).getByRole('button', { name: action }).click()
    await expect(page.getByRole('dialog').getByRole('textbox')).toHaveValue('')
    await page.keyboard.type('Sudah ditangani')
    await page.getByRole('dialog').getByRole('button', { name: action }).click()
    await expect(page.getByRole('article', { name })).toHaveCount(0)
  }
  await expect(page.getByText('Tidak ada laporan yang perlu ditangani.')).toBeVisible()
})
