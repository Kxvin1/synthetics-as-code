import { defineConfig } from 'checkly'

/**
 * Project settings for the Checkly CLI.
 * The checks themselves are defined in src/*.check.ts.
 */
export default defineConfig({
  projectName: 'Synthetics as code',
  logicalId: 'synthetics-as-code',
  repoUrl: 'https://github.com/kxvin1/synthetics-as-code',
  checks: {
    // Every file ending in .check.ts under src/ is loaded on test and deploy.
    checkMatch: 'src/**/*.check.ts',
    // The Checkly runtime: Node.js 24 and Playwright 1.58.2, the same Playwright version as package.json.
    runtimeId: '2026.04',
    // Run from the US and from the EU. The EU run is the one that sees the shop's GDPR consent banner.
    // The Playwright group runs both at once; the API group takes turns (see each group's file).
    locations: ['us-east-1', 'eu-central-1'],
    tags: ['synthetics-as-code'],
    // Applies to the Playwright checks when they run in Checkly.
    playwrightConfig: {
      timeout: 60_000,
      use: {
        viewport: { width: 1280, height: 720 },
      },
    },
  },
  cli: {
    // Where `npx checkly test` runs the checks.
    runLocation: 'eu-central-1',
    reporters: ['list'],
  },
})
