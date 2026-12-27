import type { ExamResult, RankChange } from '@/data/rankings'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 1 → "st", 2 → "nd", 11 → "th", 22 → "nd" */
export function ordinalSuffix(n: number): string {
  const lastTwo = n % 100
  if (lastTwo >= 11 && lastTwo <= 13) return 'th'
  return ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'
}

/** 7 → "7th" */
export const ordinal = (n: number) => `${n}${ordinalSuffix(n)}`

const placesWord = (n: number) => (n === 1 ? '1 place' : `${n} places`)

/**
 * The one line under the big rank. It reports the change plainly and never
 * scolds: a drop is stated as a fact, without red or warning words, and
 * points to the next exam when there is one.
 */
export function changeSentence(
  change: RankChange | null,
  examName: string,
  nextExam?: { name: string; month: string } | null,
): string {
  if (!change) return `You missed ${examName}, so it has no rank for you.`
  switch (change.kind) {
    case 'first':
      return 'Your first rank of the year.'
    case 'up':
      return `You climbed ${placesWord(change.places)} in ${examName}.`
    case 'same':
      return `You held your place from ${change.since}.`
    case 'down':
      return nextExam
        ? `${placesWord(change.places)} lower than in ${change.since}. ${nextExam.name} in ${nextExam.month} is your next chance.`
        : `${placesWord(change.places)} lower than in ${change.since}.`
  }
}

/** "1:42 pm" */
export function clockTime(d: Date): string {
  const h = d.getHours()
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

/** "16 Dec" */
export const shortDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`

/** True when the news needs a kind word beside it: the rank fell, or it sits in the bottom third. */
export function needsEncouragement(result: ExamResult): boolean {
  const { rank, change } = result.me
  if (rank === null) return true
  return change?.kind === 'down' || rank > (result.rankedCount * 2) / 3
}

/**
 * One true, positive fact to sit beside bad news, best first:
 * marks that still rose, then the best subject against the class.
 */
export function encouragement(result: ExamResult): string | null {
  const { totalChange } = result.me
  if (totalChange && totalChange.marks > 0) {
    const still = result.me.change?.kind === 'down' ? 'still ' : ''
    return `Your total ${still}rose ${totalChange.marks} ${totalChange.marks === 1 ? 'mark' : 'marks'} since ${totalChange.since}.`
  }
  const best = result.subjects.find((s) => s.note === 'best')
  if (!best) return null
  const ahead = best.mark - best.classAverage
  return ahead > 0
    ? `${best.subject} was your best: ${best.mark}, ${ahead} above the class average.`
    : `${best.subject} was your best subject, with ${best.mark}.`
}
