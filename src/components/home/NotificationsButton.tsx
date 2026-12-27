import { router } from 'expo-router'
import { Bell } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { View } from 'tamagui'

import { PressScale } from '@/components/ui/PressScale'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { useAppTheme } from '@/theme/ThemeContext'

/** Delay before the unread dot pops in, so it lands after the header has settled. */
const DOT_DELAY = 320

/**
 * The header bell. On touch it gives one short ring (swinging from its top,
 * 260ms) while the button dips; the unread dot pops in when there is
 * something unread. Under Reduce Motion the bell stays still and the dot is
 * simply there.
 */
export function NotificationsButton({ unread }: { unread: number }) {
  const { palette } = useAppTheme()
  const reduce = useReduceMotion()
  const [swing] = useState(() => new Animated.Value(0))
  const [dot] = useState(() => new Animated.Value(0))

  useEffect(() => {
    if (!unread) {
      dot.setValue(0)
      return
    }
    if (reduce) {
      dot.setValue(1)
      return
    }
    dot.setValue(0)
    const anim = Animated.sequence([
      Animated.delay(DOT_DELAY),
      Animated.spring(dot, { toValue: 1, speed: 16, bounciness: 10, useNativeDriver: true }),
    ])
    anim.start()
    return () => anim.stop()
  }, [unread, reduce, dot])

  const ring = () => {
    if (reduce) return
    swing.setValue(0)
    Animated.timing(swing, { toValue: 1, duration: 260, easing: Easing.linear, useNativeDriver: true }).start()
  }

  // A damped swing: left, right, a smaller left, rest.
  const rotate = swing.interpolate({
    inputRange: [0, 0.2, 0.5, 0.75, 1],
    outputRange: ['0deg', '-14deg', '10deg', '-5deg', '0deg'],
  })

  return (
    <PressScale
      scaleTo={0.9}
      onPressIn={ring}
      onPress={() => router.push('/notifications')}
      accessibilityRole="button"
      accessibilityLabel={unread ? `Notifications, ${unread} unread` : 'Notifications'}
      android_ripple={{ color: palette.chip, borderless: true, radius: 24 }}
      style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View style={{ transformOrigin: 'top', transform: [{ rotate }] }}>
        <Bell size={22} color={palette.ink} strokeWidth={2} />
      </Animated.View>
      {unread ? (
        <Animated.View style={{ position: 'absolute', top: 12, right: 13, transform: [{ scale: dot }] }}>
          <View width={8} height={8} borderRadius={4} backgroundColor="highlight" />
        </Animated.View>
      ) : null}
    </PressScale>
  )
}
