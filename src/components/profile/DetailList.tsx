import type { ReactNode } from 'react'
import { XStack, YStack } from 'tamagui'

import { BodyStrong, Supporting, Title } from '@/components/ui/Typography'
import { lh } from '@/theme/units'

/** Width of the label column (dp), so every value starts on the same line. */
const LABEL_WIDTH = 116

/** A titled group of detail rows: About you, Family, Home and bus. */
export function DetailSection({ title, children, footer }: { title: string; children: ReactNode; footer?: string }) {
  return (
    <YStack>
      <Title role="heading" marginBottom={4}>
        {title}
      </Title>
      {children}
      {footer ? (
        <Supporting marginTop={12} maxWidth={420}>
          {footer}
        </Supporting>
      ) : null}
    </YStack>
  )
}

/**
 * One fact: a quiet label and its value. A missing value reads as
 * "Not added yet" in the muted colour instead of a blank or "NA".
 * `action` sits at the row's end (e.g. the call button).
 */
export function DetailRow({ label, value, action }: { label: string; value?: string; action?: ReactNode }) {
  const missing = !value
  return (
    <XStack
      gap={12}
      alignItems={action ? 'center' : 'flex-start'}
      // A row with a 44dp button pads less, so it stays as tall as a text row (21 + 2 × 13).
      paddingVertical={action ? 1.5 : 13}
      borderBottomWidth={1}
      borderColor="line"
    >
      <Supporting width={LABEL_WIDTH} flexShrink={0} lineHeight={lh(21)}>
        {label}
      </Supporting>
      {missing ? (
        <Supporting flex={1} fontSize={15} lineHeight={lh(21)}>
          Not added yet
        </Supporting>
      ) : (
        <BodyStrong flex={1} minWidth={0}>
          {value}
        </BodyStrong>
      )}
      {action}
    </XStack>
  )
}
