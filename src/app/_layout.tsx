import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useState, type ReactNode } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { fontAssets } from '@/theme/fonts'
import { AppThemeProvider, loadThemePreference, useAppTheme, type ThemePreference } from '@/theme/ThemeContext'

// Keep the splash screen up until the brand fonts and the saved Appearance
// choice are ready, so text never flashes in the system font and the app
// never opens in the wrong theme.
SplashScreen.preventAutoHideAsync()

/** The root stack, with every screen's background in the theme so no light grey shows behind transitions. */
function ThemedStack({ children }: { children: ReactNode }) {
  const { palette } = useAppTheme()
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }}>
      {children}
    </Stack>
  )
}

export default function RootLayout() {
  const [loaded, error] = useFonts(fontAssets)
  const [preference, setPreference] = useState<ThemePreference | null>(null)

  useEffect(() => {
    loadThemePreference().then(setPreference)
  }, [])

  const ready = (loaded || !!error) && preference !== null

  useEffect(() => {
    if (ready) SplashScreen.hideAsync()
  }, [ready])

  if (!ready) return null

  return (
    <SafeAreaProvider>
      <AppThemeProvider initialPreference={preference}>
        <ThemedStack>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="notifications" />
        </ThemedStack>
      </AppThemeProvider>
    </SafeAreaProvider>
  )
}
