import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

import { POMODORO, elapsed, lengthsOf, phaseLength, roundInSet, type ActiveTimer } from './timer'

/**
 * Local notifications for the focus timer: one when the focus part of a round
 * ends and one when the break after it ends, so a student in another app (or
 * with the phone locked) still knows. Scheduled again on every start, pause,
 * resume and stop; nothing is sent from a server.
 */

/** This build can show timer alerts (the web build can't, see notify.web.ts). */
export const alertsSupported = true

const CHANNEL = 'focus-timer'
const IDS = { focusEnd: 'spdash-focus-end', breakEnd: 'spdash-break-end' }

// Show the alert even while the app is open (Focus mode may be hidden behind another tab).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    // On Android, no sound also means no pop-down alert.
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

let channelReady: Promise<unknown> | null = null
function ensureChannel() {
  if (Platform.OS !== 'android') return Promise.resolve()
  channelReady ??= Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Focus timer',
    description: 'When a focus round or a break ends',
    // Exported via `export *` from a types file, which eslint-plugin-import can't follow; tsc checks it.
    // eslint-disable-next-line import/namespace
    importance: Notifications.AndroidImportance.HIGH,
  })
  return channelReady
}

/**
 * Ask once for permission to notify (Android 13+ shows a prompt only after a
 * channel exists). Resolves true when notifications can be shown.
 */
export async function ensureNotifyPermission(): Promise<boolean> {
  try {
    await ensureChannel()
    const current = await Notifications.getPermissionsAsync()
    if (current.granted) return true
    if (!current.canAskAgain) return false
    return (await Notifications.requestPermissionsAsync()).granted
  } catch {
    return false
  }
}

export async function cancelTimerAlerts() {
  await Promise.all(Object.values(IDS).map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})))
}

/** Replace any scheduled alerts with ones for this timer (none unless a Pomodoro is running). */
export async function scheduleTimerAlerts(t: ActiveTimer | null, now: number) {
  await cancelTimerAlerts()
  if (!t || t.mode !== 'pomodoro' || t.status !== 'running') return
  try {
    await ensureChannel()
    const lengths = lengthsOf(t)
    const left = phaseLength(t.phase, lengths) - elapsed(t, now)
    const at = (ms: number) => ({
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(now + Math.max(1000, ms)),
      channelId: CHANNEL,
    })
    const round = roundInSet(t.round)
    if (t.phase === 'focus') {
      const longBreak = t.round % POMODORO.roundsPerSet === 0
      const breakMin = longBreak ? lengths.long : lengths.short
      await Notifications.scheduleNotificationAsync({
        identifier: IDS.focusEnd,
        content: {
          title: `Round ${round} done · ${lengths.focus} min of ${t.subject}`,
          body: `Take a ${breakMin} min break. Stand up, drink some water.`,
        },
        trigger: at(left),
      })
      await Notifications.scheduleNotificationAsync({
        identifier: IDS.breakEnd,
        content: { title: 'Break over', body: `Open SPdash to start round ${roundInSet(t.round + 1)} of ${t.subject}.` },
        trigger: at(left + breakMin * 60_000),
      })
    } else {
      await Notifications.scheduleNotificationAsync({
        identifier: IDS.breakEnd,
        content: { title: 'Break over', body: `Open SPdash to start round ${roundInSet(t.round + 1)} of ${t.subject}.` },
        trigger: at(left),
      })
    }
  } catch {
    // Alerts are a help, not a requirement: the timer itself keeps the right time.
  }
}
