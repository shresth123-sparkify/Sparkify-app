import { Pressable } from 'react-native'
import { Text, XStack, YStack } from 'tamagui'

import { Label } from '@/components/ui/Typography'
import type { ExamTab } from '@/data/rankings'
import { ordinal } from '@/features/rankings/format'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

type Props = {
  tabs: ExamTab[]
  selectedId: string | null
  onSelect: (id: string) => void
}

/**
 * One tab per term exam, each showing the student's rank in it, so the year's
 * story reads across the row ("12th, 9th, 7th"). An exam not held yet shows its
 * month in place of a rank and can't be picked.
 */
export function ExamTabs({ tabs, selectedId, onSelect }: Props) {
  const { palette } = useAppTheme()

  return (
    <XStack role="tablist" borderBottomWidth={1} borderColor="line" backgroundColor="background">
      {tabs.map((tab, i) => {
        const selected = tab.id === selectedId
        // Words, not dashes: a rank reads as "12th", a missed exam as "Absent", one still to come by its month.
        const rankText = tab.available ? (tab.myRank !== null ? ordinal(tab.myRank) : 'Absent') : tab.month
        const spoken = tab.available
          ? `${tab.name}, ${tab.myRank !== null ? `rank ${ordinal(tab.myRank)}` : 'not ranked'}`
          : `${tab.name}, in ${tab.month}, not held yet`
        return (
          <Pressable
            key={tab.id}
            onPress={() => onSelect(tab.id)}
            disabled={!tab.available}
            accessibilityRole="tab"
            accessibilityLabel={spoken}
            accessibilityState={{ selected, disabled: !tab.available }}
            android_ripple={{ color: palette.chip }}
            style={{ flex: 1 }}
          >
            <YStack
              minHeight={72}
              paddingVertical={10}
              paddingHorizontal={4}
              alignItems="center"
              justifyContent="center"
              gap={2}
              backgroundColor={selected ? 'accentTint' : 'transparent'}
              borderRightWidth={i < tabs.length - 1 ? 1 : 0}
              borderBottomWidth={3}
              borderColor="line"
              borderBottomColor={selected ? 'accent' : 'transparent'}
            >
              <Text
                fontFamily="display"
                fontSize={tab.available && tab.myRank !== null ? 20 : 16}
                lineHeight={lh(26)}
                color={selected ? 'accentTintInk' : tab.available ? 'ink' : 'muted'}
              >
                {rankText}
              </Text>
              <Label
                textAlign="center"
                fontFamily={selected ? 'bodySemi' : 'bodyMedium'}
                color={selected ? 'accentTintInk' : 'muted'}
              >
                {tab.name}
              </Label>
            </YStack>
          </Pressable>
        )
      })}
    </XStack>
  )
}
