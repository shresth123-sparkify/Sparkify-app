import { ArrowLeft } from 'lucide-react-native'
import { useEffect, useState, type ReactNode } from 'react'
import { ActivityIndicator, Animated, Easing, Pressable } from 'react-native'
import { Text, View, XStack, YStack } from 'tamagui'

import { SchoolMark } from '@/components/ui/SchoolMark'
import { Body, BodyStrong, Title } from '@/components/ui/Typography'
import type { ExamResult } from '@/data/rankings'
import { changeSentence, encouragement, needsEncouragement, ordinal, ordinalSuffix } from '@/features/rankings/format'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

type NextExam = { name: string; month: string } | null

/**
 * The school mark beside the rank numeral (dp). The numeral's digits are about 101dp tall
 * (0.745 of its 136 size), starting about 22dp below its line top. A circle looks smaller than
 * a digit of the same height, so the mark is a little taller and centred on the digits.
 */
const MARK_SIZE = 112
const MARK_TOP = 17

type Props = {
  /** Space above the content, for the status bar: the block runs to the top edge. */
  topInset: number
  /** The block's content: a result, the empty state, or a loading or error message. */
  children: ReactNode
  /** Shows a back arrow at the left of the title (the page opens from the Apps grid). */
  onBack?: () => void
}

