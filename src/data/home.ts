/**
 * SAMPLE DATA for the Home screen prototype (timetable, homework, notices).
 * Student details live in `dummy/user.ts`, quotes in `dummy/quotes.ts`.
 *
 * Every name, room, mark and notice here is fictional. Dates are generated
 * relative to "today" so the screen always looks realistic. Replace these
 * functions with API calls later; the screen only depends on the types.
 */

export type Slot = {
  kind: 'assembly' | 'class' | 'lunch'
  /** 1–7 for classes */
  number?: number
  subject: string
  /** Short name for Home's one-line timetable rows, e.g. "Eng. Lit."; the full `subject` is used everywhere else */
  label?: string
  /** Two-letter subject code for tight spaces such as the Home time ruler, e.g. "MA" */
  short?: string
  room?: string
  teacher?: string
  /** minutes since midnight */
  start: number
  end: number
}

export type UpcomingItem = {
  id: string
  kind: 'homework' | 'test' | 'notice' | 'event'
  date: Date
  title: string
  detail: string
}

export type Announcement = {
  id: string
  title: string
  excerpt: string
  postedAt: Date
  unread: boolean
}

export const CLASSES_PER_DAY = 7

const at = (h: number, m: number) => h * 60 + m

/** Rooms and teachers are made up; the subjects and timings follow `demo info.md` (class 9/C). */
const teachers: Record<string, { short: string; room: string; teacher: string }> = {
  'English Language': { short: 'EL', room: 'Room 9C', teacher: 'Mr D. Thomas' },
  'English Literature': { short: 'LT', room: 'Room 9C', teacher: 'Mrs A. George' },
  ASL: { short: 'AS', room: 'Room 9C', teacher: 'Mr D. Thomas' },
  Maths: { short: 'MA', room: 'Room 9C', teacher: 'Mr A. Verma' },
  Biology: { short: 'BI', room: 'Bio lab', teacher: 'Dr S. Kumari' },
  Chemistry: { short: 'CH', room: 'Chem lab', teacher: 'Mr K. Prasad' },
  Physics: { short: 'PH', room: 'Physics lab', teacher: 'Mrs R. Sinha' },
  Computer: { short: 'CS', room: 'Computer lab', teacher: 'Ms N. Ali' },
  'Social Studies': { short: 'SS', room: 'Room 9C', teacher: 'Mr M. Jha' },
  Hindi: { short: 'HI', room: 'Room 9C', teacher: 'Mrs P. Mishra' },
  Library: { short: 'LB', room: 'Library', teacher: 'Mrs S. Das' },
  Yoga: { short: 'YG', room: 'Yoga hall', teacher: 'Mr R. Yadav' },
  Sports: { short: 'SP', room: 'Main ground', teacher: 'Mr T. Singh' },
}

/**
 * Short names for Home's timetable rows, which are one line in half the
 * green block (about 7 characters beside "Submit" on a 360-wide phone). Subjects not listed are
 * short enough as they are.
 */
const labels: Record<string, string> = {
  'English Language': 'English',
  'English Literature': 'Eng. Lit.',
  'Social Studies': 'SST',
  Chemistry: 'Chem.',
  Computer: 'Comp.',
}

/** Subjects for periods 1–7, Monday (index 1) to Saturday (index 6). */
const week: Record<number, string[]> = {
  1: ['English Language', 'English Literature', 'Maths', 'Biology', 'Chemistry', 'Social Studies', 'Hindi'],
  2: ['English Language', 'English Literature', 'Maths', 'Biology', 'Chemistry', 'Social Studies', 'Hindi'],
  3: ['English Language', 'ASL', 'Maths', 'Biology', 'Chemistry', 'Social Studies', 'Hindi'],
  4: ['Library', 'English Literature', 'Maths', 'Physics', 'Computer', 'Social Studies', 'Hindi'],
  5: ['Yoga', 'English Literature', 'Maths', 'Physics', 'Computer', 'Social Studies', 'Hindi'],
  6: ['Sports', 'English Literature', 'Maths', 'Physics', 'Computer', 'Social Studies', 'Hindi'],
}

