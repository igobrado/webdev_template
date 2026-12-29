import { defineConfig } from '@playwright/test'

// Testovi rade protiv dev stacka u Playwright imageu (`make e2e`); traže `make seed`.
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  outputDir: '/tmp/e2e-results',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    // jezik sučelja admina prati preglednik
    locale: 'hr-HR',
  },
})
