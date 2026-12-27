/**
 * DUMMY RANKINGS DATA. Edit freely.
 *
 * Every name and mark here is fictional. Classmates are called "Bachha" plus
 * their roll number; roll 7 is the signed-in student from `dummy/user.ts`.
 * `src/data/rankings.ts` reads this file, so screens never import it directly.
 *
 * - `totals[i]` is the total of roll number i + 1, out of `subjects.length × 100` (600).
 *   Write `null` for a student who missed the exam (they are not ranked).
 *   Decimals are allowed (584.58), e.g. to give the podium exact percentages.
 * - Ranks are worked out from the totals; equal totals share a rank.
 * - An exam with `status: 'upcoming'` has no results yet.
 */

/**
 * The class's subjects, in report-card order: the five NCERT class 9 subjects
 * plus Computer as the sixth (skill) subject. Each is out of 100.
 */
export const subjects = ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science', 'Computer'] as const

export type DummyExam = {
  id: string
  name: string
  /** When it is held, e.g. "Jul". Shown on an exam that has not happened yet. */
  month: string
  status: 'published' | 'upcoming'
  /** ISO date the results came out */
  publishedOn?: string
  /** One total per roll number (index 0 = roll 1) */
  totals?: (number | null)[]
  /** The signed-in student's marks, one per subject, in `subjects` order */
  myMarks?: number[]
  /** The class average per subject, in `subjects` order */
  classAverage?: number[]
}

/**
 * Try the screen's other states without a real server:
 * - 'none': results load at once (normal)
 * - 'slow': every load takes 1.5 s, to see the loading state
 * - 'offline': every load fails, to see the "Couldn't load" state and Try again
 */
export const simulate: 'none' | 'slow' | 'offline' = 'none'

/** Class strength, IX-C. */
export const classSize = 41

export const exams: DummyExam[] = [
  {
    id: 'periodic-1',
    name: 'Periodic 1',
    month: 'Jul',
    status: 'published',
    publishedOn: '2026-07-24',
    totals: [
      367, 407, 389, 491, 480, 417, 463, 471, 435, 355, 461, 391, 361, 410, 427, 425, 453, 571.74, 353, 434, 387,
      466, 373, 398, 348, 481, 584.58, 485, 475, 381, 347, 457, 395, 375, 427, 568.08, 486, 460, 391, 445, 381,
    ],
    myMarks: [76, 78, 82, 70, 74, 83],
    classAverage: [63, 69, 58, 60, 64, 71],
  },
  {
    id: 'half-yearly',
    name: 'Half-yearly',
    month: 'Sep',
    status: 'published',
    publishedOn: '2026-10-09',
    // Roll 19 missed this exam.
    totals: [
      483, 421, 345, 353, 389, 332, 479, 568.08, 431, 402, 339, 454, 344, 329, 482, 571.74, 476, 439, null, 360, 417,
      379, 495, 371, 584.58, 393, 463, 328, 489, 383, 471, 442, 453, 363, 422, 493, 449, 467, 437, 423, 408,
    ],
    myMarks: [79, 82, 88, 74, 75, 81],
    classAverage: [64, 70, 60, 62, 65, 72],
  },
  {
    id: 'periodic-2',
    name: 'Periodic 2',
    month: 'Dec',
    status: 'published',
    publishedOn: '2026-12-16',
    totals: [
      377, 535, 378, 571.74, 413, 401, 544, 354, 367, 450, 439, 551, 376, 365, 473, 347, 428, 459, 481, 450, 529,
      337, 584.58, 394, 483, 421, 363, 373, 325, 409, 568.08, 314, 467, 336, 556, 430, 334, 545, 382, 317, 387,
    ],
    // You (roll 7): 544 / 600 = 90.67%.
    myMarks: [88, 89, 97, 91, 88, 91],
    classAverage: [66, 71, 62, 64, 66, 74],
  },
  {
    id: 'annual',
    name: 'Annual',
    month: 'Mar',
    status: 'upcoming',
  },
]
