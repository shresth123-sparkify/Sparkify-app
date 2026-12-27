import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** True when Android's "Remove animations" (or the OS equivalent) is on. Updates live. */
export function useReduceMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce)
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce)
    return () => sub.remove()
  }, [])
  return reduce
}
