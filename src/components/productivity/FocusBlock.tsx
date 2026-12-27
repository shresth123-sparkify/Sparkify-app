import { ChevronDown, ChevronRight, Hourglass, Pause, Pencil, Play, Timer } from 'lucide-react-native'
import { useState, type ReactNode } from 'react'
import { Pressable } from 'react-native'
import { Text, View, XStack, YStack } from 'tamagui'

import { BottomSheet } from '@/components/ui/BottomSheet'
import { Choice, rowsOf } from '@/components/ui/ChoiceField'
import { PressScale } from '@/components/ui/PressScale'
import { BodyStrong, Label, Supporting } from '@/components/ui/Typography'
import { useProductivity } from '@/features/productivity/ProductivityContext'
import {
  POMODORO,
  formatClock,
  phaseLength,
  roundInSet,
  shownTime,
  spokenClock,
  type TimerMode,
} from '@/features/productivity/timer'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { CARD_PADDING } from '@/theme/spacing'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

import { LengthsSheet } from './LengthsSheet'

const TABULAR = ['tabular-nums'] as const

/** The round start/pause button beside the time (dp). */
const ACTION_SIZE = 68

const MODES: { id: TimerMode; label: string; Icon: typeof Timer }[] = [
  { id: 'pomodoro', label: 'Pomodoro', Icon: Hourglass },
  { id: 'stopwatch', label: 'Stopwatch', Icon: Timer },
]

/**
 * The page's one green block, kept compact so tonight's tasks stay on the
 * first screen. Top row: the subject (opens a picker) and, on the right,
 * Pomodoro/Stopwatch and the Pomodoro lengths. Below: the time, with a round
 * play button beside it that opens Focus mode. While a session runs with
 * Focus mode hidden, the same rows show it live, with Pause/Resume.
 */
