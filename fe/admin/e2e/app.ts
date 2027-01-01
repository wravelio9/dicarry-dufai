import { test as base, expect } from '@playwright/test'

/** Jam dikunci supaya "1 hari lalu" tetap sama, dan error di console menggagalkan tes. */
export const test = base.extend({
  page: async ({ page }, run) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.clock.setFixedTime('2026-12-30T21:00:00+07:00')
    await run(page)
    expect(errors, 'error di console').toEqual([])
  },
})

export { expect }
