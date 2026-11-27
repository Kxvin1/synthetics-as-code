import { EmailAlertChannel } from 'checkly/constructs'

// Change this address to send alerts somewhere else. Both check groups use this channel.
export const ALERT_EMAIL = 'raccoon@checklyhq.com'

export const emailAlert = new EmailAlertChannel('email-alert', {
  address: ALERT_EMAIL,
  sendFailure: true, // a check failed
  sendRecovery: true, // the same check is passing again
  sendDegraded: false, // slow but passing: no email
})