export function FocusBlock() {
  const {
    timer,
    now,
    prefs,
    lengths,
    subjects,
    setMode,
    setSubject,
    startTimer,
    pauseTimer,
    resumeTimer,
    setFocusOpen,
  } = useProductivity()
  const { palette } = useAppTheme()
  const [editingLengths, setEditingLengths] = useState(false)
  const [choosingSubject, setChoosingSubject] = useState(false)

  if (timer.status !== 'idle') {
    const paused = timer.status === 'paused'
    // A break has ended and the next round waits to be started.
    const waiting = timer.mode === 'pomodoro' && paused && timer.banked === 0 && timer.round > 1
    const label =
      timer.mode === 'stopwatch'
        ? 'Stopwatch'
        : waiting
          ? `Break over · round ${roundInSet(timer.round)} next`
          : timer.phase === 'focus'
            ? `Round ${roundInSet(timer.round)} of ${POMODORO.roundsPerSet}`
            : timer.phase === 'short'
              ? 'Short break'
              : 'Long break'
    const t = shownTime(timer, now)
    const running = timer.status === 'running'
    const action = running ? 'Pause' : waiting ? `Start round ${roundInSet(timer.round)}` : 'Resume'
    return (
      <YStack backgroundColor="accent" borderRadius={radii.lg} padding={CARD_PADDING} paddingTop={16} paddingBottom={8} gap={6}>
        <XStack alignItems="center" gap={8} minHeight={40}>
          <Supporting color="onAccentMuted" numberOfLines={1} flexShrink={1}>
            {timer.subject} · {label}
          </Supporting>
          {paused && !waiting ? (
            <View backgroundColor="accentOverlay" borderRadius={radii.sm} paddingHorizontal={8} paddingVertical={2}>
              <Label color="accentInk">Paused</Label>
            </View>
          ) : null}
        </XStack>

        <XStack alignItems="center" gap={12}>
          <Text
            flex={1}
            fontFamily={fonts.display}
            fontSize={56}
            lineHeight={lh(62)}
            letterSpacing={-1}
            color="accentInk"
            fontVariant={[...TABULAR]}
            aria-label={`${spokenClock(t)} ${timer.mode === 'stopwatch' ? 'so far' : 'left'}${paused ? ', paused' : ''}`}
          >
            {formatClock(t)}
          </Text>
          <RoundAction label={action} onPress={running ? pauseTimer : resumeTimer}>
            {running ? (
              <Pause size={24} color={palette.accent} fill={palette.accent} strokeWidth={2} />
            ) : (
              <Play size={26} color={palette.accent} fill={palette.accent} strokeWidth={2} style={{ marginLeft: 3 }} />
            )}
          </RoundAction>
        </XStack>

        <Pressable
          onPress={() => setFocusOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Open focus mode"
          style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start' }}
        >
          <BodyStrong fontSize={14} color="accentInk">
            Focus mode
          </BodyStrong>
          <ChevronRight size={18} color={palette.accentInk} strokeWidth={2.25} />
        </Pressable>
      </YStack>
    )
  }

  const pomodoro = prefs.mode === 'pomodoro'
  const time = pomodoro ? phaseLength('focus', lengths) : 0

  return (
    <YStack backgroundColor="accent" borderRadius={radii.lg} padding={CARD_PADDING} paddingTop={16} gap={12}>
      <XStack alignItems="center" justifyContent="space-between" gap={8}>
        <Pressable
          onPress={() => setChoosingSubject(true)}
          accessibilityRole="button"
          accessibilityLabel={`Subject: ${prefs.subject}. Change subject`}
          android_ripple={{ color: palette.accentOverlay }}
          style={{
            minHeight: 40,
            paddingLeft: 14,
            paddingRight: 10,
            borderRadius: radii.md,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: palette.accentLine,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            flexShrink: 1,
          }}
        >
          <BodyStrong color="accentInk" numberOfLines={1} flexShrink={1}>
            {prefs.subject}
          </BodyStrong>
          <ChevronDown size={18} color={palette.accentInk} strokeWidth={2} />
        </Pressable>

        <XStack alignItems="center" gap={8}>
          <XStack backgroundColor="accentOverlay" borderRadius={radii.md} padding={3} role="radiogroup" aria-label="Timer type">
            {MODES.map(({ id, label, Icon }) => {
              const on = prefs.mode === id
              return (
                <Pressable
                  key={id}
                  onPress={() => setMode(id)}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked: on }}
                  // Drawn at 34dp; the slop makes the touch target 44dp.
                  hitSlop={{ top: 5, bottom: 5 }}
                  style={{
                    width: 38,
                    height: 34,
                    // Track is md (6) with 3 of padding, so the segment's corner is sm (4) to stay concentric.
                    borderRadius: radii.sm,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: on ? palette.onAccentPick : 'transparent',
                  }}
                >
                  <Icon size={17} color={on ? palette.onAccentPickInk : palette.accentInk} strokeWidth={2} />
                </Pressable>
              )
            })}
          </XStack>
          {/* Only Pomodoro has lengths to change. For the stopwatch it stays in
              place but hidden, so the switch beside it doesn't move. */}
          <Pressable
            onPress={() => setEditingLengths(true)}
            disabled={!pomodoro}
            importantForAccessibility={pomodoro ? 'auto' : 'no-hide-descendants'}
            accessibilityElementsHidden={!pomodoro}
            accessibilityRole="button"
            accessibilityLabel="Change Pomodoro lengths"
            hitSlop={2}
            android_ripple={{ color: palette.chip }}
            style={{
              width: 40,
              height: 40,
              borderRadius: radii.md,
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: palette.accentOverlay,
              opacity: pomodoro ? 1 : 0,
            }}
          >
            <Pencil size={18} color={palette.accentInk} strokeWidth={2} />
          </Pressable>
        </XStack>
      </XStack>

      <XStack alignItems="center" gap={12}>
        <YStack flex={1}>
          <Text
            fontFamily={fonts.display}
            fontSize={56}
            lineHeight={lh(62)}
            letterSpacing={-1}
            color="accentInk"
            fontVariant={[...TABULAR]}
            aria-label={pomodoro ? `${lengths.focus} minutes` : 'Counts up from zero'}
          >
            {formatClock(time)}
          </Text>
          {/* The switch is icons only, so this line names the mode in words. */}
          <Supporting color="onAccentMuted">
            {pomodoro ? `Pomodoro · then a ${lengths.short} min break` : 'Stopwatch · counts up'}
          </Supporting>
        </YStack>
        <RoundAction label={`Start focus on ${prefs.subject}`} onPress={() => startTimer()}>
          <Play size={26} color={palette.accent} fill={palette.accent} strokeWidth={2} style={{ marginLeft: 3 }} />
        </RoundAction>
      </XStack>

      <LengthsSheet open={editingLengths} onClose={() => setEditingLengths(false)} />
      <BottomSheet open={choosingSubject} title="Subject" onClose={() => setChoosingSubject(false)}>
        <YStack gap={8} role="radiogroup" aria-label="Subject">
          {rowsOf([...subjects], 2).map((row, r) => (
            <XStack key={r} gap={8}>
              {row.map((s) => (
                <View key={s} flex={1}>
                  <Choice
                    on={prefs.subject === s}
                    label={s}
                    onPress={() => {
                      setSubject(s)
                      setChoosingSubject(false)
                    }}
                  />
                </View>
              ))}
            </XStack>
          ))}
        </YStack>
      </BottomSheet>
    </YStack>
  )
}

/** The round white button beside the time: Start, Pause or Resume. A circular control, so `radii.full`. */
function RoundAction({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  const { palette } = useAppTheme()
  return (
    <PressScale
      scaleTo={0.94}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: palette.chip }}
      style={{
        width: ACTION_SIZE,
        height: ACTION_SIZE,
        borderRadius: radii.full,
        overflow: 'hidden',
        backgroundColor: palette.accentInk,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </PressScale>
  )
}
