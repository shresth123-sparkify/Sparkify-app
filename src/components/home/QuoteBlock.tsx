import { useEffect, useMemo, useState } from 'react'
import { Animated, Easing, PanResponder, Platform, View as RNView } from 'react-native'
import { Text, View, XStack, YStack } from 'tamagui'

import { Headline, Supporting } from '@/components/ui/Typography'
import type { Quote } from '@/data/quotes'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { CARD_PADDING } from '@/theme/spacing'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'
import { useReduceMotion } from '@/hooks/useReduceMotion'

/** Timings (ms). */
const ENTER = 900
const EXIT = 220
const INVERT_DELAY = 560
const INVERT_DURATION = 560

/** Quote text is set under Headline but still large; the marks a step larger than it. */
const TEXT_SIZE = 19
const LINE_HEIGHT = 25
const MARK_SIZE = 26
/**
 * Every quote gets room for this many lines, so the panel is the same height
 * whichever quote it shows. Shorter quotes leave the spare lines empty below
 * them; the author always sits in the same place at the bottom right.
 * Quotes longer than this are filtered out in `src/data/quotes.ts`.
 */
const MAX_LINES = 4
const PAD = CARD_PADDING
/** Space between the hairlines and the quote (dp). Kept tight. */
const INNER_Y = 8

const easeOut = Easing.out(Easing.exp)

/**
 * Quote-change choreography: `exit` runs 0 → 1 on the old quote, then the new
 * quote is shown and `enter` runs 0 → 1.
 */
function useQuoteSwap(quote: Quote, reduce: boolean) {
  // The quote on screen lags behind the prop while the old one animates out.
  // With reduced motion there is no exit, so the new one shows at once.
  const [lagging, setShown] = useState(quote)
  const shown = reduce ? quote : lagging
  const [enter] = useState(() => new Animated.Value(0))
  const [exit] = useState(() => new Animated.Value(0))

  useEffect(() => {
    exit.setValue(0)
    if (reduce) {
      enter.setValue(1)
      return
    }
    enter.setValue(0)
    const anim = Animated.timing(enter, {
      toValue: 1,
      duration: ENTER,
      easing: Easing.linear,
      useNativeDriver: true,
    })
    anim.start()
    return () => anim.stop()
  }, [shown, reduce, enter, exit])

  useEffect(() => {
    if (reduce || quote.text === shown.text) return
    const anim = Animated.timing(exit, {
      toValue: 1,
      duration: EXIT,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    })
    anim.start(({ finished }) => {
      if (finished) setShown(quote)
    })
    return () => anim.stop()
  }, [quote, shown, reduce, exit])

  return { shown, enter, exit }
}

/** Map the slice [from, to] of a linear 0 → 1 timeline onto an exponential ease-out. */
function slice(v: Animated.Value, from: number, to: number) {
  const steps = [0, 0.15, 0.35, 0.6, 1]
  return v.interpolate({
    inputRange: steps.map((s) => from + (to - from) * s),
    outputRange: steps.map((s) => easeOut(s)),
    extrapolate: 'clamp',
  })
}

/**
 * The author line: a dark brown bar wipes across the name left to right,
 * showing it inverted (light on brown), then wipes off the same way and leaves
 * the name in its normal colours. The dash beside it fades in meanwhile.
 * Mount it with a `key` per quote so each new author plays it again.
 */
