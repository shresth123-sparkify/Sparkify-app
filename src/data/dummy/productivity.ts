/**
 * DUMMY PRODUCTIVITY DATA. Edit freely.
 *
 * Everything here is fictional sample content. `src/data/productivity.ts`
 * reads this file, so screens never import it directly.
 *
 * Dates are written as "days from today" (0 = today, 1 = tomorrow, -2 = two
 * days ago) so the sample always looks current whatever day you open the app.
 */

/**
 * Try the screen's states without waiting for a real exam:
 * - 'examNear': pretend the next exam is `examNearIn` days away, so the brown
 *   exam card shows beside the goal
 * - 'none': use the real exam dates below (Annual is in March, so on most
 *   days you see the normal goal bar and week graph)
 */
export const simulate: 'examNear' | 'none' = 'examNear'
export const examNearIn = 6

/** Subjects a student can study, short names as they appear on chips. */
export const studySubjects = ['Maths', 'Science', 'English', 'Hindi', 'SST', 'Computer'] as const

/** Daily study goal before the student sets their own (minutes). */
export const defaultGoalMinutes = 60

/**
 * Focus sessions already done this week (the student's own come on top, saved
 * on the phone). `day` is days from today; `minutes` the focus time.
 */
export const sampleSessions: { day: number; subject: string; minutes: number }[] = [
  { day: -5, subject: 'Maths', minutes: 25 },
  { day: -5, subject: 'Hindi', minutes: 15 },
  { day: -4, subject: 'Science', minutes: 50 },
  { day: -3, subject: 'English', minutes: 20 },
  { day: -2, subject: 'Maths', minutes: 50 },
  { day: -1, subject: 'SST', minutes: 30 },
  { day: 0, subject: 'Science', minutes: 20 },
  { day: 0, subject: 'Maths', minutes: 25 },
]

/**
 * Work set by the school (homework and tests). It arrives on its own and can
 * only be ticked "done for me", not edited. `due` is days from today.
 */
export const schoolItems: { id: string; kind: 'homework' | 'test'; subject: string; title: string; due: number }[] = [
  { id: 'hw-maths-7-2', kind: 'homework', subject: 'Maths', title: 'Ex. 7.2, Q1–10', due: 2 },
  { id: 'test-sci-ch5', kind: 'test', subject: 'Science', title: 'Test on Ch. 5', due: 3 },
  { id: 'hw-eng-letter', kind: 'homework', subject: 'English', title: 'Letter to the editor', due: 4 },
]

/** The student's own tasks on first launch, before they add any. */
export const starterTasks: { id: string; title: string; subject: string | null; due: number | null; important: boolean; done: boolean }[] = [
  { id: 'own-1', title: 'Revise Hindi ch. 4', subject: 'Hindi', due: null, important: true, done: false },
  { id: 'own-2', title: 'Buy chart paper', subject: null, due: 1, important: false, done: false },
  { id: 'own-3', title: 'Learn SST map work', subject: 'SST', due: null, important: false, done: true },
]

/**
 * Term exams (the same ones Rankings ranks), with their dates and how far
 * revision has got. `chapters` counts every chapter in the exam's syllabus.
 */
export const examSchedule: { id: string; name: string; date: string; chapters: number; revised: number }[] = [
  { id: 'periodic-1', name: 'Periodic 1', date: '2026-07-14', chapters: 18, revised: 18 },
  { id: 'half-yearly', name: 'Half-yearly', date: '2026-09-21', chapters: 30, revised: 30 },
  { id: 'periodic-2', name: 'Periodic 2', date: '2026-12-07', chapters: 22, revised: 22 },
  { id: 'annual', name: 'Annual', date: '2027-03-02', chapters: 24, revised: 11 },
]
