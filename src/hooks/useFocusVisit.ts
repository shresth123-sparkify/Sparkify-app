import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'

/**
 * Counts how many times this screen has come back into view: 0 on the first
 * visit, then 1, 2, … each time you return to it (another tab, or back from a
 * screen opened on top). Use it as a React `key` on a screen's content, or in
 * an animation's dependencies, so the screen's entrance plays on every visit.
 */
export function useFocusVisit() {
  const [visit, setVisit] = useState(0)
  const first = useRef(true)
  useFocusEffect(
    useCallback(() => {
      // The first focus is the mount itself; its animations already play.
      if (first.current) {
        first.current = false
        return
      }
      setVisit((v) => v + 1)
    }, []),
  )
  return visit
}
