import { useEffect, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { Text, View, XStack, YStack } from 'tamagui'

import { BodyStrong, Headline, Label, Supporting } from '@/components/ui/Typography'
import { CLASSES_PER_DAY } from '@/data/home'
import {
  formatMinutesLeft,
  formatTime,
  periodSegments,
  type DayState,
} from '@/features/home/dayState'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { lh } from '@/theme/units'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

type Copy = {
  title: string
  tag?: string
  meta: string
  nextLabel?: string
  nextValue?: string
  aside?: string
  showBar: boolean
}

/** Turns the day state into the words the block shows. */
function copyFor(state: DayState, busPickup?: string): Copy {
  switch (state.kind) {
    case 'inSession': {
      const { current, next, minutesLeft } = state
      const nextParts = next
        ? { nextLabel: 'Next', nextValue: `${next.subject} · ${formatTime(next.start)}` }
        : { nextLabel: 'Last period today' }
      if (current.kind === 'class') {
        return {
          title: current.subject,
          tag: 'Now',
          meta: `Period ${current.number} of ${CLASSES_PER_DAY} · ${current.room} · ${current.teacher}`,
          ...nextParts,
          aside: formatMinutesLeft(minutesLeft),
          showBar: true,
        }
      }
      return {
        title: current.subject,
        tag: 'Now',
        meta:
          current.kind === 'lunch'
            ? `Back in class at ${formatTime(current.end)}`
            : `${current.room} · until ${formatTime(current.end)}`,
        ...nextParts,
        aside: formatMinutesLeft(minutesLeft),
        showBar: true,
      }
    }
    case 'beforeSchool':
      return {
        title: `School starts at ${formatTime(state.first.start)}`,
        tag: 'Today',
        meta: state.firstClass
          ? `Period 1 is ${state.firstClass.subject} · ${state.firstClass.room}`
          : 'Prayer first on the main ground',
        nextLabel: busPickup,
        showBar: true,
      }
    case 'afterSchool': {
      const n = state.dueTomorrow.length
      return {
        title: n ? `${n} due tomorrow` : 'Nothing due tomorrow',
        tag: 'After school',
        meta: n ? state.dueTomorrow.map((i) => i.title).join(', ') : 'All of today’s periods are done.',
        ...(state.tomorrowFirst
          ? { nextLabel: 'Tomorrow starts with', nextValue: `${state.tomorrowFirst.subject} · ${formatTime(state.tomorrowFirst.start)}` }
          : { nextLabel: 'No school tomorrow' }),
        showBar: true,
      }
    }
    case 'noSchool': {
      const d = state.nextSchoolDay
      return {
        title: 'No school today',
        meta: `Next school day: ${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`,
        ...(state.nextFirst
          ? { nextLabel: 'First period', nextValue: `${state.nextFirst.subject} · ${formatTime(state.nextFirst.start)}` }
          : {}),
        showBar: false,
      }
    }
  }
}

type Segment = ReturnType<typeof periodSegments>[number]

/** Segment fill timings (ms): each one draws in from the left, a beat after the one before. */
const FILL = 260
const FILL_STAGGER = 35

/**
 * One period on the bar: a track, with a fill that draws in from the left
 * when the period starts or finishes (and on first show, staggered by `index`).
 */
function PeriodSegment({ seg, index, reduce }: { seg: Segment; index: number; reduce: boolean }) {
  const filled = seg !== 'todo'
  const [fill] = useState(() => new Animated.Value(filled && reduce ? 1 : 0))
  const first = useRef(true)

  useEffect(() => {
    const delay = first.current ? index * FILL_STAGGER : 0
    first.current = false
    if (reduce || !filled) {
      fill.setValue(filled ? 1 : 0)
      return
    }
    const anim = Animated.timing(fill, {
      toValue: 1,
      duration: FILL,
      delay,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    })
    anim.start()
    return () => anim.stop()
  }, [filled, index, reduce, fill])

  return (
    <View flex={1} height={6} borderRadius={radii.xs} overflow="hidden" backgroundColor="accentOverlay">
      <Animated.View style={{ flex: 1, transformOrigin: 'left', transform: [{ scaleX: fill }] }}>
        <View flex={1} backgroundColor={seg === 'done' ? 'accentSoft' : 'accentInk'} />
      </Animated.View>
    </View>
  )
}

function PeriodBar({ state }: { state: DayState }) {
  const reduce = useReduceMotion()
  const segs = periodSegments(state)
  const done = segs.filter((s) => s === 'done').length
  const now = segs.indexOf('now')
  const label =
    now >= 0
      ? `Period ${now + 1} of ${CLASSES_PER_DAY} in progress, ${done} done`
      : `${done} of ${CLASSES_PER_DAY} periods done`

  return (
    <XStack gap={4} marginTop={16} accessible role="group" aria-label={label}>
      {segs.map((s, i) => (
        <PeriodSegment key={i} seg={s} index={i} reduce={reduce} />
      ))}
    </XStack>
  )
}

/**
 * When `key` changes (a new period, school ends), the block's heading and
 * meta fade up into place (200ms) so the change reads as news rather than a
 * jump. Nothing plays on first show; Home's entrance covers that.
 */
function useSwapIn(key: string) {
  const reduce = useReduceMotion()
  const [progress] = useState(() => new Animated.Value(1))
  const last = useRef(key)

  useEffect(() => {
    if (last.current === key) return
    last.current = key
    if (reduce) return
    progress.setValue(0)
    Animated.timing(progress, {
      toValue: 1,
      duration: 200,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start()
  }, [key, reduce, progress])

  return {
    opacity: progress,
    transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
  }
}

/**
 * The one focal block on Home: it knows what time it is and shows the single
 * most useful thing for that moment.
 */
/** `busPickup` is shown before school, e.g. "Bus 7 pickup at 7:10". */
export function LeadBlock({ state, busPickup }: { state: DayState; busPickup?: string }) {
  const c = copyFor(state, busPickup)
  const swap = useSwapIn(c.title)

  return (
    <YStack backgroundColor="accent" borderRadius={radii.lg} paddingHorizontal={18} paddingTop={18} paddingBottom={16}>
      <Animated.View style={swap}>
        <XStack alignItems="flex-start" gap={12}>
          <Headline color="accentInk" flex={1} role="heading">
            {c.title}
          </Headline>
          {c.tag ? (
            <View backgroundColor="accentSoft" borderRadius={radii.sm} paddingHorizontal={10} paddingVertical={4} marginTop={3}>
              <Label color="accentStrong">{c.tag}</Label>
            </View>
          ) : null}
        </XStack>
        <Supporting color="onAccentMuted" fontSize={14} lineHeight={lh(20)} marginTop={4}>
          {c.meta}
        </Supporting>
      </Animated.View>

      {c.showBar ? <PeriodBar state={state} /> : null}

      {c.nextLabel || c.aside ? (
        <XStack justifyContent="space-between" alignItems="flex-start" gap={12} marginTop={12}>
          <Supporting color="onAccentMuted" flexShrink={1}>
            {c.nextLabel}
            {c.nextValue ? (
              <>
                {': '}
                <Text fontFamily={fonts.bodySemi} color="accentInk">
                  {c.nextValue}
                </Text>
              </>
            ) : null}
          </Supporting>
          {c.aside ? <BodyStrong color="accentInk" fontSize={13} lineHeight={lh(18)}>{c.aside}</BodyStrong> : null}
        </XStack>
      ) : null}
    </YStack>
  )
}
