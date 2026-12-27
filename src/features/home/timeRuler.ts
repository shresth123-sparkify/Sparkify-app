import { getTimetable, type Slot } from '@/data/home'
import { formatTime } from '@/features/home/dayState'
import type { TimetableView } from '@/features/home/timetableView'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** The last day before `day` that had school (Saturday for a Monday), or null if none in the past week. */
export function previousSchoolDay(day: Date) {
  for (let i = 1; i <= 7; i++) {
    const d = new Date(day)
    d.setDate(d.getDate() - i)
    if (getTimetable(d).length) return d
  }
  return null
}

/**
 * Which periods differ from the same period on the previous school day, so a
 * student knows what to pack differently. Returns the indexes into
 * `view.slots`, and the day compared against in words: "yesterday", "today"
 * (when the ruler shows tomorrow) or a weekday ("Saturday", for a Monday).
 */
export function changedFromLastDay(view: TimetableView, now: Date) {
  const before = previousSchoolDay(view.date)
  const changed = new Set<number>()
  if (!before) return { changed, since: '' }
  const last = getTimetable(before)
  view.slots.forEach((slot, i) => {
    if (slot.kind !== 'class') return
    const was = last.find((s) => s.kind === 'class' && s.number === slot.number)
    if (was && was.subject !== slot.subject) changed.add(i)
  })
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  const since =
    before.toDateString() === now.toDateString()
      ? 'today'
      : before.toDateString() === yesterday.toDateString()
        ? 'yesterday'
        : WEEKDAYS[before.getDay()]
  return { changed, since }
}

/** First start and last end of the day, in minutes since midnight. */
export function dayBounds(slots: Slot[]) {
  return { start: slots[0].start, end: slots[slots.length - 1].end }
}

/** Where `minutes` falls between `start` and `end`, as 0–1, or null outside that span. */
export function fractionOf(minutes: number, { start, end }: { start: number; end: number }) {
  if (minutes < start || minutes > end) return null
  return (minutes - start) / (end - start)
}

/** The whole hours inside the day, e.g. 8, 9, 10, 11, 12, 13 for 7:30–1:00. */
export function hourTicks({ start, end }: { start: number; end: number }) {
  const ticks: number[] = []
  for (let m = Math.ceil(start / 60) * 60; m <= end; m += 60) ticks.push(m)
  return ticks
}

/** 13 → "1", matching how the school writes times. */
export const hourLabel = (minutes: number) => `${((minutes / 60 + 11) % 12) + 1}`

/**
 * One sentence that says what the ruler shows, for screen readers:
 * "Today, 7:30 to 1:00. Maths now, until 9:50. Then Physics, lunch at 10:30, Computer, …"
 */
export function rulerLabel(view: TimetableView, changed?: { changed: Set<number>; since: string }) {
  const { slots, currentIndex, dayLabel } = view
  const { start, end } = dayBounds(slots)
  const parts = [`${dayLabel}, ${formatTime(start)} to ${formatTime(end)}.`]
  const current = currentIndex >= 0 ? slots[currentIndex] : undefined
  if (current) parts.push(`${current.subject} now, until ${formatTime(current.end)}.`)

  const ahead = slots
    .slice(current ? currentIndex + 1 : view.doneCount)
    .filter((s) => s.kind !== 'assembly')
    .map((s) => (s.kind === 'lunch' ? `lunch at ${formatTime(s.start)}` : s.subject))
  if (ahead.length) parts.push(`${current ? 'Then' : 'Periods:'} ${ahead.join(', ')}.`)
  if (changed?.changed.size) {
    const names = [...changed.changed].map((i) => slots[i].subject).join(', ')
    parts.push(`Changed since ${changed.since}: ${names}.`)
  }
  return parts.join(' ')
}
