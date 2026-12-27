import { classSize, exams as dummyExams, simulate, subjects as dummySubjects, type DummyExam } from './dummy/rankings'
import { getUserData } from './user'

/**
 * Rankings for the signed-in student's section.
 *
 * Today these read `dummy/rankings.ts`. When the school API exists, only the
 * functions in this file change; the Rankings screen depends on the types and
 * on the two async loaders at the bottom, which may fail like a network call.
 */

export type ExamTab = {
  id: string
  name: string
  /** When it is held, e.g. "Mar" */
  month: string
  available: boolean
  /** The signed-in student's rank, or null (not held yet, or not ranked) */
  myRank: number | null
}

export type RankedStudent = {
  roll: number
  name: string
  rank: number
  /** Total as a percentage of the maximum, to 2 decimals, e.g. 97.43 */
  percent: number
  /** Shares this rank with someone else */
  tied: boolean
  isMe: boolean
}

export type RankChange =
  | { kind: 'first' }
  | { kind: 'up' | 'down' | 'same'; places: number; since: string }

export type SubjectResult = {
  subject: string
  mark: number
  outOf: number
  classAverage: number
  /** The student's highest mark ('best'), and their lowest if it is under the class average ('grow') */
  note?: 'best' | 'grow'
}

export type ExamResult = {
  exam: { id: string; name: string }
  /** How many students sat the exam and were ranked */
  rankedCount: number
  publishedOn: Date
  me: {
    /** null when the student missed the exam */
    rank: number | null
    tied: boolean
    total: number | null
    outOf: number
    change: RankChange | null
    /** Marks gained (or lost, negative) in the total since the last exam the student sat */
    totalChange: { marks: number; since: string } | null
  }
  /** Ranks 1–3, top first (more than three only if a tie reaches the third step) */
  podium: RankedStudent[]
  /** Up to three places above the student, the student, and two below; never repeats the podium */
  around: RankedStudent[]
  /** The places left out between the podium and `around`, e.g. { fromRank: 4, toRank: 4 }; null when none are */
  hidden: { fromRank: number; toRank: number } | null
  subjects: SubjectResult[]
}

const nameFor = (roll: number, myRoll: number) => {
  if (roll !== myRoll) return `Bachha ${roll}`
  const me = getUserData()
  return `${me.firstName} ${me.lastName}`
}

/** Standard competition ranking (1, 2, 2, 4): equal totals share a rank. Missed exams are left out. */
function rankExam(exam: DummyExam, myRoll: number): RankedStudent[] {
  const entries = (exam.totals ?? [])
    .slice(0, classSize)
    .map((total, i) => ({ roll: i + 1, total }))
    .filter((e): e is { roll: number; total: number } => e.total !== null)
    .sort((a, b) => b.total - a.total || a.roll - b.roll)

  const ranks = entries.map((e) => 1 + entries.filter((o) => o.total > e.total).length)
  const outOf = dummySubjects.length * 100
  return entries.map((e, i) => ({
    roll: e.roll,
    name: nameFor(e.roll, myRoll),
    rank: ranks[i],
    percent: Math.round((e.total / outOf) * 10000) / 100,
    tied: ranks.filter((r) => r === ranks[i]).length > 1,
    isMe: e.roll === myRoll,
  }))
}

const published = () => dummyExams.filter((e) => e.status === 'published')

/** Every term exam of the year, in order, for the exam tabs. */
export function getExamTabs(): ExamTab[] {
  const myRoll = getUserData().rollNumber
  return dummyExams.map((exam) => ({
    id: exam.id,
    name: exam.name,
    month: exam.month,
    available: exam.status === 'published',
    myRank: exam.status === 'published' ? (rankExam(exam, myRoll).find((s) => s.isMe)?.rank ?? null) : null,
  }))
}

/** The most recent exam with results, or null before the first results of the year. */
export function getLatestExamId(): string | null {
  return published().at(-1)?.id ?? null
}

/** The next exam still to come, for the empty state ("after Periodic 1 in July"). */
export function getNextExam(): { name: string; month: string } | null {
  const next = dummyExams.find((e) => e.status === 'upcoming')
  return next ? { name: next.name, month: next.month } : null
}

