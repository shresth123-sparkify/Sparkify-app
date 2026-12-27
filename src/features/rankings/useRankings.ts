import { useCallback, useEffect, useState } from 'react'

import { loadExamResult, loadRankingsOverview, type ExamResult, type RankingsOverview } from '@/data/rankings'

/**
 * One load and what came of it. `data` is kept through a reload, so a refresh
 * that fails leaves the last good result on screen instead of blanking it.
 */
export type Loaded<T> = {
  status: 'loading' | 'ready' | 'error'
  data?: T
}

/** A load's answer, tagged with the request it answers. */
type Answer<T> = { for: string; status?: 'ready' | 'error'; data?: T }

/**
 * Loads the Rankings page: the exam tabs first, then the result of the chosen
 * exam (the latest one to start with). `reload` runs both again, for pull to
 * refresh and Try again.
 */
export function useRankings() {
  // Bumped by reload(), so both loads run again even when nothing else changed.
  const [attempt, setAttempt] = useState(0)
  const [examId, setExamId] = useState<string | null>(null)
  // Each answer remembers which request it belongs to; until the current
  // request answers, the status reads as loading while the old data stays.
  const [overviewAnswer, setOverviewAnswer] = useState<Answer<RankingsOverview>>({ for: '' })
  const [resultAnswer, setResultAnswer] = useState<Answer<ExamResult>>({ for: '' })
  // When the app last heard back from the server, shown as "Checked at 1:42 pm".
  const [checkedAt, setCheckedAt] = useState<Date | null>(null)
  const overviewKey = String(attempt)
  const resultKey = `${examId}#${attempt}`

  useEffect(() => {
    let current = true
    loadRankingsOverview().then(
      (data) => {
        if (!current) return
        setOverviewAnswer({ for: overviewKey, status: 'ready', data })
        setCheckedAt(new Date())
        // Keep the exam the student picked if it still has results; otherwise open the latest.
        setExamId((picked) =>
          picked && data.tabs.some((t) => t.id === picked && t.available) ? picked : data.latestExamId,
        )
      },
      () => current && setOverviewAnswer((prev) => ({ ...prev, for: overviewKey, status: 'error' })),
    )
    return () => {
      current = false
    }
  }, [overviewKey])

  useEffect(() => {
    if (!examId) return
    let current = true
    loadExamResult(examId).then(
      (data) => current && setResultAnswer({ for: resultKey, status: 'ready', data }),
      () => current && setResultAnswer((prev) => ({ ...prev, for: resultKey, status: 'error' })),
    )
    return () => {
      current = false
    }
  }, [examId, resultKey])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  const overview: Loaded<RankingsOverview> = {
    status: overviewAnswer.for === overviewKey && overviewAnswer.status ? overviewAnswer.status : 'loading',
    data: overviewAnswer.data,
  }
  // The last result stays while the next exam loads, so switching exams never empties the page.
  // `isCurrent` says whether it belongs to the exam now selected.
  const result: Loaded<ExamResult> & { isCurrent: boolean } = {
    status: resultAnswer.for === resultKey && resultAnswer.status ? resultAnswer.status : 'loading',
    data: resultAnswer.data,
    isCurrent: resultAnswer.data !== undefined && resultAnswer.data.exam.id === examId,
  }

  return { overview, examId, selectExam: setExamId, result, reload, checkedAt }
}
