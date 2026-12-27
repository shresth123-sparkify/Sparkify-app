import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { Text, XStack, YStack } from 'tamagui'

import { Body, BodyStrong, Label, Supporting } from '@/components/ui/Typography'
import type { RankedStudent } from '@/data/rankings'
import { ordinal } from '@/features/rankings/format'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { radii } from '@/theme/radii'
import { lh } from '@/theme/units'

type Props = {
  podium: RankedStudent[]
  around: RankedStudent[]
  /** Places left out between the podium and the rows around the student */
  hidden: { fromRank: number; toRank: number } | null
  /** Changes when another exam's result is shown, so the podium is called up again */
  revealKey: string
}

/**
 * The podium as three vertical bars, 2, 1, 3 from the left. Each bar's height
 * is its step on the podium (the top three's percentages are usually within a
 * point or two, so true-to-scale bars would look level); the percentage is
 * written on the bar, so the numbers carry the comparison.
 * The podium and the rows around you use the secondary (earth-brown) colours,
 * so the green stays with the rank block above. Only first place takes the
 * brown tint; second and third stand on the plain card colour.
 */
const STEPS = {
  1: { height: 132, size: 32, fill: 'secondarySoft', ink: 'secondaryInk' },
  2: { height: 104, size: 28, fill: 'card', ink: 'secondaryInk' },
  3: { height: 84, size: 24, fill: 'card', ink: 'secondaryInk' },
} as const

/** Far enough below the floor line to hide the tallest column (name, "Joint", bar). */
const BELOW_STAGE = 220
/** When each place is called up, in ms: third first, then second, then first. */
const CALL_ORDER = { 3: 0, 2: 180, 1: 360 } as const

/**
 * Prize-giving: the three are called up onto the stage, third, second, then
 * first, each rising out of the floor line. Runs when a result is first shown
 * and when another exam's result replaces it. Under Reduce Motion they are
 * simply there.
 */
function usePodiumCall(revealKey: string) {
  const reduce = useReduceMotion()
  const [rise] = useState(() => ({
    1: new Animated.Value(0),
    2: new Animated.Value(0),
    3: new Animated.Value(0),
  }))
  useEffect(() => {
    const places = [1, 2, 3] as const
    if (reduce) {
      places.forEach((p) => rise[p].setValue(1))
      return
    }
    places.forEach((p) => rise[p].setValue(0))
    const anim = Animated.parallel(
      places.map((p) =>
        Animated.timing(rise[p], {
          toValue: 1,
          delay: CALL_ORDER[p],
          duration: p === 1 ? 620 : 520,
          easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }),
      ),
    )
    anim.start()
    return () => anim.stop()
  }, [revealKey, reduce, rise])
  return (place: 1 | 2 | 3) => ({
    flex: 1,
    transform: [
      {
        translateY: rise[place].interpolate({
          inputRange: [0, 1],
          outputRange: [BELOW_STAGE, 0],
        }),
      },
    ],
  })
}

/** "4th not shown", "4th to 9th not shown" */
const hiddenLabel = ({ fromRank, toRank }: { fromRank: number; toRank: number }) =>
  fromRank === toRank ? `${ordinal(fromRank)} not shown` : `${ordinal(fromRank)} to ${ordinal(toRank)} not shown`

