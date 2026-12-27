// TEMPORARY: reports layout and theme values from the phone to the Metro log. Delete after debugging.
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { useTheme } from 'tamagui'

import { useAppTheme } from '@/theme/ThemeContext'

export function Probe({ name, children }: { name: string; children: ReactNode }) {
  const t = useTheme()
  const { palette, name: themeName } = useAppTheme()
  console.log(`[probe] ${name} theme=${themeName} tamagui.accent=${String(t.accent?.val)} tamagui.ink=${String(t.ink?.val)} tamagui.background=${String(t.background?.val)} palette.accent=${palette.accent}`)
  return (
    <View onLayout={(e) => console.log(`[probe] ${name} layout ${JSON.stringify(e.nativeEvent.layout)}`)}>
      {children}
    </View>
  )
}