function AuthorLine({ name, delay, reduce }: { name: string; delay: number; reduce: boolean }) {
  const { palette } = useAppTheme()
  const [progress] = useState(() => new Animated.Value(0))
  const [nameWidth, setNameWidth] = useState(0)

  useEffect(() => {
    if (reduce) {
      progress.setValue(1)
      return
    }
    // Width and position are animated, so this runs on the JS thread; it is one short line of text.
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(progress, {
        toValue: 1,
        duration: INVERT_DURATION,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }),
    ])
    anim.start()
    return () => anim.stop()
  }, [progress, delay, reduce])

  // 0 → 0.5: the bar grows from the left over the name. 0.5 → 1: it leaves from the left.
  const barLeft = progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0, nameWidth] })
  const barWidth = progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, nameWidth, 0] })
  const nameOpacity = progress.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [0, 0, 1, 1] })
  const dashOpacity = progress.interpolate({ inputRange: [0, 0.6], outputRange: [0, 1], extrapolate: 'clamp' })

  return (
    <XStack alignItems="center" justifyContent="flex-end" gap={10}>
      <Animated.View style={{ opacity: dashOpacity }}>
        <View width={20} height={2} borderRadius={1} backgroundColor="quoteRule" />
      </Animated.View>
      <View position="relative" flexShrink={1} onLayout={(e) => setNameWidth(e.nativeEvent.layout.width)}>
        <Animated.View style={{ opacity: nameOpacity }}>
          <Supporting color="quoteAuthor" fontFamily={fonts.bodySemi} numberOfLines={1}>
            {name}
          </Supporting>
        </Animated.View>
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: barLeft,
            width: barWidth,
            overflow: 'hidden',
            backgroundColor: palette.quoteAuthor,
          }}
        >
          {/* The inverted copy stays still while the bar slides over it. */}
          <Animated.View style={{ width: nameWidth, transform: [{ translateX: Animated.multiply(barLeft, -1) }] }}>
            <Supporting color="quote" fontFamily={fonts.bodySemi} numberOfLines={1}>
              {name}
            </Supporting>
          </Animated.View>
        </Animated.View>
      </View>
    </XStack>
  )
}

type Box = { x: number; y: number; width: number }

/** How far a swipe must travel sideways (dp), or how fast (dp/ms), to count. */
const SWIPE_DISTANCE = 48
const SWIPE_SPEED = 0.5

/**
 * Horizontal swipes on the quote panel: left for the next quote, right for
 * the previous. A swipe works like a tap: nothing follows the finger; once
 * it ends, the quote changes with its usual animation. It only claims the
 * touch once the movement is clearly sideways, so pull-to-refresh still works.
 */
function useSwipe(onStep: ((step: 1 | -1) => void) | undefined) {
  // `onStep` should be stable (see Home's useCallback) so a swipe is never cut off by a rebuilt responder.
  return useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => !!onStep && Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) >= SWIPE_DISTANCE || Math.abs(g.vx) > SWIPE_SPEED) onStep?.(g.dx < 0 ? 1 : -1)
        },
      }).panHandlers,
    [onStep],
  )
}

/**
 * The motivational quote: an almanac entry on its own panel (`quote`, deep
 * earth brown in the light theme), set in Headline (`quoteInk`) between two
 * hairlines, with large quotation marks in `quoteRule` and the author
 * (`quoteAuthor`) set right after a short rule.
 *
 * Motion: the hairlines draw outward from the centre while the words do the
 * opposite, sliding in from the panel's edges toward the centre, one line
 * after another (words left of centre come from the left, the rest from the
 * right). Then the author's name is wiped in by an inverted brown bar while its dash fades in. When the
 * minute brings a new quote, the words slide back out and the hairlines close. With reduced motion
 * everything appears at once.
 */
