import { test as base, expect, type Page } from '@playwright/test';

/** Halaman sebelumnya tetap ada di DOM, jadi semua pencarian dibatasi ke yang terlihat. */
function screen(page: Page) {
  return {
    page,
    text: (text: string | RegExp) => page.getByText(text, { exact: true }).filter({ visible: true }).first(),
    /** Tombol yang berpindah halaman menjadi link di web. */
    button: (name: string | RegExp) => page.getByRole('button', { name, exact: true }).or(page.getByRole('link', { name, exact: true })).filter({ visible: true }).first(),
    field: (label: string) => page.getByLabel(label, { exact: true }).filter({ visible: true }),
    tab: (name: string) => page.getByRole('tab', { name }),
  };
}

export const test = base.extend<{ app: ReturnType<typeof screen> }>({
  app: async ({ page }, run) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await run(screen(page));
    expect(errors, 'error JavaScript di halaman').toEqual([]);
  },
});

export { expect };
