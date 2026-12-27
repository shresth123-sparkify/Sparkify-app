import { useEffect, useState } from 'react'
import { Animated, Easing, useWindowDimensions } from 'react-native'
import { View, YStack } from 'tamagui'

import { Display } from '@/components/ui/Typography'
import { lh } from '@/theme/units'
import { useReduceMotion } from '@/hooks/useReduceMotion'

/** Timings (ms). */
const DURATION = 640
const STAGGER = 110

/**
 * One line of the greeting, rising into view from behind its own baseline:
 * the line's box clips (`overflow: hidden`), and the text starts one line
 * height below it, so it appears to be printed upward from the line.
 * Mount it with a `key` per text so a new greeting plays it again.
 */
function RisingLine({ text, delay, reduce }: { text: string; delay: number; reduce: boolean }) {
  const { fontScale } = useWindowDimensions()
  const [progress] = useState(() => new Animated.Value(reduce ? 1 : 0))
  // Distance to travel: the measured height of the line (more if it wraps),
  // with the Display line height as the first-frame guess.
  const [height, setHeight] = useState(lh(36) * fontScale)

  useEffect(() => {
    if (reduce) {
      progress.setValue(1)
      return
    }
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: DURATION,
      delay,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    })
    anim.start()
    return () => anim.stop()
  }, [progress, delay, reduce])

  return (
    <View overflow="hidden">
      <Animated.View
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={{
          opacity: progress.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }],
        }}
      >
        <Display>{text}</Display>
      </Animated.View>
    </View>
  )
}

/**
 * The Home greeting in Display, two lines: "Good morning," then the name.
 * Motion: each line rises out of its own baseline (640ms exponential
 * ease-out), the name 110ms after the greeting. When the time of day turns
 * (morning → afternoon → evening), only the greeting line rises again.
 * Under Reduce Motion both lines are simply there.
 */
export function Greeting({ greeting, name }: { greeting: string; name: string }) {
  const reduce = useReduceMotion()

  return (
    <YStack accessible role="heading" aria-label={`${greeting}, ${name}`}>
      <RisingLine key={greeting} text={`${greeting},`} delay={0} reduce={reduce} />
      <RisingLine text={name} delay={STAGGER} reduce={reduce} />
    </YStack>
  )
}
