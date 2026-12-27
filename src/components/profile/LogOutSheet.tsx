import { Pressable } from 'react-native'
import { YStack } from 'tamagui'

import { BottomSheet } from '@/components/ui/BottomSheet'
import { PressScale } from '@/components/ui/PressScale'
import { Body, BodyStrong } from '@/components/ui/Typography'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'

/** Asks before logging out, with staying as the easy way back. */
export function LogOutSheet({ open, onClose, onLogOut }: { open: boolean; onClose: () => void; onLogOut: () => void }) {
  const { palette } = useAppTheme()

  return (
    <BottomSheet open={open} title="Log out of SPdash?" onClose={onClose}>
      <Body color="muted" maxWidth={420}>
        {"You'll need your password to log in again."}
      </Body>
      <YStack gap={10} marginTop={20}>
        <PressScale
          scaleTo={0.97}
          onPress={onLogOut}
          accessibilityRole="button"
          style={{
            minHeight: 52,
            borderRadius: radii.md,
            overflow: 'hidden',
            backgroundColor: palette.danger,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BodyStrong fontSize={16} color="background">
            Log out
          </BodyStrong>
        </PressScale>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          style={{
            minHeight: 52,
            borderRadius: radii.md,
            borderWidth: 1,
            borderColor: palette.line,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BodyStrong fontSize={16}>Stay logged in</BodyStrong>
        </Pressable>
      </YStack>
    </BottomSheet>
  )
}
