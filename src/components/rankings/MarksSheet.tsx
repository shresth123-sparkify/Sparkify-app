import { Text, XStack, YStack } from 'tamagui'

import { Body, BodyStrong, Label, Supporting, Title } from '@/components/ui/Typography'
import type { SubjectResult } from '@/data/rankings'
import { lh } from '@/theme/units'

type Props = {
  subjects: SubjectResult[]
  total: number | null
  outOf: number
}

const NOTE = { best: 'Best', grow: 'Room to grow' } as const

/** The student's marks as a ruled sheet: subject, class average, mark, then the total. */
export function MarksSheet({ subjects, total, outOf }: Props) {
  return (
    <YStack>
      <Title role="heading" fontSize={16} lineHeight={lh(22)} marginBottom={8}>
        Marks sheet
      </Title>
      {subjects.length === 0 ? (
        <Supporting paddingVertical={12}>No marks for this exam.</Supporting>
      ) : (
        subjects.map((s) => (
          <XStack
            key={s.subject}
            minHeight={48}
            paddingVertical={10}
            alignItems="center"
            gap={10}
            borderBottomWidth={1}
            borderColor="line"
            accessible
            aria-label={`${s.subject}, ${s.mark} out of ${s.outOf}, class average ${s.classAverage}${s.note ? `, ${NOTE[s.note]}` : ''}`}
          >
            <XStack flex={1} flexWrap="wrap" alignItems="baseline" columnGap={8} rowGap={2}>
              <Body>{s.subject}</Body>
              {s.note ? <Label color="secondaryInk">{NOTE[s.note]}</Label> : null}
            </XStack>
            <Label fontFamily="body">avg {s.classAverage}</Label>
            <Text fontFamily="display" fontSize={17} lineHeight={lh(22)} color="ink" minWidth={34} textAlign="right">
              {s.mark}
            </Text>
          </XStack>
        ))
      )}
      {total !== null ? (
        <XStack minHeight={48} paddingVertical={10} alignItems="center" borderBottomWidth={2} borderColor="ink">
          <BodyStrong flex={1}>Total</BodyStrong>
          <Text fontFamily="display" fontSize={17} lineHeight={lh(22)} color="ink">
            {total} / {outOf}
          </Text>
        </XStack>
      ) : null}
    </YStack>
  )
}
