import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter'
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans'

/**
 * Font files the app loads at boot (see `src/app/_layout.tsx`).
 *
 * On Android a custom font is picked by its exact family name, so every weight
 * is its own family. Never combine these with `fontWeight`: Android would fall
 * back to the system font.
 */
export const fontAssets = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
}

/** Raw family names, as Android knows them once loaded. */
export const fontFamilies = {
  display: 'PlusJakartaSans_800ExtraBold',
  heading: 'PlusJakartaSans_700Bold',
  headingSemi: 'PlusJakartaSans_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
} as const

type FontRole = keyof typeof fontFamilies

/**
 * Tamagui font token names (registered in `config.ts`). Use these in
 * `fontFamily`, e.g. `fontFamily={fonts.heading}`.
 * Plus Jakarta Sans for headings, Inter for body text, labels and controls.
 */
export const fonts: { [K in FontRole]: K } = {
  display: 'display',
  heading: 'heading',
  headingSemi: 'headingSemi',
  body: 'body',
  bodyMedium: 'bodyMedium',
  bodySemi: 'bodySemi',
}