export function QuoteBlock({
  quote,
  fill = false,
  onContentHeight,
  onStep,
}: {
  quote: Quote
  /** Stretch the panel to fill its parent's height, the quote held in its vertical centre. */
  fill?: boolean
  /** The panel's natural height (its text and padding), which does not change when it stretches. */
  onContentHeight?: (height: number) => void
  /** Called with +1 when the panel is swiped left (next quote) and -1 when swiped right (previous). */
  onStep?: (step: 1 | -1) => void
}) {
  const { palette } = useAppTheme()
  const reduce = useReduceMotion()
  const { shown, enter, exit } = useQuoteSwap(quote, reduce)
  const words = useMemo(() => shown.text.split(/\s+/), [shown])
  const swipeHandlers = useSwipe(onStep)

  // Where each word landed, so it knows which edge to come from and which line it is on.
  const [width, setWidth] = useState(0)
  const [layout, setLayout] = useState<{
    text: string
    boxes: Record<number, Box>
  }>({ text: '', boxes: {} })
  const boxes = layout.text === shown.text ? layout.boxes : {}
  const lineTops = [...new Set(Object.values(boxes).map((b) => Math.round(b.y)))].sort((a, b) => a - b)

  const rules = Animated.subtract(slice(enter, 0, 0.45), exit)
  const fadeOut = Animated.subtract(1, exit)

  const rule = (
    <Animated.View
      style={{
        height: 1,
        backgroundColor: palette.quoteRule,
        transform: [{ scaleX: rules }],
      }}
    />
  )
  // A flex item beside its word, on the Headline line height, so the larger
  // mark lines up with the hairlines without pushing its line down.
  const mark = (glyph: string) => (
    <Text fontFamily={fonts.display} fontSize={MARK_SIZE} lineHeight={lh(LINE_HEIGHT)} color="quoteRule">
      {glyph}
    </Text>
  )

  return (
    // The swipe handlers sit on a React Native view: Tamagui's web views don't take responder props.
    <RNView style={fill ? { flex: 1 } : undefined} {...swipeHandlers}>
      <View
        backgroundColor="quote"
        borderRadius={radii.lg}
        overflow="hidden"
        paddingHorizontal={PAD}
        paddingVertical={PAD}
        flex={fill ? 1 : undefined}
        justifyContent="center"
      >
        <YStack
          accessible
          role="group"
          aria-label={`Quote: ${shown.text} By ${shown.author}`}
          // Screen-reader swipe actions are native only: Tamagui's web views pass these props to the DOM.
          {...(onStep && Platform.OS !== 'web'
            ? {
                accessibilityHint: 'Swipe left or right for another quote',
                accessibilityActions: [
                  { name: 'increment', label: 'Next quote' },
                  { name: 'decrement', label: 'Previous quote' },
                ],
                onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) =>
                  onStep(e.nativeEvent.actionName === 'decrement' ? -1 : 1),
              }
            : {})}
          onLayout={(e) => onContentHeight?.(e.nativeEvent.layout.height + PAD * 2)}
        >
          {rule}

          <YStack paddingVertical={INNER_Y}>
            <XStack
              flexWrap="wrap"
              alignContent="flex-start"
              minHeight={LINE_HEIGHT * MAX_LINES}
              onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
              {words.map((word, i) => {
                const box = boxes[i]
                const line = box ? lineTops.indexOf(Math.round(box.y)) : 0
                // Start just past the panel's edge on the word's own side.
                const fromLeft = !box || box.x + box.width / 2 < width / 2
                const distance = box ? (fromLeft ? -(box.x + box.width + PAD) : width - box.x + PAD) : -40
                const start = 0.12 + Math.min(line, 4) * 0.1
                const p = slice(enter, start, start + 0.5)

                return (
                  <Animated.View
                    key={`${shown.text}-${i}`}
                    onLayout={(e) => {
                      const { x, y, width: w } = e.nativeEvent.layout
                      setLayout((prev) => ({
                        text: shown.text,
                        boxes: {
                          ...(prev.text === shown.text ? prev.boxes : {}),
                          [i]: { x, y, width: w },
                        },
                      }))
                    }}
                    style={{
                      marginRight: 6,
                      flexDirection: 'row',
                      opacity: Animated.subtract(
                        p.interpolate({
                          inputRange: [0, 0.3],
                          outputRange: [0, 1],
                          extrapolate: 'clamp',
                        }),
                        exit,
                      ),
                      transform: [
                        {
                          translateX: Animated.add(
                            p.interpolate({
                              inputRange: [0, 1],
                              outputRange: [distance, 0],
                            }),
                            exit.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, distance],
                            }),
                          ),
                        },
                      ],
                    }}
                  >
                    {i === 0 ? mark('“') : null}
                    <Headline color="quoteInk" fontSize={TEXT_SIZE} lineHeight={lh(LINE_HEIGHT)}>
                      {word}
                    </Headline>
                    {i === words.length - 1 ? mark('”') : null}
                  </Animated.View>
                )
              })}
            </XStack>

            <Animated.View style={{ opacity: fadeOut }}>
              <YStack marginTop={6} alignSelf="flex-end">
                <AuthorLine key={shown.text} name={shown.author} delay={INVERT_DELAY} reduce={reduce} />
              </YStack>
            </Animated.View>
          </YStack>

          {rule}
        </YStack>
      </View>
    </RNView>
  )
}
