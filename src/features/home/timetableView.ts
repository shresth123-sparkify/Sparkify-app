import { getTimetable, type Slot } from '@/data/home'
import { nextSchoolDay } from '@/features/home/dayState'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** From this time (minutes since midnight) Home shows the next school day. */
export const SWITCH_TO_NEXT_DAY_AT = 14 * 60

export type TimetableView = {
  /** "Today", "Tomorrow" or a weekday name */
  dayLabel: string
  isToday: boolean
  /** The day shown */
  date: Date
  slots: Slot[]
  /** Index of the slot happening now, or -1 */
  currentIndex: number
  /** Slots that have already ended (only ever > 0 today) */
  doneCount: number
}

const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes()

function isTomorrow(day: Date, now: Date) {
  const t = new Date(now)
  t.setDate(t.getDate() + 1)
  return t.toDateString() === day.toDateString()
}

/**
 * Which day the Home timetable should show and where "now" sits in it.
 * Until 2:00 pm it is today; from 2:00 pm and on days off it moves to the
 * next school day.
 */
export function timetableView(now: Date): TimetableView {
  const today = getTimetable(now)
  const t = minutesOf(now)
  // Today stays up until 2:00 pm (school ends at 1:00), then the next school day takes over.
  if (today.length > 0 && t < SWITCH_TO_NEXT_DAY_AT) {
    const currentIndex = today.findIndex((s) => t >= s.start && t < s.end)
    const doneCount = today.filter((s) => s.end <= t).length
    return {
      dayLabel: 'Today',
      isToday: true,
      date: now,
      slots: today,
      currentIndex,
      doneCount,
    }
  }

  const day = nextSchoolDay(now)
  return {
    dayLabel: isTomorrow(day, now) ? 'Tomorrow' : WEEKDAYS[day.getDay()],
    isToday: false,
    date: day,
    slots: getTimetable(day),
    currentIndex: -1,
    doneCount: 0,
  }
}
