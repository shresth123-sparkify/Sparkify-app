import { Check, ChevronDown, ChevronRight, ChevronUp, Play, Plus, Star } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable } from 'react-native'
import { Text, View, XStack, YStack } from 'tamagui'

import { BodyStrong, Label, Supporting, Title } from '@/components/ui/Typography'
import type { Task } from '@/data/productivity'
import { dueLabel } from '@/features/productivity/format'
import { useProductivity } from '@/features/productivity/ProductivityContext'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

import { TaskSheet } from './TaskSheet'

/**
 * Tonight's tasks: school work (tick only) and the student's own tasks (tap to
 * edit), then "Add task". Finished ones fold away under "Done (N)".
 */
export function TaskList() {
  const { openTasks, doneTasks, clearDone } = useProductivity()
  const { palette } = useAppTheme()
  const [showDone, setShowDone] = useState(false)
  // null: closed; 'new': adding; a task: editing it
  const [sheet, setSheet] = useState<null | 'new' | Task>(null)

  return (
    <YStack>
      <YStack gap={2} marginBottom={4}>
        <Title role="heading">{"Tonight's tasks"}</Title>
        {openTasks.length || doneTasks.length ? (
          <Supporting fontVariant={['tabular-nums']}>
            {[openTasks.length ? `${openTasks.length} to do` : null, doneTasks.length ? `${doneTasks.length} done` : null]
              .filter(Boolean)
              .join(' · ')}
          </Supporting>
        ) : null}
      </YStack>

      {openTasks.length === 0 && doneTasks.length ? (
        // Everything is ticked off: say so plainly, with the same tick the rows use.
        <XStack alignItems="center" gap={10} minHeight={48} borderBottomWidth={1} borderColor="line">
          <View width={22} height={22} borderRadius={radii.sm} backgroundColor="accentTint" alignItems="center" justifyContent="center">
            <Check size={14} color={palette.accentTintInk} strokeWidth={3} />
          </View>
          <BodyStrong>All done for tonight</BodyStrong>
        </XStack>
      ) : (
        openTasks.map((t) => <TaskRow key={t.id} task={t} onEdit={() => setSheet(t)} />)
      )}

      {/* Adding sits at the end of the to-do list, where the new task will appear. */}
      <Pressable
        onPress={() => setSheet('new')}
        accessibilityRole="button"
        accessibilityLabel="Add a task"
        style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start', paddingRight: 12 }}
      >
        <View width={22} height={22} alignItems="center" justifyContent="center">
          <Plus size={20} color={palette.ink} strokeWidth={2.25} />
        </View>
        <BodyStrong>Add task</BodyStrong>
      </Pressable>
      {openTasks.length === 0 && doneTasks.length === 0 ? (
        <Supporting marginTop={-6}>Add something you want to get done tonight.</Supporting>
      ) : null}

      {doneTasks.length ? (
        <>
          <Pressable
            onPress={() => setShowDone((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: showDone }}
            accessibilityLabel={`Done, ${doneTasks.length}. ${showDone ? 'Hide' : 'Show'}`}
            style={{
              minHeight: 48,
              marginTop: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottomWidth: 1,
              borderColor: palette.line,
            }}
          >
            <BodyStrong fontSize={14} color="muted" fontVariant={['tabular-nums']}>
              Done ({doneTasks.length})
            </BodyStrong>
            <XStack alignItems="center" gap={4}>
              <Supporting>{showDone ? 'Hide' : 'Show'}</Supporting>
              {showDone ? (
                <ChevronUp size={16} color={palette.muted} strokeWidth={2} />
              ) : (
                <ChevronDown size={16} color={palette.muted} strokeWidth={2} />
              )}
            </XStack>
          </Pressable>
          {showDone ? (
            <>
              {doneTasks.map((t) => (
                <TaskRow key={t.id} task={t} onEdit={() => setSheet(t)} />
              ))}
              {/* Only shown with the done list open, so the student sees exactly what goes. */}
              <Pressable
                onPress={() => {
                  clearDone()
                  setShowDone(false)
                }}
                accessibilityRole="button"
                accessibilityLabel={`Clear ${doneTasks.length} done ${doneTasks.length === 1 ? 'task' : 'tasks'}`}
                style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}
              >
                <Supporting color="ink" textDecorationLine="underline">
                  Clear {doneTasks.length} done
                </Supporting>
              </Pressable>
            </>
          ) : null}
        </>
      ) : null}

      <TaskSheet task={sheet === 'new' ? null : sheet} open={sheet !== null} onClose={() => setSheet(null)} />
    </YStack>
  )
}

