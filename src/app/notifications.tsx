import { router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ArrowLeft } from 'lucide-react-native'
import { Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { XStack, YStack } from 'tamagui'

import { Body, Title } from '@/components/ui/Typography'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

/** Opened from the bell on Home. A feature screen: own header, back button, no tab bar. */
export default function NotificationsScreen() {
  const insets = useSafeAreaInsets()
  const { palette, isDark } = useAppTheme()

  return (
    <YStack flex={1} backgroundColor="background" paddingTop={insets.top}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <XStack alignItems="center" height={64} paddingHorizontal={4} gap={4}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          android_ripple={{ color: palette.chip, borderless: true, radius: 24 }}
          style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
        >
          <ArrowLeft size={24} color={palette.ink} strokeWidth={2} />
        </Pressable>
        <Title fontSize={22} lineHeight={lh(28)} role="heading">
          Notifications
        </Title>
      </XStack>
      <YStack paddingHorizontal={20} paddingTop={24}>
        <Body color="muted">
          Messages from school will show up here once notifications are connected.
        </Body>
      </YStack>
    </YStack>
  )
}
