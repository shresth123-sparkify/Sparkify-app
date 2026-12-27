import { router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ArrowLeft } from 'lucide-react-native'
import { Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { YStack } from 'tamagui'

import { Body, Display } from '@/components/ui/Typography'
import { useAppTheme } from '@/theme/ThemeContext'

/**
 * Holding screen for a page that has not been designed yet. `back` adds a
 * back button, for pages opened from the Apps grid.
 */
export function ScreenStub({ title, body, back = false }: { title: string; body: string; back?: boolean }) {
  const insets = useSafeAreaInsets()
  const { palette, isDark } = useAppTheme()

  return (
    <YStack flex={1} backgroundColor="background" paddingTop={insets.top + (back ? 8 : 24)} paddingHorizontal={20}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {back ? (
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          android_ripple={{ color: palette.chip, borderless: true, radius: 24 }}
          style={{ width: 48, height: 48, marginLeft: -12, marginBottom: 8, alignItems: 'center', justifyContent: 'center' }}
        >
          <ArrowLeft size={24} color={palette.ink} strokeWidth={2} />
        </Pressable>
      ) : null}
      <Display role="heading">{title}</Display>
      <Body color="muted" marginTop={8} maxWidth={420}>
        {body}
      </Body>
    </YStack>
  )
}