function TaskRow({ task, onEdit }: { task: Task; onEdit: () => void }) {
  const { toggleTask, now, timer, subjects, startTimer } = useProductivity()
  const { palette } = useAppTheme()
  const today = new Date(now)
  // A task with a study subject can start a focus session on it (not while one is already going).
  const canFocus = !task.done && timer.status === 'idle' && !!task.subject && subjects.includes(task.subject)

  const due = task.due !== null ? dueLabel(task.due, today) : null
  const kind = task.school?.kind
  const detail = [
    task.subject && !kind ? task.subject : null,
    kind === 'homework' ? `${task.subject} homework` : kind === 'test' ? task.subject : null,
    due ? (due === 'overdue' ? 'overdue' : `due ${due}`) : null,
    kind ? 'from school' : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const body = (
    <YStack flex={task.school ? 1 : undefined} paddingVertical={13} gap={2}>
      <XStack alignItems="center" gap={6}>
        <BodyStrong
          flexShrink={1}
          color={task.done ? 'muted' : 'ink'}
          textDecorationLine={task.done ? 'line-through' : 'none'}
        >
          {task.title}
        </BodyStrong>
        {task.important ? <Star size={15} color={palette.secondary} fill={palette.secondary} strokeWidth={2} /> : null}
      </XStack>
      <XStack alignItems="center" gap={6} flexWrap="wrap">
        {kind === 'test' ? (
          <View backgroundColor="secondarySoft" borderRadius={radii.sm} paddingHorizontal={6} paddingVertical={1}>
            <Label color="secondaryInk">Test</Label>
          </View>
        ) : null}
        {detail ? (
          <Text fontSize={12} fontFamily={fonts.body} lineHeight={lh(16)} color={due === 'overdue' && !task.done ? 'danger' : 'muted'} flexShrink={1}>
            {detail}
          </Text>
        ) : null}
      </XStack>
    </YStack>
  )

  return (
    <XStack alignItems="center" borderBottomWidth={1} borderColor="line" minHeight={48}>
      <Pressable
        onPress={() => toggleTask(task.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.done }}
        accessibilityLabel={task.done ? `${task.title}, done. Mark as not done` : `Mark ${task.title} done`}
        style={{ width: 48, height: 48, marginLeft: -13, alignItems: 'center', justifyContent: 'center' }}
      >
        <View
          width={22}
          height={22}
          borderRadius={radii.sm}
          borderWidth={2}
          borderColor={task.done ? 'accent' : 'muted'}
          backgroundColor={task.done ? 'accent' : 'transparent'}
          alignItems="center"
          justifyContent="center"
        >
          {task.done ? <Check size={14} color={palette.accentInk} strokeWidth={3} /> : null}
        </View>
      </Pressable>
      {task.school ? (
        body
      ) : (
        <Pressable
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${task.title}${detail ? `, ${detail}` : ''}${task.important ? ', important' : ''}`}
          style={{ flex: 1 }}
        >
          {body}
        </Pressable>
      )}
      {canFocus ? (
        <Pressable
          onPress={() => startTimer(task.subject ?? undefined)}
          accessibilityRole="button"
          accessibilityLabel={`Start focus on ${task.subject}: ${task.title}`}
          style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: task.school ? -6 : 0 }}
        >
          <View
            width={36}
            height={36}
            borderRadius={radii.md}
            // Filled, not outlined, so it can't be mistaken for the checkbox at the other end of the row.
            backgroundColor="accentTint"
            alignItems="center"
            justifyContent="center"
          >
            <Play size={14} color={palette.accentTintInk} fill={palette.accentTintInk} strokeWidth={2} style={{ marginLeft: 2 }} />
          </View>
        </Pressable>
      ) : null}
      {/* Only the student's own tasks open for editing, so only they get the chevron (it edits too). */}
      {task.school ? null : (
        <Pressable
          onPress={onEdit}
          accessible={false}
          importantForAccessibility="no"
          style={{ width: 28, height: 48, marginRight: -6, alignItems: 'flex-end', justifyContent: 'center' }}
        >
          <ChevronRight size={18} color={palette.muted} strokeWidth={2} />
        </Pressable>
      )}
    </XStack>
  )
}
