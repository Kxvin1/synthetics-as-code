import * as path from 'path'
import { AlertEscalationBuilder, CheckGroupV2, Frequency, RetryStrategyBuilder } from 'checkly/constructs'
import { emailAlert } from './utils/alert-channels'
import { createApiChecks, loadUsers } from './utils/create-api-checks'

/**
 * Group 2: one API check per user in src/data/users.json.
 * Add, change or remove a user in that file, and the next deploy does the same to the checks.
 */
export const apiGroup = new CheckGroupV2('api-checks', {
  name: 'API checks',
  activated: true,
  frequency: Frequency.EVERY_5M,
  alertChannels: [emailAlert],
  alertEscalationPolicy: AlertEscalationBuilder.runBasedEscalation(1),
  // Up to 2 retries, waiting 10 then 20 seconds, from a different location. That covers
  // a slow first call while the API's host wakes up.
  retryStrategy: RetryStrategyBuilder.linearStrategy({
    baseBackoffSeconds: 10,
    maxRetries: 2,
    sameRegion: false,
  }),
  runParallel: false,
})

createApiChecks(loadUsers(path.join(__dirname, 'data', 'users.json')), apiGroup)
