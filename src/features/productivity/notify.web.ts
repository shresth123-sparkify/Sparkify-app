import type { ActiveTimer } from './timer'

/** The web build has no timer alerts; the page still shows the time. Same API as notify.ts. */

/** No alerts here by design, so there is nothing to warn the student about. */
export const alertsSupported = false

export async function ensureNotifyPermission(): Promise<boolean> {
  return false
}

export async function cancelTimerAlerts() {}

export async function scheduleTimerAlerts(_t: ActiveTimer | null, _now: number) {}
