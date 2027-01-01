import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:8082';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Pixel 7'],
    baseURL: url,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx expo start --port 8082',
    url,
    timeout: 120_000,
    // URL kosong mengalahkan .env.local, jadi tes selalu memakai data dummy.
    env: { EXPO_PUBLIC_SUPABASE_URL: '' },
  },
});
