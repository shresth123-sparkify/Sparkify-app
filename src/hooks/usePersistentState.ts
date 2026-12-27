import AsyncStorage from '@react-native-async-storage/async-storage'
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * `useState` that is saved on the phone under `key` (as JSON) and read back on
 * the next launch. Until the saved value has been read, `initial()` is used and
 * `loaded` is false. A value that fails to read or parse falls back to `initial()`.
 * `saveFailed` turns true when the phone refuses to save (full storage, say), so
 * a screen can warn that changes won't last; the next good save clears it.
 */
export function usePersistentState<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(initial)
  const [loaded, setLoaded] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  // Writes made before the saved value arrives must not be overwritten by it.
  const touched = useRef(false)

  useEffect(() => {
    let cancelled = false
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (cancelled || touched.current || raw === null) return
        setValue(JSON.parse(raw) as T)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [key])

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      touched.current = true
      setValue((prev) => {
        const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
        AsyncStorage.setItem(key, JSON.stringify(v))
          .then(() => setSaveFailed(false))
          .catch(() => setSaveFailed(true))
        return v
      })
    },
    [key],
  )

  return [value, update, loaded, saveFailed] as const
}
