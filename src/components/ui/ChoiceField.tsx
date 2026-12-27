import { Children, type ReactNode } from 'react'
import { Pressable } from 'react-native'
import { View, XStack, YStack } from 'tamagui'

import { Body, BodyStrong } from '@/components/ui/Typography'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'

/** Splits a list into rows of `n`. */
export function rowsOf<T>(items: T[], n: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / n) }, (_, r) => items.slice(r * n, r * n + n))
}

/**
 * A labelled group of choices (a radio group). With `columns`, they sit in a
 * grid of equal-width columns so every row spans the full width; a short last
 * row keeps the same column widths.
 */
export function ChoiceField({ label, columns, children }: { label: string; columns?: number; children: ReactNode }) {
  const items = Children.toArray(children)
  return (
    <YStack gap={8}>
      <BodyStrong fontSize={14}>{label}</BodyStrong>
      {columns ? (
        <YStack gap={8} role="radiogroup" aria-label={label}>
          {rowsOf(items, columns).map((row, r) => (
            <XStack key={r} gap={8}>
              {row.map((item, i) => (
                <View key={i} flex={1}>
                  {item}
                </View>
              ))}
              {Array.from({ length: columns - row.length }, (_, i) => (
                <View key={`gap-${i}`} flex={1} />
              ))}
            </XStack>
          ))}
        </YStack>
      ) : (
        <XStack gap={8} flexWrap="wrap" role="radiogroup" aria-label={label}>
          {children}
        </XStack>
      )}
    </YStack>
  )
}

/** One pill in a ChoiceField; the chosen one is tinted green. */
export function Choice({ on, label, hint, onPress }: { on: boolean; label: string; hint?: string; onPress: () => void }) {
  const { palette } = useAppTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityHint={hint}
      hitSlop={{ top: 4, bottom: 4 }}
      style={{
        minHeight: 40,
        paddingHorizontal: 6,
        borderRadius: radii.md,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: on ? palette.accentTint : palette.line,
        backgroundColor: on ? palette.accentTint : 'transparent',
      }}
    >
      <Body numberOfLines={1} fontSize={14} fontFamily={on ? fonts.bodySemi : fonts.body} color={on ? 'accentTintInk' : 'ink'}>
        {label}
      </Body>
    </Pressable>
  )
}
