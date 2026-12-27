import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Animated, Easing, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { View, YStack } from 'tamagui'

import { Headline } from '@/components/ui/Typography'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { radii } from '@/theme/radii'

/** Rising in: exponential ease-out, the same curve as the tab bar and notice bar. */
const ENTER = { duration: 340, easing: Easing.out(Easing.exp) }
/** Leaving is quicker and speeds up as it goes, so it gets out of the way. */
const EXIT = { duration: 200, easing: Easing.in(Easing.cubic) }
/** A release past this share of the sheet's height, or this downward speed, closes it. */
const CLOSE_SHARE = 1 / 3
const CLOSE_SPEED = 0.8

/**
 * A sheet that rises from the bottom over a dimmed page. Tapping the dimmed
 * page, Android Back or dragging the handle down closes it. It moves up with
 * the keyboard so a text field stays visible.
 *
 * Motion: the page dims while the sheet slides up from below its own height;
 * on close it drops away faster. While dragged, the sheet follows the finger
 * and the dimming lightens with it. Under Reduce Motion it appears and goes at once.
 */
export function BottomSheet({
  open,
  title,
  subtitle,
  surface = 'background',
  onClose,
  children,
}: {
  open: boolean
  title: string
  /** Shown just under the title, before the content. */
  subtitle?: ReactNode
  surface?: 'background' | 'card'
  onClose: () => void
  children: ReactNode
}) {
  const insets = useSafeAreaInsets()
  const reduce = useReduceMotion()

  // The Modal stays mounted after `open` turns false until the exit has played.
  const [mounted, setMounted] = useState(open)
  const [height, setHeight] = useState(0)
  // 0 = hidden below the screen, 1 = fully up. `drag` adds the finger's pull on top.
  const [progress] = useState(() => new Animated.Value(0))
  const [drag] = useState(() => new Animated.Value(0))

  if (open && !mounted) setMounted(true)
  // Under Reduce Motion there is no exit to wait for. Each opening measures afresh.
  if (!open && mounted && reduce) {
    setMounted(false)
    setHeight(0)
  }

  useEffect(() => {
    if (!mounted) return
    if (open) {
      // Wait for the first layout so the slide starts exactly at the sheet's own height.
      if (height === 0) return
      drag.setValue(0)
      if (reduce) {
        progress.setValue(1)
        return
      }
      const anim = Animated.timing(progress, {
        toValue: 1,
        ...ENTER,
        useNativeDriver: true,
      })
      anim.start()
      return () => anim.stop()
    }
    if (reduce) {
      progress.setValue(0)
      return
    }
    const anim = Animated.timing(progress, {
      toValue: 0,
      ...EXIT,
      useNativeDriver: true,
    })
    anim.start(({ finished }) => {
      if (!finished) return
      setMounted(false)
      setHeight(0)
    })
    return () => anim.stop()
  }, [open, mounted, height, reduce, progress, drag])

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        // Down follows the finger; up gives a little, a third as far, then stops.
        onPanResponderMove: (_, g) => drag.setValue(g.dy > 0 ? g.dy : Math.max(g.dy / 3, -12)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > height * CLOSE_SHARE || g.vy > CLOSE_SPEED) {
            onClose()
          } else if (reduce) {
            drag.setValue(0)
          } else {
            Animated.spring(drag, {
              toValue: 0,
              speed: 20,
              bounciness: 0,
              useNativeDriver: true,
            }).start()
          }
        },
        onPanResponderTerminate: () => drag.setValue(0),
      }),
    [height, reduce, onClose, drag],
  )

  const travel = height || 2000
  const translateY = Animated.add(progress.interpolate({ inputRange: [0, 1], outputRange: [travel, 0] }), drag)
  const scrimOpacity = Animated.multiply(
    progress,
    drag.interpolate({
      inputRange: [0, travel],
      outputRange: [1, 0.3],
      extrapolate: 'clamp',
    }),
  )

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable
          style={{ flex: 1 }}
          onPress={onClose}
          disabled={!open}
          accessibilityLabel="Close"
          accessibilityRole="button"
        >
          <Animated.View style={{ flex: 1, opacity: scrimOpacity }}>
            <View flex={1} backgroundColor="scrim" />
          </Animated.View>
        </Pressable>
        <Animated.View
          style={{
            maxHeight: '88%',
            transform: [{ translateY }],
            opacity: height ? 1 : 0,
          }}
          onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        >
          <YStack
            flexShrink={1}
            backgroundColor={surface}
            borderTopLeftRadius={radii.xl}
            borderTopRightRadius={radii.xl}
            paddingHorizontal={20}
            paddingBottom={insets.bottom + 16}
          >
            {/* The drag zone: handle and title. The content below keeps its own scrolling. */}
            <View {...pan.panHandlers} paddingTop={10} marginBottom={subtitle ? 12 : 16}>
              <View
                alignSelf="center"
                width={32}
                height={4}
                borderRadius={2}
                backgroundColor="line"
                marginBottom={18}
              />
              <Headline role="heading">{title}</Headline>
              {subtitle}
            </View>
            {children}
          </YStack>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
