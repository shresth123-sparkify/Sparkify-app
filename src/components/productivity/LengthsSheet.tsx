import { YStack } from 'tamagui'

import { BottomSheet } from '@/components/ui/BottomSheet'
import { Choice, ChoiceField } from '@/components/ui/ChoiceField'
import { Supporting } from '@/components/ui/Typography'
import { useProductivity } from '@/features/productivity/ProductivityContext'
import { LENGTH_CHOICES, POMODORO, type Lengths } from '@/features/productivity/timer'

const GROUPS: { key: keyof Lengths; label: string }[] = [
  { key: 'focus', label: 'Focus' },
  { key: 'short', label: 'Short break' },
  { key: 'long', label: `Long break (after every ${POMODORO.roundsPerSet} rounds)` },
]

/**
 * The student's own Pomodoro lengths. They apply from the next session; one
 * already running keeps the lengths it started with.
 */
export function LengthsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lengths, setLengths } = useProductivity()
  return (
    <BottomSheet open={open} title="Pomodoro lengths" onClose={onClose}>
      <Supporting marginBottom={16}>
        Focus for a while, then rest. Changes apply from your next session.
      </Supporting>
      <YStack gap={18}>
        {GROUPS.map((g) => (
          <ChoiceField key={g.key} label={g.label} columns={g.key === 'long' ? 4 : 3}>
            {LENGTH_CHOICES[g.key].map((m) => (
              <Choice key={m} on={lengths[g.key] === m} label={`${m} min`} onPress={() => setLengths({ ...lengths, [g.key]: m })} />
            ))}
          </ChoiceField>
        ))}
      </YStack>
    </BottomSheet>
  )
}
