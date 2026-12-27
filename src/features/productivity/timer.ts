/**
 * The focus timer as plain data, so it keeps the right time while the app is
 * in the background: nothing counts down in memory; the time shown is worked
 * out from when the current run started.
 */

export type TimerMode = 'pomodoro' | 'stopwatch'
export type Phase = 'focus' | 'short' | 'long'

/** Default Pomodoro lengths in minutes. A long break follows every `roundsPerSet`th focus. */
export const POMODORO = { focus: 25, short: 5, long: 15, roundsPerSet: 4 }

/** A student's own Pomodoro lengths (minutes), set in the timer block. */
export type Lengths = { focus: number; short: number; long: number }
export const DEFAULT_LENGTHS: Lengths = { focus: POMODORO.focus, short: POMODORO.short, long: POMODORO.long }

/** Choices offered for each length. */
export const LENGTH_CHOICES: { [K in keyof Lengths]: number[] } = {
  focus: [15, 20, 25, 30, 40, 50],
  short: [3, 5, 10],
  long: [10, 15, 20, 30],
}

export type ActiveTimer = {
  status: 'running' | 'paused'
  mode: TimerMode
  phase: Phase
  /** Which focus round this is, from 1 */
  round: number
  subject: string
  /** When the current run was started or resumed (ms); null while paused */
  runningSince: number | null
  /** Time already spent in this phase before `runningSince` (ms) */
  banked: number
  /** Lengths fixed when the session started (older saved timers lack it: defaults) */
  lengths?: Lengths
}

export type TimerState = { status: 'idle' } | ActiveTimer

/** A finished stretch of focus, ready to save. */
export type FinishedFocus = { startedAt: number; subject: string; minutes: number }

const MIN = 60_000

/** Length of a phase (ms) for this session's lengths. */
export function phaseLength(phase: Phase, lengths: Lengths = DEFAULT_LENGTHS): number {
  return lengths[phase] * MIN
}

export function lengthsOf(t: ActiveTimer): Lengths {
  return t.lengths ?? DEFAULT_LENGTHS
}

export function elapsed(t: ActiveTimer, now: number): number {
  return t.banked + (t.runningSince === null ? 0 : now - t.runningSince)
}

/** Time left in a Pomodoro phase, or time so far on the stopwatch (ms). */
export function shownTime(t: ActiveTimer, now: number): number {
  return t.mode === 'stopwatch' ? elapsed(t, now) : Math.max(0, phaseLength(t.phase, lengthsOf(t)) - elapsed(t, now))
}

export function start(mode: TimerMode, subject: string, now: number, lengths: Lengths = DEFAULT_LENGTHS): ActiveTimer {
  return { status: 'running', mode, phase: 'focus', round: 1, subject, runningSince: now, banked: 0, lengths }
}

export function pause(t: ActiveTimer, now: number): ActiveTimer {
  return { ...t, status: 'paused', runningSince: null, banked: elapsed(t, now) }
}

export function resume(t: ActiveTimer, now: number): ActiveTimer {
  return { ...t, status: 'running', runningSince: now }
}

/**
 * Move a running Pomodoro on past every phase that has ended by `now`
 * (several, if the phone was away for a while). A finished focus phase is
 * returned for saving; a finished break waits, paused, for the next round.
 */
export function advance(t: ActiveTimer, now: number): { timer: ActiveTimer; finished: FinishedFocus[] } {
  const finished: FinishedFocus[] = []
  let cur = t
  while (cur.mode === 'pomodoro' && cur.status === 'running' && elapsed(cur, now) >= phaseLength(cur.phase, lengthsOf(cur))) {
    const endedAt = now - (elapsed(cur, now) - phaseLength(cur.phase, lengthsOf(cur)))
    if (cur.phase === 'focus') {
      finished.push({ startedAt: endedAt - phaseLength('focus', lengthsOf(cur)), subject: cur.subject, minutes: lengthsOf(cur).focus })
      const long = cur.round % POMODORO.roundsPerSet === 0
      cur = { ...cur, phase: long ? 'long' : 'short', runningSince: endedAt, banked: 0 }
    } else {
      cur = { ...cur, phase: 'focus', round: cur.round + 1, status: 'paused', runningSince: null, banked: 0 }
    }
  }
  return { timer: cur, finished }
}

/** Stopping keeps whatever focus was done (a minute or more); breaks are not saved. */
export function stop(t: ActiveTimer, now: number): FinishedFocus | null {
  if (t.phase !== 'focus') return null
  const ms = elapsed(t, now)
  const minutes = Math.floor(ms / MIN)
  return minutes >= 1 ? { startedAt: now - ms, subject: t.subject, minutes } : null
}

/** 25:00, or 1:02:09 past an hour. */
export function formatClock(ms: number): string {
  const total = Math.round(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

/** Spoken form for screen readers: "24 minutes 10 seconds". */
export function spokenClock(ms: number): string {
  const total = Math.round(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m} minute${m === 1 ? '' : 's'}${s ? ` ${s} second${s === 1 ? '' : 's'}` : ''}`
}

/** Round number within its set of four (5th round shows as 1 of 4 again). */
export function roundInSet(round: number): number {
  return ((round - 1) % POMODORO.roundsPerSet) + 1
}
