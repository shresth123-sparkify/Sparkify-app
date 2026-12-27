import { Stack } from 'expo-router'

import { ProductivityProvider } from '@/features/productivity/ProductivityContext'
import { useAppTheme } from '@/theme/ThemeContext'

/**
 * The Productivity tab's own stack: the main page (index), Focus history and
 * Exam prep. They share tasks, sessions and the running timer through
 * ProductivityProvider, so the timer keeps going while you look around.
 */
export default function ProductivityLayout() {
  const { palette } = useAppTheme()
  return (
    <ProductivityProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }} />
    </ProductivityProvider>
  )
}
