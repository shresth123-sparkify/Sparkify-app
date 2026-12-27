import {
  CLASSES_PER_DAY,
  getTimetable,
  type Slot,
  type UpcomingItem,
} from '@/data/home'

/**
 * What the Home lead block should say right now. Pure function of the clock,
 * so it is easy to test and to preview at any time of day.
 */
export type DayState =
  | { kind: 'beforeSchool'; first: Slot; firstClass?: Slot }
  | { kind: 'inSession'; current: Slot; next?: Slot; minutesLeft: number; classesDone: number }
  | { kind: 'afterSchool'; dueTomorrow: UpcomingItem[]; tomorrowFirst?: Slot; tomorrow: Date }
  | { kind: 'noSchool'; nextSchoolDay: Date; nextFirst?: Slot }

const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes()

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function addDays(d: Date, n: number) {
  const out = new Date(d)
  out.setDate(out.getDate() + n)
  return out
}

export function nextSchoolDay(from: Date) {
  for (let i = 1; i <= 7; i++) {
    const d = addDays(from, i)
    if (getTimetable(d).length) return d
  }
  return addDays(from, 1)
}

const firstClassOf = (slots: Slot[]) => slots.find((s) => s.kind === 'class')

export function getDayState(now: Date, upcoming: UpcomingItem[]): DayState {
  const slots = getTimetable(now)

  if (!slots.length) {
    const next = nextSchoolDay(now)
    return { kind: 'noSchool', nextSchoolDay: next, nextFirst: firstClassOf(getTimetable(next)) }
  }

  const t = minutesOf(now)
  const first = slots[0]
  const last = slots[slots.length - 1]

  if (t < first.start) {
    return { kind: 'beforeSchool', first, firstClass: firstClassOf(slots) }
  }

  if (t >= last.end) {
    const tomorrow = addDays(now, 1)
    const tomorrowSlots = getTimetable(tomorrow)
    return {
      kind: 'afterSchool',
      tomorrow,
      tomorrowFirst: firstClassOf(tomorrowSlots),
      dueTomorrow: upcoming.filter((i) => i.kind === 'homework' && sameDay(i.date, tomorrow)),
    }
  }

  const index = slots.findIndex((s) => t >= s.start && t < s.end)
  const current = slots[Math.max(index, 0)]
  const next = slots.slice(index + 1).find((s) => s.kind !== 'lunch') ?? undefined
  const classesDone = slots.filter((s) => s.kind === 'class' && s.end <= t).length

  return { kind: 'inSession', current, next, minutesLeft: current.end - t, classesDone }
}

/** Segment states for the 8-period bar. */
export function periodSegments(state: DayState): ('done' | 'now' | 'todo')[] {
  const segs = Array.from({ length: CLASSES_PER_DAY }, () => 'todo' as 'done' | 'now' | 'todo')
  if (state.kind === 'afterSchool') return segs.map(() => 'done')
  if (state.kind !== 'inSession') return segs
  for (let i = 0; i < state.classesDone; i++) segs[i] = 'done'
  if (state.current.kind === 'class' && state.current.number) segs[state.current.number - 1] = 'now'
  return segs
}

export function greetingFor(now: Date) {
  const h = now.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

/** 13:40 → "1:40", matching how the school writes times. */
export function formatTime(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  const h12 = ((h + 11) % 12) + 1
  return `${h12}:${m.toString().padStart(2, '0')}`
}

export function formatMinutesLeft(n: number) {
  if (n < 60) return `${n} min left`
  const h = Math.floor(n / 60)
  const m = n % 60
  return m ? `${h} h ${m} min left` : `${h} h left`
}
