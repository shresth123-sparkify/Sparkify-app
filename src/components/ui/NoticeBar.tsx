import { useEffect, useState } from 'react'
import { Animated, Easing, Pressable } from 'react-native'
import { XStack } from 'tamagui'

import { BodyStrong, Supporting } from '@/components/ui/Typography'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { radii } from '@/theme/radii'

/** How long a notice stays before it goes by itself (ms). Long enough to read and reach Undo. */
const STAYS = 6000

export type NoticeBarProps = {
  /** Changes for every new notice, so its timer starts again */
  id: number
  text: string
  action?: { label: string; run: () => void }
  onDismiss: () => void
  /** How long it stays (ms); bulk actions get longer to reach Undo. Defaults to 6 s. */
  stays?: number
  /** Distance from the bottom of the screen (dp), e.g. clear of the tab bar */
  bottom: number
}

/**
 * A short message floating at the foot of the page (Material's snackbar):
 * "Ended · saved 18 min of Maths   Undo". It rises in, stays six seconds and
 * goes; screen readers hear it as it appears.
 */
export function NoticeBar({ id, text, action, onDismiss, stays = STAYS, bottom }: NoticeBarProps) {
  const reduce = useReduceMotion()
  const [enter] = useState(() => new Animated.Value(0))

  useEffect(() => {
    enter.setValue(reduce ? 1 : 0)
    if (!reduce) {
      Animated.timing(enter, { toValue: 1, duration: 200, easing: Easing.out(Easing.exp), useNativeDriver: true }).start()
    }
    const t = setTimeout(onDismiss, stays)
    return () => clearTimeout(t)
    // Restart only for a new notice, not when the parent re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 12,
        right: 12,
        bottom,
        opacity: enter,
        transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
      }}
    >
      <XStack
        alignSelf="center"
        width="100%"
        maxWidth={560}
        alignItems="center"
        gap={8}
        paddingLeft={16}
        paddingRight={action ? 4 : 16}
        minHeight={48}
        borderRadius={radii.md}
        backgroundColor="ink"
        aria-live="polite"
        role="alert"
      >
        <Supporting flex={1} paddingVertical={12} color="background">
          {text}
        </Supporting>
        {action ? (
          <Pressable
            onPress={action.run}
            accessibilityRole="button"
            style={{ minHeight: 48, minWidth: 64, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' }}
          >
            <BodyStrong color="noticeAction">{action.label}</BodyStrong>
          </Pressable>
        ) : null}
      </XStack>
    </Animated.View>
  )
}