/** The page's one green block. It always keeps its title, so the page never jumps between states. */
export function RankBlock({ topInset, children, onBack }: Props) {
  const { palette } = useAppTheme()
  return (
    <YStack backgroundColor="accent" paddingTop={topInset + 16} paddingBottom={24}>
      <YStack width="100%" maxWidth={640} alignSelf="center" paddingHorizontal={20}>
        {/* The back arrow floats beside the title, so the title stays centred and the block keeps its height. */}
        <View position="relative">
          <Title role="heading" color="accentInk" textAlign="center" fontSize={24} lineHeight={lh(30)}>
            Rankings
          </Title>
          {onBack ? (
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Back"
              android_ripple={{ color: palette.accentOverlay, borderless: true, radius: 24 }}
              style={{ position: 'absolute', left: -12, top: -9, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
            >
              <ArrowLeft size={24} color={palette.accentInk} strokeWidth={2} />
            </Pressable>
          ) : null}
        </View>
        {children}
      </YStack>
    </YStack>
  )
}

type ResultProps = {
  result: ExamResult
  /** Named after a drop, on the latest exam only */
  nextExam: NextExam
  /** Opacity, so the result fades in with the rest of the page when the exam changes */
  fade?: Animated.Value
  /** Changes when another exam is shown or you come back to the tab, so the numeral plays again */
  revealKey: string
}

/** The rank as a big numeral, the sentence about it, and the marks. */
export function RankResult({ result, nextExam, fade, revealKey }: ResultProps) {
  return (
    <Animated.View style={{ opacity: fade ?? 1 }}>
      <Ranked result={result} nextExam={nextExam} revealKey={revealKey} />
    </Animated.View>
  )
}

function Ranked({ result, nextExam, revealKey }: { result: ExamResult; nextExam: NextExam; revealKey: string }) {
  const { palette } = useAppTheme()
  const { me, exam, rankedCount } = result
  // Bad news never stands alone: a fall or a low rank gets one true, positive fact beside it.
  const kindWord = needsEncouragement(result) ? encouragement(result) : null
  const spoken =
    me.rank !== null
      ? `${me.tied ? 'Joint ' : ''}${ordinal(me.rank)} of ${rankedCount} in ${exam.name}`
      : `Not ranked in ${exam.name}`

  return (
    <YStack>
      {me.rank !== null ? (
        // The numeral's line box has ~21dp of empty space above its digits, so a small negative
        // margin leaves about 13dp of visible gap below the title.
        <XStack alignItems="flex-start" marginTop={-8} accessible aria-label={spoken}>
          {me.tied ? (
            <Text fontFamily="display" fontSize={24} lineHeight={lh(30)} color="accentInk" marginTop={10} marginRight={8} maxFontSizeMultiplier={1.3}>
              Joint
            </Text>
          ) : null}
          <RankNumeral rank={me.rank} revealKey={revealKey} />
          {/* The suffix's tall letters (t, h) line up with the top of the numeral's digits
              (about 0.155 of the numeral's size below its line top); scaled with it at large text sizes. */}
          <Text fontFamily="display" fontSize={32} lineHeight={lh(32)} color="accentInk" marginLeft={4} marginTop={14} maxFontSizeMultiplier={1.15}>
            {ordinalSuffix(me.rank)}
          </Text>
          {/* The school mark fills the space right of the numeral. It sits in the leftover width and
              shrinks (down to nothing) when a long rank like "Joint 38th" needs the room. */}
          <XStack flex={1} minWidth={0} marginTop={MARK_TOP} justifyContent="flex-end" paddingLeft={12}>
            <YStack width="100%" maxWidth={MARK_SIZE} aspectRatio={1}>
              <SchoolMark fill={palette.accentInk} ink={palette.accent} />
            </YStack>
          </XStack>
        </XStack>
      ) : (
        <Text fontFamily="display" fontSize={40} lineHeight={lh(48)} color="accentInk" marginTop={20} maxFontSizeMultiplier={1.3}>
          Not ranked
        </Text>
      )}

      <Text fontFamily="heading" fontSize={18} lineHeight={lh(24)} color="accentInk" marginTop={8}>
        {changeSentence(me.change, exam.name, nextExam)}
      </Text>
      {kindWord ? (
        <Body color="accentInk" marginTop={8}>
          {kindWord}
        </Body>
      ) : null}
    </YStack>
  )
}

/** How long the count takes, whatever the rank (ms). */
const COUNT_DURATION = 500
/** About how many numbers the count shows on its way; bigger ranks jump further per step. */
const COUNT_STEPS = 8

/**
 * The rank counts up from 1 to its value, like a scoreboard, each time it is
 * revealed. Every rank takes the same time: the count shows about
 * `COUNT_STEPS` numbers, so 7th steps 1, 2, 3 … 7 while 38th jumps by 5
 * (1, 6, 11 … 36, 38). It always lands on the exact rank. Plays again on
 * `revealKey`; under Reduce Motion the rank is simply there.
 */
function RankNumeral({ rank, revealKey }: { rank: number; revealKey: string }) {
  const reduce = useReduceMotion()
  const [count] = useState(() => new Animated.Value(1))
  const [counted, setCounted] = useState(1)
  // Under Reduce Motion the count is skipped and the rank shows as it is.
  const shown = reduce ? rank : counted

  useEffect(() => {
    if (reduce) return
    // The jump between shown numbers: 1 for small ranks, +2, +3 … as the rank grows.
    const step = Math.max(1, Math.ceil((rank - 1) / COUNT_STEPS))
    // The number follows the animated value in whole steps from 1, landing exactly on the rank.
    const sub = count.addListener(({ value }) =>
      setCounted(value >= rank ? rank : 1 + Math.floor((value - 1) / step) * step),
    )
    count.setValue(1)
    const anim = Animated.timing(count, {
      toValue: rank,
      duration: COUNT_DURATION,
      // A gentle ease-out, so the last steps don't crawl.
      easing: Easing.out(Easing.quad),
      // The number itself changes, so this runs on the JS thread; it is one line of text.
      useNativeDriver: false,
    })
    anim.start()
    return () => {
      anim.stop()
      count.removeListener(sub)
    }
  }, [revealKey, reduce, rank, count])

  return (
    // Hidden from screen readers: the row's label already says the rank once.
    <Text
      aria-hidden
      fontFamily="display"
      fontSize={136}
      lineHeight={lh(136)}
      letterSpacing={-5}
      color="accentInk"
      maxFontSizeMultiplier={1.15}
      numberOfLines={1}
      // Every digit takes the same width, so the number doesn't wobble as it counts.
      fontVariant={['tabular-nums']}
    >
      {shown}
    </Text>
  )
}

/** Before the first results of the year. */
export function RankEmpty({ nextExam }: { nextExam: NextExam }) {
  return (
    <YStack marginTop={28} gap={8}>
      <Text fontFamily="display" fontSize={40} lineHeight={lh(48)} color="accentInk" maxFontSizeMultiplier={1.3}>
        No ranks yet
      </Text>
      <Body color="onAccentMuted">
        {nextExam
          ? `Your first rank of the year appears here when ${nextExam.name} results come out (${nextExam.month}).`
          : 'Your rank appears here when results come out.'}
      </Body>
    </YStack>
  )
}

type MessageProps = {
  title: string
  body?: string
  /** Shows a spinner beside the title while something loads */
  busy?: boolean
  /** e.g. Try again */
  action?: { label: string; onPress: () => void }
}

/** Loading, or a load that failed, said in the block's own type and colours. */
export function RankMessage({ title, body, busy, action }: MessageProps) {
  const { palette } = useAppTheme()
  return (
    <YStack marginTop={28} gap={8} aria-live="polite">
      <XStack alignItems="center" gap={12}>
        {busy ? <ActivityIndicator color={palette.accentInk} /> : null}
        <Text flexShrink={1} fontFamily="display" fontSize={28} lineHeight={lh(34)} color="accentInk" maxFontSizeMultiplier={1.3}>
          {title}
        </Text>
      </XStack>
      {body ? <Body color="onAccentMuted">{body}</Body> : null}
      {action ? (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          android_ripple={{ color: palette.accentSoft }}
          style={{ alignSelf: 'flex-start', marginTop: 8, minHeight: 48, paddingHorizontal: 20, justifyContent: 'center', borderRadius: radii.md, backgroundColor: palette.accentInk }}
        >
          <BodyStrong color="accent">{action.label}</BodyStrong>
        </Pressable>
      ) : null}
    </YStack>
  )
}