/** One exam's result for the signed-in student, with the podium and the places around them. */
export function getExamResult(examId: string): ExamResult | null {
  const exam = dummyExams.find((e) => e.id === examId)
  if (!exam || exam.status !== 'published' || !exam.publishedOn) return null
  const myRoll = getUserData().rollNumber
  const ranked = rankExam(exam, myRoll)
  const myIndex = ranked.findIndex((s) => s.isMe)
  const mine = myIndex >= 0 ? ranked[myIndex] : null

  // Everyone whose rank is 1–3 stands on the podium.
  const podium = ranked.filter((s) => s.rank <= 3)
  // Three places above the student and two below.
  const aroundStart = mine ? Math.max(podium.length, myIndex - 3) : 0
  const around = mine && myIndex >= podium.length ? ranked.slice(aroundStart, myIndex + 3) : []

  // The change since the last exam the student was ranked in.
  let change: RankChange | null = null
  let totalChange: ExamResult['me']['totalChange'] = null
  if (mine) {
    const earlier = published().slice(0, published().findIndex((e) => e.id === exam.id))
    const previous = earlier
      .map((e) => ({
        name: e.name,
        rank: rankExam(e, myRoll).find((s) => s.isMe)?.rank,
        total: e.totals?.[myRoll - 1] ?? null,
      }))
      .filter((e): e is { name: string; rank: number; total: number } => e.rank !== undefined && e.total !== null)
      .at(-1)
    if (!previous) change = { kind: 'first' }
    else {
      const places = previous.rank - mine.rank
      change = { kind: places > 0 ? 'up' : places < 0 ? 'down' : 'same', places: Math.abs(places), since: previous.name }
      const myTotal = exam.totals?.[myRoll - 1]
      if (myTotal != null) totalChange = { marks: myTotal - previous.total, since: previous.name }
    }
  }

  const marks = exam.myMarks ?? []
  const best = Math.max(...marks)
  const lowest = Math.min(...marks)
  const subjects: SubjectResult[] = marks.map((mark, i) => ({
    subject: dummySubjects[i],
    mark,
    outOf: 100,
    classAverage: exam.classAverage?.[i] ?? 0,
    // Only the first subject with the top mark is "Best", and only when marks differ.
    // The lowest is "Room to grow" only if it is also below the class average.
    note:
      best !== lowest && i === marks.indexOf(best)
        ? 'best'
        : best !== lowest && i === marks.indexOf(lowest) && mark < (exam.classAverage?.[i] ?? 0)
          ? 'grow'
          : undefined,
  }))

  const total = mine ? (exam.totals?.[myRoll - 1] ?? null) : null
  return {
    exam: { id: exam.id, name: exam.name },
    rankedCount: ranked.length,
    publishedOn: new Date(exam.publishedOn),
    me: { rank: mine?.rank ?? null, tied: mine?.tied ?? false, total, outOf: dummySubjects.length * 100, change, totalChange },
    podium,
    around,
    hidden:
      around.length > 0 && aroundStart > podium.length
        ? { fromRank: ranked[podium.length].rank, toRank: ranked[aroundStart - 1].rank }
        : null,
    subjects,
  }
}

/** Everything the page needs before an exam is picked. */
export type RankingsOverview = {
  tabs: ExamTab[]
  /** null before the first results of the year */
  latestExamId: string | null
  nextExam: { name: string; month: string } | null
  /** True while the app runs on the dummy file; the page labels it "Sample data" */
  isSample: boolean
}

/** Stands in for the network: `simulate` in the dummy file can slow it down or make it fail. */
async function fakeRequest<T>(read: () => T): Promise<T> {
  if (simulate === 'slow') await new Promise((done) => setTimeout(done, 1500))
  if (simulate === 'offline') throw new Error('Network request failed')
  return read()
}

/** The exam tabs, the latest exam and the next one. Rejects if it can't load. */
export function loadRankingsOverview(): Promise<RankingsOverview> {
  return fakeRequest(() => ({ tabs: getExamTabs(), latestExamId: getLatestExamId(), nextExam: getNextExam(), isSample: true }))
}

/** One exam's result. Rejects if it can't load, or if the exam has no results. */
export function loadExamResult(examId: string): Promise<ExamResult> {
  return fakeRequest(() => {
    const result = getExamResult(examId)
    if (!result) throw new Error(`No results for exam "${examId}"`)
    return result
  })
}
