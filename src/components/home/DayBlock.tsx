import { useEffect, useState } from 'react'
import { ArrowLeftRight, ChevronRight } from 'lucide-react-native'
import { Animated, Easing, ScrollView, useWindowDimensions } from 'react-native'
import { View, XStack, YStack } from 'tamagui'

import { BottomSheet } from '@/components/ui/BottomSheet'
import { PressScale } from '@/components/ui/PressScale'
import { BodyStrong, Headline, Label, Supporting } from '@/components/ui/Typography'
import { getSubmissions, type Slot } from '@/data/home'
import { formatTime } from '@/features/home/dayState'
import { changedFromLastDay, dayBounds, rulerLabel } from '@/features/home/timeRuler'
import { timetableView, type TimetableView } from '@/features/home/timetableView'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { radii } from '@/theme/radii'
import { CARD_PADDING } from '@/theme/spacing'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const TABULAR = ['tabular-nums'] as const

/** The cells draw in, in reading order, over this long (ms), each taking half of it. */
const DRAW = 640

type SlotState = 'done' | 'now' | 'todo'
type Changes = ReturnType<typeof changedFromLastDay>

const stateOf = (view: TimetableView, i: number): SlotState =>
  i === view.currentIndex ? 'now' : i < view.doneCount ? 'done' : 'todo'

const easeOut = Easing.out(Easing.exp)

/**
 * Map the slice [from, to] of a linear 0 → 1 timeline onto an exponential
 * ease-out. (Interpolation's own `easing` option does not run on the native driver.)
 */
function slice(v: Animated.Value, from: number, to: number) {
  const steps = [0, 0.15, 0.35, 0.6, 1]
  return v.interpolate({
    inputRange: steps.map((s) => from + (to - from) * s),
    outputRange: steps.map((s) => easeOut(s)),
    extrapolate: 'clamp',
  })
}

/** How a period is drawn on the green block. */
type Look = { fill: string; border: string; dashed: boolean; width: number; ink: 'accentInk' | 'onAccentMuted' | 'accent' | 'onAccentChangeInk' }

/**
 * Only two things are marked on Home: work to hand in and a changed period.
 * Students can't carry phones at school, so "now" and "finished" are left to
 * the day sheet.
 */
function useLooks(): Record<'regular' | 'submission' | 'changed', Look> {
  const { palette } = useAppTheme()
  return {
    regular: { fill: 'transparent', border: 'transparent', dashed: false, width: 1, ink: 'accentInk' },
    submission: { fill: palette.accentInk, border: palette.accentInk, dashed: false, width: 1.5, ink: 'accent' },
    changed: {
      fill: palette.onAccentChangeSoft,
      border: palette.onAccentChange,
      dashed: true,
      width: 1.5,
      ink: 'onAccentChangeInk',
    },
  }
}

/**
 * Timetable row geometry (dp): two columns of one-line rows, so each row
 * lines up with its partner across the hairline (01 with 05, and so on).
 */
const ROW_HEIGHT = 28
const ROW_GAP = 2
const COLUMN_GAP = 10
/** Inner side padding of a row; the grid is pulled out by the same amount so the numbers line up with the title. */
const ROW_PAD = 6
/** Size of the swap icon that marks a changed period (dp). */
const CHANGE_ICON = 12
/** Width of the period number ("07" in 12px tabular figures, with slack for font metrics), which the swap icon also fills. */
const NUMBER_SLOT = 17
/** "01", "02", …: the period number that gives the rows their structure. */
const pad2 = (n: number) => String(n).padStart(2, '0')

/** How a row looks: regular rows have no box at all, only marked ones do. */
function rowLook(looks: ReturnType<typeof useLooks>, changed: boolean, submission: boolean): Look {
  // A changed period that is also a submission keeps the solid fill and gains the dashed edge.
  if (submission && changed) return { ...looks.submission, border: looks.changed.border, dashed: true }
  if (submission) return looks.submission
  if (changed) return looks.changed
  return looks.regular
}

/**
 * One period as a timetable row: its number, then its short name on one line (`label`; the sheet shows the full one). A
 * period with work to hand in is filled cream with "Submit" before the name;
 * one whose subject changed is dashed ochre with "Changed" and a swap icon
 * in place of its number, so the mark is a word or an icon as well as a
 * colour. A row that is both says "Submit" and keeps the swap icon. Every other row is just its number and name.
 * A marked row's box draws in from the left with `draw`.
 */
