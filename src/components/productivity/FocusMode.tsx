import { useKeepAwake } from 'expo-keep-awake'
import { StatusBar } from 'expo-status-bar'
import { ChevronDown, Pause, Play, Square } from 'lucide-react-native'
import { Modal, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text, View, XStack, YStack } from 'tamagui'

import { PressScale } from '@/components/ui/PressScale'
import { Body, BodyStrong, Supporting } from '@/components/ui/Typography'
import { useProductivity } from '@/features/productivity/ProductivityContext'
import { POMODORO, elapsed, formatClock, lengthsOf, phaseLength, roundInSet, shownTime, spokenClock } from '@/features/productivity/timer'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

const TABULAR = ['tabular-nums'] as const

/**
 * The whole screen while a session runs: the time, the subject and the
 * controls, nothing else. Back (or "Hide") leaves the session running and
 * returns to the tab, where the green block shows it.
 */
/** Keeps the screen on while it is mounted (only while a session runs in Focus mode). */
function StayAwake() {
  useKeepAwake('spdash-focus', { suppressDeactivateWarnings: true })
  return null
}

export function FocusMode() {
  const { timer, now, focusOpen, setFocusOpen, pauseTimer, resumeTimer, stopTimer, todayMinutes, goal } = useProductivity()
  const { palette } = useAppTheme()
  const insets = useSafeAreaInsets()
  const reduce = useReduceMotion()

  if (timer.status === 'idle') return null

  const pomodoro = timer.mode === 'pomodoro'
  const t = shownTime(timer, now)
  const onBreak = timer.phase !== 'focus'
  // A break has ended and the next round waits to be started.
  const waiting = pomodoro && timer.status === 'paused' && timer.banked === 0 && timer.round > 1
  const progress = pomodoro ? Math.min(1, elapsed(timer, now) / phaseLength(timer.phase, lengthsOf(timer))) : null

  const heading = !pomodoro
    ? 'Stopwatch'
    : waiting
      ? `Break over · round ${roundInSet(timer.round)} of ${POMODORO.roundsPerSet} next`
      : onBreak
        ? timer.phase === 'short'
          ? 'Short break'
          : 'Long break'
        : `Focus · round ${roundInSet(timer.round)} of ${POMODORO.roundsPerSet}`

  const hide = () => setFocusOpen(false)

  return (
    <Modal visible={focusOpen} animationType={reduce ? 'none' : 'slide'} onRequestClose={hide} statusBarTranslucent navigationBarTranslucent>
      <StatusBar style="light" />
      {timer.status === 'running' ? <StayAwake /> : null}
      <YStack flex={1} backgroundColor="accent" paddingTop={insets.top + 8} paddingBottom={insets.bottom + 24} paddingHorizontal={20}>
        <XStack alignItems="center" justifyContent="space-between">
          <Pressable
            onPress={hide}
            accessibilityRole="button"
            accessibilityLabel="Hide focus mode. The timer keeps running"
            style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: -6, paddingHorizontal: 6 }}
          >
            <ChevronDown size={22} color={palette.accentInk} strokeWidth={2} />
            <BodyStrong color="accentInk">Hide</BodyStrong>
          </Pressable>
          <Supporting color="onAccentMuted" fontVariant={[...TABULAR]}>
            {todayMinutes} of {goal} min today
          </Supporting>
        </XStack>

        <YStack flex={1} alignItems="center" justifyContent="center" gap={10}>
          <Text fontFamily={fonts.heading} fontSize={22} lineHeight={lh(28)} color="accentInk" textAlign="center">
            {timer.subject}
          </Text>
          <Supporting color="onAccentMuted" textAlign="center">
            {heading}
            {timer.status === 'paused' && !waiting ? ' · paused' : ''}
          </Supporting>
          <Text
            fontFamily={fonts.display}
            fontSize={88}
            lineHeight={lh(96)}
            letterSpacing={-2}
            color="accentInk"
            fontVariant={[...TABULAR]}
            numberOfLines={1}
            adjustsFontSizeToFit
            aria-label={pomodoro ? `${spokenClock(t)} left` : `${spokenClock(t)} so far`}
          >
            {formatClock(t)}
          </Text>
          {progress !== null ? (
            <YStack width="76%" maxWidth={360} gap={14} marginTop={10} alignItems="center">
              <View alignSelf="stretch" height={10} borderRadius={5} backgroundColor="accentOverlay" overflow="hidden">
                <View
                  height={10}
                  width={`${progress * 100}%`}
                  borderRadius={5}
                  backgroundColor={onBreak ? palette.onAccentChange : palette.accentInk}
                />
              </View>
              {/* Where this round sits in the set of four: done rounds filled, this one ringed. */}
              <XStack gap={10} aria-hidden>
                {Array.from({ length: POMODORO.roundsPerSet }, (_, i) => {
                  const r = roundInSet(timer.round) - 1
                  const done = i < r || (i === r && onBreak)
                  const current = i === r && !done
                  return (
                    <View
                      key={i}
                      width={12}
                      height={12}
                      borderRadius={6}
                      borderWidth={2}
                      borderColor={done || current ? palette.accentInk : palette.accentLine}
                      backgroundColor={done ? palette.accentInk : 'transparent'}
                    />
                  )
                })}
              </XStack>
            </YStack>
          ) : null}
          {onBreak ? (
            <Body color="accentInk" textAlign="center" marginTop={12} maxWidth={300}>
              {'Stand up, drink some water,\nrest your eyes.'}
            </Body>
          ) : null}
        </YStack>

        <XStack gap={12}>
          <Pressable
            onPress={stopTimer}
            accessibilityRole="button"
            accessibilityLabel={onBreak ? 'End session' : 'Stop and save'}
            style={{
              minHeight: 56,
              paddingHorizontal: 20,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: palette.accentLine,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Square size={16} color={palette.accentInk} fill={palette.accentInk} strokeWidth={2} />
            <BodyStrong color="accentInk">{onBreak ? 'End' : 'Stop'}</BodyStrong>
          </Pressable>
          <PressScale
            scaleTo={0.97}
            onPress={timer.status === 'running' ? pauseTimer : resumeTimer}
            accessibilityRole="button"
            android_ripple={{ color: palette.chip }}
            containerStyle={{ flex: 1 }}
            style={{
              minHeight: 56,
              borderRadius: radii.md,
              overflow: 'hidden',
              backgroundColor: palette.accentInk,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {timer.status === 'running' ? (
              <Pause size={18} color={palette.accent} fill={palette.accent} strokeWidth={2} />
            ) : (
              <Play size={18} color={palette.accent} fill={palette.accent} strokeWidth={2} />
            )}
            <BodyStrong fontSize={16} color="accent">
              {timer.status === 'running' ? 'Pause' : waiting ? `Start round ${roundInSet(timer.round)}` : 'Resume'}
            </BodyStrong>
          </PressScale>
        </XStack>
      </YStack>
    </Modal>
  )
}
