import {
  defaultGoalMinutes,
  examNearIn,
  examSchedule,
  sampleSessions,
  schoolItems,
  simulate,
  starterTasks,
  studySubjects,
} from './dummy/productivity'

/**
 * Productivity data: subjects, school work, sample sessions and exams.
 *
 * Today these read `dummy/productivity.ts`. When the school API exists, only
 * this file changes. What the student makes (own tasks, sessions, the goal)
 * is saved on the phone by `src/features/productivity/`.
 */

/** An exam within this many days swaps the week graph for the exam card. */
export const EXAM_NEAR_DAYS = 14

export type Session = {
  /** When the session started (ms since 1970) */
  startedAt: number
  subject: string
  /** Focus time, whole minutes */
  minutes: number
}

export type Task = {
  id: string
  title: string
  subject: string | null
  /** Start of the due day (ms), or null */
  due: number | null
  important: boolean
  done: boolean
  /** Set by the school: can be ticked, not edited or deleted */
  school: null | { kind: 'homework' | 'test' }
}

export type NextExam = {
  id: string
  name: string
  date: Date
  daysLeft: number
  chapters: number
  revised: number
}

const DAY = 24 * 60 * 60 * 1000

/** Midnight at the start of `now`'s day, `offset` days later. */
export function startOfDay(now: Date, offset = 0): number {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + offset)
  return d.getTime()
}

export function getStudySubjects(): string[] {
  return [...studySubjects]
}

export function getDefaultGoal(): number {
  return defaultGoalMinutes
}

/** Sessions done before this phone started saving its own (sample only). */
export function getSampleSessions(now: Date): Session[] {
  return sampleSessions.map((s, i) => ({
    // Spread through the evening so each looks real: 5 pm plus half an hour per entry.
    startedAt: startOfDay(now, s.day) + (17 * 60 + i * 30) * 60_000,
    subject: s.subject,
    minutes: s.minutes,
  }))
}

/** Homework and tests from school, soonest first. */
export function getSchoolTasks(now: Date): Task[] {
  return schoolItems
    .map((s) => ({
      id: s.id,
      title: s.title,
      subject: s.subject,
      due: startOfDay(now, s.due),
      important: false,
      done: false,
      school: { kind: s.kind },
    }))
    .sort((a, b) => a.due - b.due)
}

/** The student's own tasks on first launch. */
export function getStarterTasks(now: Date): Task[] {
  return starterTasks.map((t) => ({
    ...t,
    due: t.due === null ? null : startOfDay(now, t.due),
    school: null,
  }))
}

/** The next term exam that has not happened yet, or null. */
export function getNextExam(now: Date): NextExam | null {
  const today = startOfDay(now)
  const upcoming = examSchedule
    .map((e) => ({ ...e, at: new Date(`${e.date}T00:00:00`).getTime() }))
    .filter((e) => e.at >= today)
    .sort((a, b) => a.at - b.at)
  const next = upcoming[0]
  if (!next) return null
  const at = simulate === 'examNear' ? startOfDay(now, examNearIn) : next.at
  return {
    id: next.id,
    name: next.name,
    date: new Date(at),
    daysLeft: Math.round((at - today) / DAY),
    chapters: next.chapters,
    revised: next.revised,
  }
}

export function isExamNear(exam: NextExam | null): exam is NextExam {
  return !!exam && exam.daysLeft <= EXAM_NEAR_DAYS
}
