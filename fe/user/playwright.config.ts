import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:8083';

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
    command: 'npx expo start --port 8083',
    url,
    timeout: 120_000,
    reuseExistingServer: true,
  },
});
