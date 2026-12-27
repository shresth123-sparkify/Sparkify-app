import { quotes as allQuotes } from './dummy/quotes'

export type Quote = { text: string; author: string }

/**
 * The quote panel on Home holds four lines; on a 360-wide phone that is about
 * 100 characters. Longer quotes in `dummy/quotes.ts` are left out until
 * they are shortened.
 */
export const MAX_QUOTE_LENGTH = 100
const quotes = allQuotes.filter((q) => q.text.length <= MAX_QUOTE_LENGTH)

/** Shown only if the quotes list is ever left empty. */
const fallback: Quote = { text: 'Keep going.', author: 'SPdash' }

/** How many quotes take turns through the hour. The rest are kept for random mode. */
const MINUTE_QUOTES = 20

/**
 * A tiny random number generator that gives the same sequence for the same
 * seed (mulberry32). Seeding it with today's date makes the "random" plan
 * identical every time it is worked out today, and different tomorrow.
 */
function seededRandom(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A shuffled copy of `items` (Fisher–Yates). */
function shuffled<T>(items: T[], random: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

type DayPlan = { seed: number; byMinute: Quote[]; rest: Quote[]; order: Quote[] }
let cached: DayPlan | undefined

/**
 * Today's plan: 20 quotes picked at random, each given an equal share of the
 * hour's 60 minutes (3 each) in random order, never the same quote two
 * minutes running. The quotes not picked today go into `rest`.
 */
function planFor(date: Date): DayPlan {
  const seed = date.getFullYear() * 10_000 + (date.getMonth() + 1) * 100 + date.getDate()
  if (cached?.seed === seed) return cached

  const random = seededRandom(seed)
  const order = shuffled(quotes, random)
  const picked = order.slice(0, MINUTE_QUOTES)
  const rest = order.slice(MINUTE_QUOTES)

  const byMinute = shuffled(
    Array.from({ length: 60 }, (_, minute) => picked[minute % picked.length]),
    random,
  )
  // Swap any repeat with a later, different quote so every minute brings a change.
  for (let m = 1; m < 60; m++) {
    if (byMinute[m] !== byMinute[m - 1]) continue
    const j = byMinute.findIndex((q, k) => k > m && q !== byMinute[m - 1])
    if (j !== -1) [byMinute[m], byMinute[j]] = [byMinute[j], byMinute[m]]
  }

  cached = { seed, byMinute, rest, order }
  return cached
}

/**
 * The quote for this minute of the hour. Home shows this; it changes at the
 * top of every minute and is the same for everyone at the same minute today.
 */
export function getMinuteQuote(date: Date = new Date()): Quote {
  if (quotes.length === 0) return fallback
  return planFor(date).byMinute[date.getMinutes()]
}

/**
 * For the "random quotes" setting (not built yet): a random quote from the
 * ones NOT in today's minute schedule, so random mode shows the others.
 * Falls back to the whole list if every quote is already scheduled.
 *
 * Pass the quote on screen as `exclude` to guarantee a different one.
 */
export function getRandomQuote(exclude?: Quote, date: Date = new Date()): Quote {
  if (quotes.length === 0) return fallback

  const { rest } = planFor(date)
  const base = rest.length > 0 ? rest : quotes
  const pool = exclude && base.length > 1 ? base.filter((q) => q.text !== exclude.text) : base

  return pool[Math.floor(Math.random() * pool.length)]
}

/**
 * The quote `step` places from `current` in today's shuffled order of every
 * quote, wrapping round at both ends. Swiping the quote on Home uses this:
 * +1 for the next, -1 for the previous.
 */
export function stepQuote(current: Quote, step: number, date: Date = new Date()): Quote {
  if (quotes.length === 0) return fallback
  const { order } = planFor(date)
  const at = order.findIndex((q) => q.text === current.text)
  const from = at === -1 ? 0 : at
  return order[(((from + step) % order.length) + order.length) % order.length]
}
