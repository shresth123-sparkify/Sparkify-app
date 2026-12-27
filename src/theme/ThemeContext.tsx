import AsyncStorage from '@react-native-async-storage/async-storage'
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider, type Theme as NavigationTheme } from 'expo-router'
import * as SystemUI from 'expo-system-ui'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useColorScheme } from 'react-native'
import { TamaguiProvider, Theme } from 'tamagui'

import { config, darkTheme, lightTheme, palettes, themeOrder, type Palette, type ThemeName } from './config'

/** What the student picked on the Profile tab: follow the phone, or always light or dark. */
export type ThemePreference = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'spdash.themePreference'

const isPreference = (v: unknown): v is ThemePreference => v === 'system' || v === 'light' || v === 'dark'

/**
 * The saved Appearance choice, or "system" when there is none (first launch)
 * or storage can't be read. The root layout waits for this before hiding the
 * splash screen, so the app never opens in the wrong theme and then flips.
 */
export async function loadThemePreference(): Promise<ThemePreference> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY)
    return isPreference(saved) ? saved : 'system'
  } catch {
    return 'system'
  }
}

type AppThemeValue = {
  /** active theme key, e.g. `forest` */
  name: ThemeName
  palette: Palette
  isDark: boolean
  themeOrder: ThemeName[]
  /** The Appearance choice; `name` follows from it and the phone's setting. */
  preference: ThemePreference
  /** Change and save the Appearance choice. */
  setPreference: (next: ThemePreference) => void
  /** Show one palette regardless of the preference (for trying the alternates); not saved. */
  setTheme: (name: ThemeName) => void
}

const AppThemeContext = createContext<AppThemeValue | null>(null)

/** React Navigation's own colours (screen backgrounds behind transitions, headers), taken from the palette. */
function navigationTheme(palette: Palette, isDark: boolean): NavigationTheme {
  const base = isDark ? DarkTheme : DefaultTheme
  return {
    ...base,
    dark: isDark,
    colors: {
      ...base.colors,
      primary: palette.accent,
      background: palette.background,
      card: palette.card,
      text: palette.ink,
      border: palette.line,
      notification: palette.highlight,
    },
  }
}

export function AppThemeProvider({
  children,
  initialPreference = 'system',
}: {
  children: ReactNode
  initialPreference?: ThemePreference
}) {
  const scheme = useColorScheme()
  const [preference, setPreferenceState] = useState<ThemePreference>(initialPreference)
  const [override, setOverride] = useState<ThemeName | null>(null)

  const wantsDark = preference === 'dark' || (preference === 'system' && scheme === 'dark')
  const name = override ?? (wantsDark ? darkTheme : lightTheme)
  const palette = palettes[name]
  const isDark = palette.scheme === 'dark'

  const setPreference = useCallback((next: ThemePreference) => {
    setOverride(null)
    setPreferenceState(next)
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
      // Not saved: the choice still applies until the app closes.
    })
  }, [])

  const setTheme = useCallback((next: ThemeName) => setOverride(next), [])

  // The Android window behind the app (seen on launch, behind the keyboard and during transitions).
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(palette.background).catch(() => {})
  }, [palette.background])

  const value = useMemo<AppThemeValue>(
    () => ({ name, palette, isDark, themeOrder, preference, setPreference, setTheme }),
    [name, palette, isDark, preference, setPreference, setTheme],
  )
  const navTheme = useMemo(() => navigationTheme(palette, isDark), [palette, isDark])

  return (
    <TamaguiProvider config={config} defaultTheme={name}>
      <AppThemeContext.Provider value={value}>
        <NavigationThemeProvider value={navTheme}>
          <Theme name={name}>{children}</Theme>
        </NavigationThemeProvider>
      </AppThemeContext.Provider>
    </TamaguiProvider>
  )
}

export function useAppTheme() {
  const context = useContext(AppThemeContext)
  if (!context) {
    throw new Error('useAppTheme must be used inside <AppThemeProvider>')
  }
  return context
}