/** The top three, then the three places above the student, the student, and two below. */
export function TopThree({ podium, around, hidden, revealKey }: Props) {
  const riseStyle = usePodiumCall(revealKey)
  // Screen positions follow order (2, 1, 3); the step follows the rank, so
  // students who tie stand on the same step, e.g. two at 1st both stand tallest.
  const [first, second, third] = podium
  const placeOf = (s: RankedStudent) => Math.min(3, Math.max(1, s.rank)) as 1 | 2 | 3
  const stepOf = (s: RankedStudent) => STEPS[placeOf(s)]
  const columns = [second, first, third].map((student) => student && { student, step: stepOf(student) })
  // Anyone else tied on the third step is listed under the podium.
  const extraOnPodium = podium.slice(3)
  const rows = [...extraOnPodium, ...around]

  return (
    <YStack gap={16}>
      {/* The floor line is the stage edge: columns rise out of it, so the row clips them. */}
      <XStack alignItems="flex-end" gap={8} borderBottomWidth={2} borderColor="ink" overflow="hidden">
        {columns.map((col, i) =>
          col ? (
            <Animated.View key={col.student.roll} style={riseStyle(placeOf(col.student))}>
              <YStack
                alignItems="center"
                gap={6}
                accessible
                aria-label={`${col.student.tied ? 'Joint ' : ''}${ordinal(col.student.rank)}, ${col.student.isMe ? 'you' : col.student.name}, ${col.student.percent} percent`}
              >
                {col.student.isMe ? (
                  // Your place on the podium gets the same brown tint as your card below.
                  <Label
                    color="secondaryInk"
                    backgroundColor="secondarySoft"
                    fontSize={13}
                    lineHeight={lh(18)}
                    paddingHorizontal={10}
                    paddingVertical={2}
                    borderRadius={radii.full}
                    overflow="hidden"
                  >
                    You
                  </Label>
                ) : (
                  <Label color="ink" fontSize={13} lineHeight={lh(18)} textAlign="center">
                    {col.student.name}
                  </Label>
                )}
                {col.student.tied ? (
                  <Label fontFamily="body" textAlign="center" marginTop={-4}>
                    Joint
                  </Label>
                ) : null}
                <YStack
                  width="100%"
                  minHeight={col.step.height}
                  backgroundColor={col.step.fill}
                  borderTopLeftRadius={radii.md}
                  borderTopRightRadius={radii.md}
                  alignItems="center"
                  paddingTop={10}
                  paddingBottom={8}
                  gap={2}
                >
                  <Text
                    fontFamily="display"
                    fontSize={col.step.size}
                    lineHeight={lh(col.step.size + 4)}
                    color={col.step.ink}
                    maxFontSizeMultiplier={1.2}
                  >
                    {col.student.rank}
                  </Text>
                  <Text fontFamily="heading" fontSize={15} lineHeight={lh(20)} color={col.step.ink}>
                    {col.student.percent.toFixed(2)}%
                  </Text>
                </YStack>
              </YStack>
            </Animated.View>
          ) : (
            <YStack key={`empty-${i}`} flex={1} />
          ),
        )}
      </XStack>

      {rows.length > 0 ? (
        <YStack>
          {hidden ? (
            <XStack minHeight={40} paddingHorizontal={8} alignItems="center" gap={14} borderBottomWidth={1} borderColor="line">
              <Supporting flex={1} paddingLeft={42}>
                {hiddenLabel(hidden)}
              </Supporting>
            </XStack>
          ) : null}
          {rows.map((s) =>
            s.isMe ? (
              // Your place is a card (the tint says it's you): your rank, name and percentage, larger.
              <XStack
                key={s.roll}
                minHeight={64}
                marginVertical={8}
                // Rank, name and percentage line up with the rows above and below (8 + 28 + 14).
                paddingLeft={10}
                paddingRight={8}
                paddingVertical={12}
                alignItems="center"
                gap={12}
                borderRadius={radii.lg}
                backgroundColor="secondarySoft"
                accessible
                aria-label={`${s.tied ? 'Joint ' : ''}${ordinal(s.rank)}, you, ${s.name}, ${s.percent.toFixed(2)} percent`}
              >
                <Text fontFamily="display" fontSize={22} lineHeight={lh(28)} minWidth={28} color="secondaryInk">
                  {s.rank}
                </Text>
                <BodyStrong flex={1} color="secondaryInk">
                  {s.name}
                </BodyStrong>
                <Text fontFamily="display" fontSize={22} lineHeight={lh(28)} color="secondaryInk">
                  {s.percent.toFixed(2)}%
                </Text>
              </XStack>
            ) : (
              <XStack
                key={s.roll}
                minHeight={48}
                paddingHorizontal={8}
                paddingVertical={10}
                alignItems="center"
                gap={14}
                borderBottomWidth={1}
                borderColor="line"
                accessible
                aria-label={`${s.tied ? 'Joint ' : ''}${ordinal(s.rank)}, ${s.name}, ${Math.round(s.percent)} percent`}
              >
                <Text fontFamily="display" fontSize={15} lineHeight={lh(21)} minWidth={28} color="ink">
                  {s.rank}
                </Text>
                <Body flex={1}>{s.name}</Body>
                {/* Neighbours to the whole percent; the podium and your card show two decimals. */}
                <Text fontFamily="heading" fontSize={17} lineHeight={lh(22)} color="secondaryInk">
                  {Math.round(s.percent)}%
                </Text>
              </XStack>
            ),
          )}
        </YStack>
      ) : null}

    </YStack>
  )
}
