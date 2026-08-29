// Privacy-Safe Analytics Abstraction
// STRICT RULE: Only static product event names are logged. Private text content is NEVER captured.

import { api } from '../api';

export function trackEvent(eventName) {
  if (!eventName || typeof eventName !== 'string') return;
  try {
    api.post('/analytics/event', { event_name: eventName }).catch(() => {});
  } catch (err) {
    // Fail silently so analytics never interrupt user experience
  }
}
