import { AlertEscalationBuilder, CheckGroupV2, Frequency, RetryStrategyBuilder } from 'checkly/constructs'
import { emailAlert } from './utils/alert-channels'

/**
 * Group 1: every Playwright test in src/playwright/.
 * A new *.spec.ts file dropped in that folder becomes a check in this group on the next deploy.
 */
export const playwrightGroup = new CheckGroupV2('playwright-checks', {
  name: 'Playwright checks',
  activated: true,
  browserChecks: {
    testMatch: 'playwright/**/*.spec.ts',
    frequency: Frequency.EVERY_10M,
  },
  alertChannels: [emailAlert],
  // Email after one failed run. A run fails if either location still fails after its retries.
  alertEscalationPolicy: AlertEscalationBuilder.runBasedEscalation(1),
  // Retry twice, 30 seconds apart, in the same location, so a one-off blip does not
  // send an email, and a problem that only shows in one region (like the EU consent
  // banner) is confirmed there instead of passing somewhere else.
  retryStrategy: RetryStrategyBuilder.fixedStrategy({
    baseBackoffSeconds: 30,
    maxRetries: 2,
    sameRegion: true,
  }),
  // Every run checks the US and the EU at the same time, so both versions of the shop are tested every 10 minutes.
  runParallel: true,
})