function PeriodRow({
  slot,
  position,
  changed,
  submission,
  draw,
}: {
  slot: Slot
  /** The row's place in the day (1-based), shown if the period has no number of its own. */
  position: number
  changed: boolean
  submission: boolean
  draw: Animated.AnimatedInterpolation<number>
}) {
  const { palette } = useAppTheme()
  const look = rowLook(useLooks(), changed, submission)
  // One word only, so the name keeps its room: "Submit" wins, and the swap icon still shows the change.
  const tag = submission ? 'Submit' : changed ? 'Changed' : null
  // On the cream fill the icon takes the forest ink, as the "Changed" word did, so it stays visible.
  const iconInk = submission ? palette.accent : palette.onAccentChangeInk

  return (
    <View
      position="relative"
      minHeight={ROW_HEIGHT}
      justifyContent="center"
      paddingHorizontal={ROW_PAD}
      paddingVertical={4}
    >
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: radii.sm,
          borderWidth: look.width,
          borderStyle: look.dashed ? 'dashed' : 'solid',
          borderColor: look.border,
          backgroundColor: look.fill,
          transformOrigin: 'left',
          transform: [{ scaleX: draw }],
        }}
      />
      <Animated.View
        style={{
          flexDirection: 'row',
          alignItems: 'baseline',
          gap: 6,
          opacity: draw.interpolate({ inputRange: [0.5, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
        }}
      >
        {/* The number's slot: a changed period shows the swap icon there instead, its place in the column still giving its number. */}
        <View width={NUMBER_SLOT} alignSelf="center">
          {changed ? (
            <ArrowLeftRight aria-hidden size={CHANGE_ICON} color={iconInk} strokeWidth={2.25} />
          ) : (
            <Label
              color={look.ink === 'accentInk' ? 'onAccentMuted' : look.ink}
              fontSize={12}
              lineHeight={lh(17)}
              fontVariant={[...TABULAR]}
              numberOfLines={1}
            >
              {pad2(slot.number ?? position)}
            </Label>
          )}
        </View>
        <Label color={look.ink} fontSize={13} lineHeight={lh(17)} flexShrink={1} textAlign="left" numberOfLines={1}>
          {tag ? (
            // Set apart from the name by weight (regular beside semibold), not by fading, so it keeps full contrast in every theme.
            <Label color={look.ink} fontFamily="body" fontSize={12} lineHeight={lh(17)}>
              {tag}{' '}
            </Label>
          ) : null}
          {slot.label ?? slot.subject}
        </Label>
      </Animated.View>
    </View>
  )
}

/**
 * The school day as two columns of numbered rows: the first half (1–4 on a seven-period day) on the left,
 * the rest on the right, with a hairline between. No tiles:
 * only a period that needs attention (submit, changed) gets a box.
 * Prayer, the zero period and lunch are left to the day sheet. Not interactive
 * itself: the whole block opens the sheet.
 */
function DayGrid({
  view,
  changes,
  submissions,
}: {
  view: TimetableView
  changes: Changes
  submissions: Set<number>
}) {
  const reduce = useReduceMotion()
  const { palette } = useAppTheme()
  const { slots } = view

  // Draw-in on first show.
  const [draw] = useState(() => new Animated.Value(0))
  useEffect(() => {
    if (reduce) {
      draw.setValue(1)
      return
    }
    const anim = Animated.timing(draw, { toValue: 1, duration: DRAW, easing: Easing.linear, useNativeDriver: true })
    anim.start()
    return () => anim.stop()
  }, [draw, reduce])

  const periods = slots.flatMap((s, i) => (s.kind === 'class' ? [i] : []))
  // The first column takes the larger half: 4 | 3 for a seven-period day, 4 | 4 for eight.
  const firstColumn = Math.ceil(periods.length / 2)
  const columns = [periods.slice(0, firstColumn), periods.slice(firstColumn)]
  const total = periods.length

  const column = (items: number[], offset: number) => (
    <YStack flex={1} flexBasis={0} minWidth={0} gap={ROW_GAP}>
      {items.map((i, k) => {
        // Rows draw in reading order: down the first column, then the second.
        const at = (offset + k) / total
        const d = slice(draw, at * 0.5, at * 0.5 + 0.5)
        const slot = slots[i]
        return (
          <PeriodRow
            key={slot.start}
            slot={slot}
            position={offset + k + 1}
            changed={changes.changed.has(i)}
            submission={submissions.has(i)}
            draw={d}
          />
        )
      })}
    </YStack>
  )

  return (
    <XStack gap={COLUMN_GAP}>
      {column(columns[0], 0)}
      <View width={1} backgroundColor={palette.accentLine} />
      {column(columns[1], columns[0].length)}
    </XStack>
  )
}

/** One line of the day in the sheet: time, subject, then room and teacher. */
function DayRow({
  slot,
  state,
  changed,
  submission,
  since,
}: {
  slot: Slot
  state: SlotState
  changed: boolean
  submission: boolean
  since: string
}) {
  const isClass = slot.kind === 'class'
  const isNow = state === 'now'
  const detail = [slot.room, slot.teacher].filter(Boolean).join(' · ')
  const label = `${isClass ? `Period ${slot.number}, ` : ''}${slot.subject}, ${formatTime(slot.start)} to ${formatTime(slot.end)}${detail ? `, ${detail}` : ''}${isNow ? ', now' : state === 'done' ? ', finished' : ''}${submission ? ', submission due' : ''}${changed ? `, changed since ${since}` : ''}`

  return (
    <XStack
      accessible
      aria-label={label}
      alignItems="center"
      gap={12}
      minHeight={isClass ? 56 : 32}
      paddingVertical={isClass ? 8 : 4}
      paddingHorizontal={10}
      marginHorizontal={-10}
      borderRadius={radii.md}
      backgroundColor={isNow ? 'accentTint' : 'transparent'}
    >
      <Supporting width={44} color={isNow ? 'accentTintInk' : 'muted'} fontVariant={[...TABULAR]}>
        {formatTime(slot.start)}
      </Supporting>
      {isClass ? (
        <YStack flex={1}>
          <BodyStrong color={isNow ? 'accentTintInk' : state === 'done' ? 'muted' : 'ink'}>{slot.subject}</BodyStrong>
          {detail ? <Supporting color={isNow ? 'accentTintInk' : 'muted'}>{detail}</Supporting> : null}
        </YStack>
      ) : (
        <Supporting flex={1} color={isNow ? 'accentTintInk' : 'muted'}>
          {slot.subject}
        </Supporting>
      )}
      {submission ? (
        <View backgroundColor="accentTint" borderRadius={radii.sm} paddingHorizontal={8} paddingVertical={3}>
          <Label color="accentTintInk" fontSize={12}>
            Submit
          </Label>
        </View>
      ) : null}
      {changed ? (
        <View backgroundColor="warningSoft" borderRadius={radii.sm} paddingHorizontal={8} paddingVertical={3}>
          <Label color="warningInk" fontSize={12}>
            Changed
          </Label>
        </View>
      ) : null}
      {isNow ? (
        <View backgroundColor="accent" borderRadius={radii.sm} paddingHorizontal={8} paddingVertical={3}>
          <Label color="accentInk" fontSize={12}>
            Now
          </Label>
        </View>
      ) : null}
    </XStack>
  )
}

/** Every period of the day with room and teacher, in a bottom sheet. Back or a tap outside closes it. */
function DaySheet({
  open,
  view,
  title,
  summary,
  changes,
  submissions,
  onClose,
}: {
  open: boolean
  view: TimetableView
  title: string
  summary: string
  changes: Changes
  submissions: Set<number>
  onClose: () => void
}) {
  const { palette } = useAppTheme()

  return (
    <BottomSheet
      open={open}
      title={title}
      surface="card"
      onClose={onClose}
      subtitle={
        <Supporting marginTop={4} fontVariant={[...TABULAR]}>
          {summary}
        </Supporting>
      }
    >
      <ScrollView style={{ flexShrink: 1 }}>
        {view.slots.map((slot, i) => (
          <YStack key={slot.start}>
            {i > 0 ? <View height={1} backgroundColor="line" /> : null}
            <DayRow
              slot={slot}
              state={stateOf(view, i)}
              changed={changes.changed.has(i)}
              submission={submissions.has(i)}
              since={changes.since}
            />
          </YStack>
        ))}
      </ScrollView>
      <PressScale
        scaleTo={0.97}
        onPress={onClose}
        accessibilityRole="button"
        android_ripple={{ color: palette.accentStrong }}
        style={{ marginTop: 12, minHeight: 48, borderRadius: radii.md, overflow: 'hidden', backgroundColor: palette.accent, alignItems: 'center', justifyContent: 'center' }}
      >
        <BodyStrong color="accentInk">Done</BodyStrong>
      </PressScale>
    </BottomSheet>
  )
}

/**
 * The green block when there is no timetable for the day it would show (not
 * published yet, or not loaded). It keeps its place on Home and says so, rather
 * than leaving a gap. Nothing to open, so it is not a button.
 */
function EmptyDay({ day }: { day: string }) {
  const { palette } = useAppTheme()
  return (
    <YStack
      accessible
      aria-label={`${day} routine. No timetable yet. It will appear here once the school adds it.`}
      borderRadius={radii.lg}
      backgroundColor={palette.accent}
      padding={CARD_PADDING}
      gap={6}
    >
      <Headline color="accentInk" textAlign="left" numberOfLines={1} role="heading">
        {day} routine
      </Headline>
      <Supporting color="onAccentMuted">No timetable yet. It will appear here once the school adds it.</Supporting>
    </YStack>
  )
}

/**
 * Home's one green block: the routine of the school day students are getting
 * ready for. Students can't carry phones at school, so it shows today only
 * until 2:00 pm (they read it before the 6:00 bus) and the next school day
 * after. Just the day's name and the day as two columns of numbered periods: the period with work to
 * hand in and any period that changed are marked and named in the
 * timetable itself. The block opens the full day, with rooms and teachers, in a sheet.
 */
export function DayBlock({ now }: { now: Date }) {
  const { palette } = useAppTheme()
  const { fontScale } = useWindowDimensions()
  const [open, setOpen] = useState(false)
  const view = timetableView(now)
  const { slots } = view

  if (!slots.some((s) => s.kind === 'class')) return <EmptyDay day={WEEKDAYS[view.date.getDay()]} />

  const { start, end } = dayBounds(slots)
  const day = WEEKDAYS[view.date.getDay()]
  const title = `${day} routine`
  const classCount = slots.filter((s) => s.kind === 'class').length

  const changes = changedFromLastDay(view, now)
  const due = getSubmissions(view.date)
  const submissions = new Set(slots.flatMap((s, i) => (s.kind === 'class' && due.includes(s.subject) ? [i] : [])))

  const spoken = [
    `${title}, ${view.dayLabel === day ? 'next school day' : view.dayLabel.toLowerCase()}.`,
    // The whole day, as the block shows it: no "now" or finished periods on Home.
    rulerLabel({ ...view, dayLabel: day, currentIndex: -1, doneCount: 0 }, changes),
    due.length ? `Submit: ${due.join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      <PressScale
        scaleTo={0.985}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={spoken}
        accessibilityHint="Shows every period with room and teacher"
        android_ripple={{ color: palette.accentStrong }}
        style={{ borderRadius: radii.lg, overflow: 'hidden', backgroundColor: palette.accent, padding: CARD_PADDING }}
      >
        <XStack alignItems="center" gap={8}>
          <Headline color="accentInk" textAlign="left" numberOfLines={1} role="heading" flexShrink={1}>
            {title}
          </Headline>
          {/* Says the block opens the full day. At large font sizes only the chevron stays, so the day's name keeps its room. */}
          <XStack aria-hidden alignItems="center" gap={2} marginLeft="auto" flexShrink={0}>
            {fontScale <= 1.15 ? (
              <Label color="onAccentMuted" fontSize={12} lineHeight={lh(16)}>
                Full day
              </Label>
            ) : null}
            <ChevronRight size={16} color={palette.onAccentMuted} strokeWidth={2.25} />
          </XStack>
        </XStack>

        {/* Pulled out by the rows' own padding, so the numbers line up with the title. */}
        <YStack marginTop={16} marginHorizontal={-ROW_PAD}>
          <DayGrid view={view} changes={changes} submissions={submissions} />
        </YStack>
      </PressScale>

      <DaySheet
        open={open}
        view={view}
        title={`${day}, ${view.date.getDate()} ${MONTHS[view.date.getMonth()]}`}
        summary={`${classCount} periods · ${formatTime(start)}–${formatTime(end)}`}
        changes={changes}
        submissions={submissions}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
