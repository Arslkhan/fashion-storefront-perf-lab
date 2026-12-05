import { defineConfig, devices } from '@playwright/test'

const PORT = 3300
const CI = !!process.env.CI

/**
 * Runs against the production build (`pnpm build` first) in `optimized` mode, together with the
 * mock API. Locally it drives the installed Chrome; in CI it uses Playwright's bundled Chromium.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    ...(CI ? {} : { channel: 'chrome' }),
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: /.*\.mobile\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], channel: CI ? undefined : 'chrome' },
    },
    {
      name: 'mobile',
      testMatch: /.*\.mobile\.spec\.ts/,
      use: { ...devices['Pixel 7'], channel: CI ? undefined : 'chrome' },
    },
  ],
  webServer: {
    command: `node ../../tooling/perf/scripts/serve.mjs optimized ${PORT} 4300`,
    url: `http://localhost:${PORT}/en`,
    reuseExistingServer: !CI,
    timeout: 120_000,
    stdout: 'ignore',
  },
})
