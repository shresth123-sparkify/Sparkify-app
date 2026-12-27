import { useCallback, useEffect, useState } from 'react'
import { AppState } from 'react-native'

/**
 * The current time, refreshed at the top of every minute so time-based UI
 * (the Home lead block) changes exactly when a period does.
 * It also refreshes when the app comes back to the foreground, so a phone left
 * overnight shows "Today" straight away instead of yesterday's "Tomorrow".
 * `refresh()` lets pull-to-refresh update it immediately.
 */
export function useNow() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined
    const msToNextMinute = 60_000 - (Date.now() % 60_000)
    const timeout = setTimeout(() => {
      setNow(new Date())
      interval = setInterval(() => setNow(new Date()), 60_000)
    }, msToNextMinute)
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(new Date())
    })
    return () => {
      sub.remove()
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [])

  const refresh = useCallback(() => setNow(new Date()), [])
  return { now, refresh }
}
