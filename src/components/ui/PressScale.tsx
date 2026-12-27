import { useState, type ReactNode } from 'react'
import { Animated, Easing, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native'

import { useReduceMotion } from '@/hooks/useReduceMotion'

/** Press-in is quick so the touch feels answered at once; release springs back. */
const PRESS_IN = 90

type Props = PressableProps & {
  /** How far the control shrinks while held. Small controls take more, wide rows less. */
  scaleTo?: number
  /** Style for the outer (animated) box, e.g. margins or flex. `style` goes on the Pressable. */
  containerStyle?: StyleProp<ViewStyle>
  /**
   * A control laid over the button (position it absolutely), e.g. an info
   * button in a card's corner. It moves with the press but is its own
   * button, not nested inside this one, so screen readers reach it too.
   */
  accessory?: ReactNode
}

/**
 * A Pressable that dips slightly while held and springs back on release, so a
 * touch is acknowledged before the next screen arrives. The Android ripple
 * still plays on top. Under Reduce Motion it does not move; the ripple remains.
 */
export function PressScale({ scaleTo = 0.96, containerStyle, accessory, onPressIn, onPressOut, ...rest }: Props) {
  const reduce = useReduceMotion()
  const [scale] = useState(() => new Animated.Value(1))

  return (
    <Animated.View style={[containerStyle, { transform: [{ scale }] }]}>
      <Pressable
        {...rest}
        onPressIn={(e) => {
          if (!reduce) {
            Animated.timing(scale, {
              toValue: scaleTo,
              duration: PRESS_IN,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }).start()
          }
          onPressIn?.(e)
        }}
        onPressOut={(e) => {
          if (!reduce) {
            Animated.spring(scale, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start()
          }
          onPressOut?.(e)
        }}
      />
      {accessory}
    </Animated.View>
  )
}
