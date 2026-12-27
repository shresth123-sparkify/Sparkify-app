import { router } from 'expo-router'
import { ChevronRight, Pencil } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, View as RNView } from 'react-native'
import { View, XStack, YStack } from 'tamagui'

import { BottomSheet } from '@/components/ui/BottomSheet'
import { BodyStrong, Label, Supporting, Title } from '@/components/ui/Typography'
import { useProductivity, type WeekDay } from '@/features/productivity/ProductivityContext'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'

const TABULAR = ['tabular-nums'] as const
const GRAPH_HEIGHT = 40
const GOALS = [30, 45, 60, 90, 120]

const openHistory = () => router.push('/productivity/history')

/** Today's study against the goal: the goal bar and this week's graph. */
export function ProgressRow() {
  const [editing, setEditing] = useState(false)
  return (
    <>
      <GoalWeek onEditGoal={() => setEditing(true)} />
      <GoalSheet open={editing} onClose={() => setEditing(false)} />
    </>
  )
}

function Bar({ value, max, track, fill }: { value: number; max: number; track: string; fill: string }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0
  return (
    <RNView style={{ alignSelf: 'stretch', height: 8, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }}>
      <RNView style={{ height: 8, width: `${pct * 100}%`, borderRadius: 4, backgroundColor: fill }} />
    </RNView>
  )
}

function GoalWeek({ onEditGoal }: { onEditGoal: () => void }) {
  const { todayMinutes, goal, week } = useProductivity()
  const { palette } = useAppTheme()
  const top = Math.max(goal, ...week.map((d) => d.minutes))
  const spoken = week
    .filter((d) => !d.future)
    .map((d) => `${d.minutes} min`)
    .join(', ')

  return (
    <YStack gap={10}>
      <XStack alignItems="center" justifyContent="space-between" gap={8}>
        <Pressable
          onPress={onEditGoal}
          accessibilityRole="button"
          accessibilityLabel={`${todayMinutes} of ${goal} minutes studied today. Change daily goal`}
          style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }}
        >
          <Title role="heading" fontVariant={[...TABULAR]} flexShrink={1}>
            {todayMinutes} of {goal} min today
          </Title>
          <Pencil size={16} color={palette.muted} strokeWidth={2} />
        </Pressable>
        <LinkText label="This week" onPress={openHistory} />
      </XStack>
      <Bar value={todayMinutes} max={goal} track={palette.secondarySoft} fill={palette.secondary} />
      <Pressable onPress={openHistory} accessibilityRole="button" accessibilityLabel={`This week so far: ${spoken}. Open focus history`}>
        <XStack gap={8} alignItems="flex-end" paddingTop={6}>
          {week.map((d, i) => (
            <WeekBar key={i} day={d} top={top} />
          ))}
        </XStack>
      </Pressable>
    </YStack>
  )
}

function WeekBar({ day, top }: { day: WeekDay; top: number }) {
  const { palette } = useAppTheme()
  const h = day.future || day.minutes === 0 ? 2 : Math.max(4, Math.round((day.minutes / top) * GRAPH_HEIGHT))
  return (
    <YStack flex={1} alignItems="center" gap={4}>
      <View height={GRAPH_HEIGHT} width="100%" justifyContent="flex-end">
        <View
          height={h}
          borderRadius={radii.xs + 1}
          backgroundColor={day.future || day.minutes === 0 ? palette.line : palette.secondary}
          // The graph is in the secondary (earth-brown) colours; past days are a lighter brown so today stands out.
          opacity={day.future || day.minutes === 0 || day.isToday ? 1 : 0.45}
        />
      </View>
      <Label color={day.isToday ? 'ink' : 'muted'} fontFamily={day.isToday ? fonts.bodySemi : fonts.body}>
        {day.label}
      </Label>
    </YStack>
  )
}

function LinkText({ label, onPress }: { label: string; onPress: () => void }) {
  const { palette } = useAppTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 8 }}
    >
      <BodyStrong fontSize={13}>{label}</BodyStrong>
      <ChevronRight size={16} color={palette.ink} strokeWidth={2.25} />
    </Pressable>
  )
}

function GoalSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { goal, setGoal } = useProductivity()
  const { palette } = useAppTheme()
  return (
    <BottomSheet open={open} title="Daily study goal" onClose={onClose}>
      <Supporting marginBottom={14}>Minutes of focus you aim for each day. The bar fills as you study.</Supporting>
      <XStack gap={8} flexWrap="wrap" role="radiogroup" aria-label="Daily goal">
        {GOALS.map((g) => {
          const on = g === goal
          return (
            <Pressable
              key={g}
              onPress={() => {
                setGoal(g)
                onClose()
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={{
                minHeight: 48,
                minWidth: 72,
                paddingHorizontal: 14,
                borderRadius: radii.md,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: on ? palette.accent : palette.line,
                backgroundColor: on ? palette.accent : 'transparent',
              }}
            >
              <BodyStrong color={on ? 'accentInk' : 'ink'}>{g} min</BodyStrong>
            </Pressable>
          )
        })}
      </XStack>
    </BottomSheet>
  )
}
