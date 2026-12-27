import { Star } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, ScrollView, TextInput } from 'react-native'
import { Text, XStack, YStack } from 'tamagui'

import { BottomSheet } from '@/components/ui/BottomSheet'
import { Choice, ChoiceField } from '@/components/ui/ChoiceField'
import { PressScale } from '@/components/ui/PressScale'
import { Body, BodyStrong, Label } from '@/components/ui/Typography'
import { startOfDay, type Task } from '@/data/productivity'
import { dueLabel } from '@/features/productivity/format'
import { useProductivity } from '@/features/productivity/ProductivityContext'
import { fontFamilies, fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'

/** Due-date pills: today, tomorrow; "Pick a date" opens the calendar for anything later. */
const QUICK_DAYS = [0, 1]
const capitalise = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
/** How many weeks the calendar shows, starting with this one. */
const CALENDAR_WEEKS = 6
const WEEKDAY_INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Add a task (`task` null) or edit one of the student's own. */
export function TaskSheet({ task, open, onClose }: { task: Task | null; open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      {/* A fresh form each time the sheet opens, filled from the task being edited. */}
      {open ? <TaskForm key={task?.id ?? 'new'} task={task} onClose={onClose} /> : null}
    </BottomSheet>
  )
}

function TaskForm({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const { subjects, addTask, updateTask, deleteTask, now } = useProductivity()
  const { palette } = useAppTheme()
  const [title, setTitle] = useState(task?.title ?? '')
  const [subject, setSubject] = useState<string | null>(task?.subject ?? null)
  const [due, setDue] = useState<number | null>(task?.due ?? null)
  const [important, setImportant] = useState(task?.important ?? false)
  const [calendarOpen, setCalendarOpen] = useState(false)

  const today = new Date(now)
  const pickedDate = due !== null && due >= startOfDay(today, QUICK_DAYS.length)
  const canSave = title.trim().length > 0
  const save = () => {
    if (!canSave) return
    const draft = { title: title.trim(), subject, due, important }
    if (task) updateTask(task.id, draft)
    else addTask(draft)
    onClose()
  }

  return (
    <>
      <ScrollView keyboardShouldPersistTaps="handled" style={{ flexShrink: 1 }}>
        <YStack gap={18}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="What do you want to get done?"
            placeholderTextColor={palette.muted}
            autoFocus={!task}
            returnKeyType="done"
            onSubmitEditing={save}
            accessibilityLabel="Task"
            style={{
              minHeight: 52,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: palette.line,
              paddingHorizontal: 14,
              fontFamily: fontFamilies.body,
              fontSize: 16,
              color: palette.ink,
              backgroundColor: palette.card,
            }}
          />

          <ChoiceField label="Subject (optional)" columns={3}>
            {subjects.map((s) => (
              <Choice
                key={s}
                on={subject === s}
                label={s}
                hint={subject === s ? 'Tap again to clear the subject' : undefined}
                onPress={() => setSubject(subject === s ? null : s)}
              />
            ))}
          </ChoiceField>

          <YStack gap={10}>
            {/* Like Subject: tap the chosen pill again to clear it. */}
            <ChoiceField label="Due (optional)" columns={3}>
              {QUICK_DAYS.map((d) => {
                const at = startOfDay(today, d)
                return (
                  <Choice
                    key={d}
                    on={due === at}
                    label={d === 0 ? 'Today' : 'Tomorrow'}
                    hint={due === at ? 'Tap again to clear the date' : undefined}
                    onPress={() => setDue(due === at ? null : at)}
                  />
                )
              })}
              {/* Any other day comes from the calendar; once picked, this pill shows it. */}
              <Choice
                on={pickedDate}
                label={pickedDate && due !== null ? capitalise(dueLabel(due, today)) : 'Pick a date'}
                onPress={() => setCalendarOpen((v) => !v)}
              />
            </ChoiceField>
            {calendarOpen ? (
              <DueCalendar
                today={today}
                value={due}
                onPick={(at) => {
                  setDue(at)
                  setCalendarOpen(false)
                }}
              />
            ) : null}
          </YStack>

          <Pressable
            onPress={() => setImportant((v) => !v)}
            accessibilityRole="switch"
            accessibilityState={{ checked: important }}
            style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 }}
          >
            <Star
              size={22}
              color={important ? palette.secondary : palette.muted}
              fill={important ? palette.secondary : 'transparent'}
              strokeWidth={2}
            />
            <Body flex={1}>Important</Body>
          </Pressable>
        </YStack>
      </ScrollView>

      <XStack gap={10} marginTop={18}>
        {task ? (
          <Pressable
            onPress={() => {
              deleteTask(task.id)
              onClose()
            }}
            accessibilityRole="button"
            style={{ minHeight: 52, paddingHorizontal: 18, borderRadius: radii.md, borderWidth: 1, borderColor: palette.line, justifyContent: 'center' }}
          >
            <BodyStrong color="danger">Delete</BodyStrong>
          </Pressable>
        ) : null}
        <PressScale
          scaleTo={0.97}
          onPress={save}
          disabled={!canSave}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSave }}
          android_ripple={{ color: palette.accentStrong }}
          containerStyle={{ flex: 1 }}
          style={{
            minHeight: 52,
            borderRadius: radii.md,
            overflow: 'hidden',
            backgroundColor: canSave ? palette.accent : palette.chip,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BodyStrong fontSize={16} color={canSave ? 'accentInk' : 'muted'}>
            {task ? 'Save' : 'Add task'}
          </BodyStrong>
        </PressScale>
      </XStack>
    </>
  )
}

