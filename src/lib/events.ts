import { getApi } from '../api'
import type { EventStep } from '../shared/rules'

const SID = 'mmv:sid'

export function sessionId(): string {
  try {
    let id = localStorage.getItem(SID)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(SID, id)
    }
    return id
  } catch {
    return 'anonymous'
  }
}

/** Fire and forget. Never blocks the UI and swallows every error. No personal data. */
export function logEvent(step: EventStep): void {
  try {
    void getApi().logEvent(sessionId(), step).catch(() => undefined)
  } catch {
    /* ignore */
  }
}
