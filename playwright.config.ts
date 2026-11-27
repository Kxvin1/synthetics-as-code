import { defineConfig, devices } from '@playwright/test'

// For running the Playwright tests on your own machine with `npx playwright test`.
// When they run as checks, the `playwrightConfig` block in checkly.config.ts applies instead.
export default defineConfig({
  testDir: './src/playwright',
  timeout: 60_000,
  use: {
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
  },
  reporter: [['list']],
})
