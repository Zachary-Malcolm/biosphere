import { defineConfig } from '@playwright/test';

// Uses the locally installed Microsoft Edge (channel: 'msedge') so no browser download is needed.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: true,
  // CI renders WebGL in software; parallel 3D tests starve each other on a 2-core runner.
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5311',
    channel: process.env.PW_CHANNEL ?? 'msedge',
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:5311',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