const classTimes: [number, number][] = [
  [at(7, 50), at(8, 30)],
  [at(8, 30), at(9, 10)],
  [at(9, 10), at(9, 50)],
  [at(9, 50), at(10, 30)],
  // lunch 10:30, bell 10:50
  [at(10, 55), at(11, 35)],
  [at(11, 35), at(12, 15)],
  [at(12, 15), at(12, 55)],
]

/**
 * Weekly submission days for class 9/C (from `demo info.md`): the subjects
 * whose notebooks or work are handed in on each weekday, 1 = Monday.
 */
const submissionDays: Record<number, string[]> = {
  1: ['English Language'],
  2: ['Maths', 'English Literature'],
  3: ['Chemistry', 'Biology'],
  4: ['Physics', 'Computer'],
  5: ['Social Studies'],
  6: ['Hindi'],
}

/** Subjects to hand in on `date`, in timetable order; empty on days off. */
export function getSubmissions(date: Date): string[] {
  return submissionDays[date.getDay()] ?? []
}

/** The day's slots in order, or an empty list on days without school. */
export function getTimetable(date: Date): Slot[] {
  const subjects = week[date.getDay()]
  if (!subjects) return []

  const slots: Slot[] = [
    { kind: 'assembly', subject: 'Prayer', room: 'Main ground', start: at(7, 30), end: at(7, 50) },
  ]
  subjects.forEach((subject, i) => {
    const [start, end] = classTimes[i]
    slots.push({ kind: 'class', number: i + 1, subject, label: labels[subject], start, end, ...teachers[subject] })
    if (i === 3) slots.push({ kind: 'lunch', subject: 'Lunch', start: at(10, 30), end: at(10, 55) })
  })
  slots.push({ kind: 'assembly', subject: 'Zero period', room: 'Room 9C', start: at(12, 55), end: at(13, 0) })
  return slots
}

function daysFrom(base: Date, days: number) {
  const d = new Date(base)
  d.setHours(9, 0, 0, 0)
  d.setDate(d.getDate() + days)
  return d
}

/** `n` school days after `base` (school runs Monday to Saturday). */
function schoolDaysFrom(base: Date, n: number) {
  let d = daysFrom(base, 0)
  let left = n
  while (left > 0) {
    d = daysFrom(d, 1)
    if (d.getDay() !== 0) left--
  }
  return d
}

export function getUpcoming(today: Date): UpcomingItem[] {
  return [
    { id: 'hw-chem', kind: 'homework', date: schoolDaysFrom(today, 1), title: 'Chemistry worksheet', detail: 'Homework · 12 questions on chemical reactions' },
    { id: 'hw-hindi', kind: 'homework', date: schoolDaysFrom(today, 2), title: 'Hindi essay: मेरा विद्यालय', detail: 'Homework · 250 words' },
    { id: 'test-maths', kind: 'test', date: schoolDaysFrom(today, 4), title: 'Maths unit test', detail: 'Test · chapters 5–6, first period' },
    { id: 'notice-ptm', kind: 'notice', date: schoolDaysFrom(today, 6), title: 'Parent–teacher meeting', detail: 'Notice · 9:00 to 12:00, no classes' },
    { id: 'event-sports', kind: 'event', date: schoolDaysFrom(today, 9), title: 'Annual sports day', detail: 'Event · main ground, house colours' },
  ].sort((a, b) => a.date.getTime() - b.date.getTime()) as UpcomingItem[]
}

export function getAnnouncements(today: Date): Announcement[] {
  return [
    { id: 'a1', title: 'Winter uniform from Monday', excerpt: 'Blazers and full sleeves are compulsory from next week.', postedAt: daysFrom(today, 0), unread: true },
    { id: 'a2', title: 'Library books before the break', excerpt: 'Return all borrowed books to the library by Friday.', postedAt: daysFrom(today, -1), unread: true },
    { id: 'a3', title: 'Science exhibition entries open', excerpt: 'Teams of up to three can register with their class teacher.', postedAt: daysFrom(today, -3), unread: false },
  ]
}

export const attendance = { monthLabel: 'This month', present: 20, schoolDays: 21 }
