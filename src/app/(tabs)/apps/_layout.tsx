import { Stack } from 'expo-router'

import { useAppTheme } from '@/theme/ThemeContext'

/**
 * The Apps tab's own stack: the grid (index) and every feature it opens.
 * Pages open inside the tab, so the floating bar stays; tapping Apps again
 * returns to the grid.
 */
export default function AppsLayout() {
  const { palette } = useAppTheme()
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }} />
}