/**
 * Six weeks from this Monday, a week to a row. Days before today can't be
 * picked; the 1st of a month shows its month so a new month is easy to spot.
 */
function DueCalendar({ today, value, onPick }: { today: Date; value: number | null; onPick: (at: number) => void }) {
  const { palette } = useAppTheme()
  const todayStart = startOfDay(today)
  const monday = startOfDay(today, -((today.getDay() + 6) % 7))
  const weeks = Array.from({ length: CALENDAR_WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => startOfDay(new Date(monday), w * 7 + d)),
  )

  return (
    <YStack borderWidth={1} borderColor="line" borderRadius={radii.md} padding={8} gap={2}>
      <XStack>
        {WEEKDAY_INITIALS.map((d, i) => (
          <Label key={i} flex={1} textAlign="center" paddingVertical={4} aria-hidden>
            {d}
          </Label>
        ))}
      </XStack>
      {weeks.map((week, w) => (
        <XStack key={w}>
          {week.map((at) => {
            const date = new Date(at)
            const past = at < todayStart
            const on = value === at
            const first = date.getDate() === 1
            return (
              <Pressable
                key={at}
                disabled={past}
                onPress={() => onPick(at)}
                accessibilityRole="button"
                accessibilityState={{ disabled: past, selected: on }}
                accessibilityLabel={`${WEEKDAY_NAMES[date.getDay()]} ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`}
                style={{
                  flex: 1,
                  minHeight: 44,
                  margin: 1,
                  borderRadius: radii.md,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? palette.accent : 'transparent',
                  borderWidth: at === todayStart && !on ? 1 : 0,
                  borderColor: palette.line,
                }}
              >
                <Text
                  fontFamily={on || first ? fonts.bodySemi : fonts.body}
                  fontSize={first ? 12 : 15}
                  // Past days stay readable (6:1 or more); the line through them says they can't be picked.
                  color={on ? 'accentInk' : past ? 'muted' : 'ink'}
                  textDecorationLine={past && !on ? 'line-through' : 'none'}
                  fontVariant={['tabular-nums']}
                >
                  {first ? `1 ${MONTH_NAMES[date.getMonth()].slice(0, 3)}` : date.getDate()}
                </Text>
              </Pressable>
            )
          })}
        </XStack>
      ))}
    </YStack>
  )
}
