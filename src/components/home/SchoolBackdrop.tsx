import { Image, StyleSheet, useWindowDimensions, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

import { useAppTheme } from '@/theme/ThemeContext'

const school = require('../../../assets/images/school.jpg')

/** How far down the screen the photo reaches before it has faded out completely. */
const REACH = 0.5

/**
 * The school building behind the top of Home, fading into the page background
 * by the middle of the screen. A light veil of the background colour stays over
 * the whole photo so the date and greeting on top of it remain readable.
 * Purely decorative: hidden from screen readers and lets every touch through.
 */
export function SchoolBackdrop() {
  const { width, height } = useWindowDimensions()
  const { palette, isDark } = useAppTheme()
  const reach = Math.round(height * REACH)
  // The photo is bright, so dark themes keep it quieter.
  const veil = isDark ? 0.8 : 0.45

  return (
    <View
      pointerEvents="none"
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.box, { height: reach }]}
    >
      {/* Sized explicitly: on web an image only set to fill its box stays at its own pixel size. */}
      <Image source={school} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width, height: reach }} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.background} stopOpacity={veil} />
            <Stop offset="0.4" stopColor={palette.background} stopOpacity={veil + (1 - veil) * 0.35} />
            {/* Fully faded a little before the end, so the building's base melts away instead of showing an edge. */}
            <Stop offset="0.8" stopColor={palette.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#fade)" />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
})
