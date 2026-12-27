import { startOfDay } from '@/data/productivity'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "today", "tomorrow", "Mon" within the week, else "3 Jan"; "overdue" for a past day. */
export function dueLabel(due: number, now: Date): string {
  const days = Math.round((due - startOfDay(now)) / 86_400_000)
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  const d = new Date(due)
  return days < 7 ? WEEKDAYS[d.getDay()] : `${d.getDate()} ${MONTHS[d.getMonth()]}`
}
