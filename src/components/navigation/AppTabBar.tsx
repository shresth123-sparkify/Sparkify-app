import type { BottomTabBarProps } from 'expo-router/js-tabs'
import { CircleUser, House, LayoutGrid, ListTodo, type LucideIcon } from 'lucide-react-native'
import { Fragment, useEffect, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, Keyboard, Platform, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { Text, XStack, YStack } from 'tamagui'

import { useReduceMotion } from '@/hooks/useReduceMotion'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

const ICONS: Record<string, LucideIcon> = {
  index: House,
  productivity: ListTodo,
  apps: LayoutGrid,
  profile: CircleUser,
}

/**
 * Bar geometry (dp). Everything is concentric: each tab is a rounded square
 * on the control radius, and the bar's radius is that plus the padding and
 * border around it, so the outer curve runs parallel to the inner one.
 */
/** Size of each tab square; also its touch target (48dp minimum). */
const ITEM = 48
/** Space between the tabs and the bar's edge, on every side. */
const PAD = 6
/**
 * Smallest space between neighbouring tabs' squares; sets the bar's width
 * (320dp, the content column on a 360-wide phone). The space actually shown
 * is shared out evenly, see AppTabBar.
 */
const GAP = 6
const BORDER = 1
const BAR_HEIGHT = ITEM + PAD * 2 + BORDER * 2
const BAR_RADIUS = radii.md + PAD + BORDER
const BOTTOM_GAP = 12

/**
 * Space a tab screen must leave at the bottom of its content so the last item
 * sits fully above the floating bar: the phone's bottom inset (gesture or
 * button bar), the bar itself, and `clearance` dp of air above it. Scrolling
 * pages use 24 so their last line never looks tucked under the bar; Home,
 * which fits the screen without scrolling, keeps 16.
 */
export function useTabBarSpace(clearance = 16) {
  const insets = useSafeAreaInsets()
  return Math.max(insets.bottom, BOTTOM_GAP) + BAR_HEIGHT + clearance
}

/** Icon size, and the inset that centres it in a 48dp tab. */
const ICON = 22
const ICON_INSET = (ITEM - ICON) / 2
/** Space between the icon and the label, and after the label, in the open pill. */
const LABEL_GAP = 8
const LABEL_END = 16
/** Longest label width before it is cut short (only at large font scales). */
const LABEL_MAX = 96

/** Width of an open pill holding a label `labelWidth` wide. */
const openWidth = (labelWidth: number) => ITEM - ICON_INSET + LABEL_GAP + labelWidth + LABEL_END

/**
 * One 0 → 1 value per tab, 1 for the active one. Kept together so each gap can
 * follow the tabs on both its sides. Width and margins are animated, so this
 * runs on the JS thread; it is four small views.
 */
/**
 * How far the fade reaches above the bar (dp): about as far as the bar's
 * shadow shows (24dp blur, offset 8dp down). From the bar's top edge down it is solid.
 */
const FADE_ABOVE = 16
/** How quickly the fade appears when a page loads or the tab changes (ms). */
const FADE_IN = 150

/**
 * The page's background behind the floating bar: solid from the bar's top
 * edge to the bottom of the screen, with a short fade above it, so content
 * scrolling down dissolves just before it reaches the bar. It appears quickly each time a page loads or the tab
 * changes, and is simply there under Reduce Motion. Touches pass through it.
 */
function BottomFade({ height, pageKey }: { height: number; pageKey: number }) {
  // Where the fade turns solid: the bar's top edge, as a fraction of the fade's height.
  const solidFrom = Math.min(1, FADE_ABOVE / height)
  const { palette } = useAppTheme()
  const reduce = useReduceMotion()
  const [opacity] = useState(() => new Animated.Value(reduce ? 1 : 0))
  useEffect(() => {
    if (reduce) {
      opacity.setValue(1)
      return
    }
    opacity.setValue(0)
    const anim = Animated.timing(opacity, { toValue: 1, duration: FADE_IN, easing: Easing.out(Easing.quad), useNativeDriver: true })
    anim.start()
    return () => anim.stop()
  }, [pageKey, reduce, opacity])

  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height, opacity }}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="tabBarFade" x1="0" y1="0" x2="0" y2="1">
            {/* Clear at the top, solid by the bar's top edge, then solid to the screen's bottom. */}
            <Stop offset="0" stopColor={palette.background} stopOpacity={0} />
            <Stop offset={solidFrom} stopColor={palette.background} stopOpacity={1} />
            <Stop offset="1" stopColor={palette.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#tabBarFade)" />
      </Svg>
    </Animated.View>
  )
}

function useActiveProgress(count: number, active: number) {
  const [values] = useState(() => Array.from({ length: count }, (_, i) => new Animated.Value(i === active ? 1 : 0)))
  useEffect(() => {
    let cancelled = false
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return
      values.forEach((v, i) => {
        const on = i === active
        if (reduce) v.setValue(on ? 1 : 0)
        else
          Animated.timing(v, {
            toValue: on ? 1 : 0,
            duration: on ? 280 : 180,
            easing: on ? Easing.out(Easing.exp) : Easing.out(Easing.quad),
            useNativeDriver: false,
          }).start()
      })
    })
    return () => {
      cancelled = true
    }
  }, [active, values])
  return values
}

/** True while the on-screen keyboard is up. */
function useKeyboardShown() {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    // iOS warns before the keyboard moves, so the bar can leave with it; Android only reports after.
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () =>
      setShown(true),
    )
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () =>
      setShown(false),
    )
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])
  return shown
}

/**
 * One destination. Inactive, it is a 48dp icon circle. Active, it stretches
 * into a sage pill that names the tab: the icon stays where it was and the
 * label is uncovered to its right as the pill widens.
 */
function TabItem({
  label,
  Icon,
  focused,
  progress,
  onPress,
  onLongPress,
  onLabelWidth,
}: {
  label: string
  Icon: LucideIcon
  focused: boolean
  progress: Animated.Value
  onPress: () => void
  onLongPress: () => void
  onLabelWidth: (width: number) => void
}) {
  const { palette } = useAppTheme()
  // The label sits in a fixed-width box outside the flow, so it measures its
  // natural width rather than the width of the still-closed pill.
  const [labelWidth, setLabelWidth] = useState(0)
  const open = openWidth(labelWidth)

  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [ITEM, Math.max(open, ITEM)],
  })
  const pillOpacity = progress
  const labelOpacity = progress.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, 0, 1],
  })

  return (
    <Animated.View
      style={{
        width,
        height: ITEM,
        borderRadius: radii.md,
        overflow: 'hidden',
      }}
    >
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        android_ripple={{ color: palette.accentSoft }}
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: ICON_INSET,
        }}
      >
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            borderRadius: radii.md,
            // A pale green tint, quieter than the sage it used to be, so the bar doesn't compete with the page.
            backgroundColor: palette.accentTint,
            opacity: pillOpacity,
          }}
        />
        {/* Raised so it paints above the pill on web too. */}
        <YStack zIndex={1}>
          <Icon size={ICON} strokeWidth={2} color={focused ? palette.accentTintInk : palette.muted} />
        </YStack>
        <Animated.View
          style={{
            position: 'absolute',
            left: ICON_INSET + ICON + LABEL_GAP,
            width: LABEL_MAX,
            alignItems: 'flex-start',
            zIndex: 1,
            opacity: labelOpacity,
          }}
          importantForAccessibility="no-hide-descendants"
        >
          <Text
            onLayout={(e) => {
              const w = Math.ceil(e.nativeEvent.layout.width)
              setLabelWidth(w)
              onLabelWidth(w)
            }}
            fontFamily={fonts.headingSemi}
            fontSize={13}
            lineHeight={lh(16)}
            color="accentTintInk"
            numberOfLines={1}
          >
            {label}
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  )
}

/**
 * Floating navigation bar: a compact capsule centred above the page holding
 * four circular icon tabs. The active tab opens into a pale green pill that shows
 * its name; the others stay icon-only and announce their names to screen
 * readers. It is the only thing on a page allowed a shadow, because it is the
 * only thing that truly floats.
 *
 * Content scrolls underneath it, so tab screens pad their scroll content with
 * `useTabBarSpace()`.
 */
export function AppTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { palette } = useAppTheme()
  // The bar is sized for the longest label, so it keeps one width whichever tab
  // is open instead of re-centring (and shifting every icon) on each switch.
  const [labelWidths, setLabelWidths] = useState<Record<string, number>>({})
  const longest = Math.max(0, ...Object.values(labelWidths))
  const count = state.routes.length
  const progress = useActiveProgress(count, state.index)
  const keyboardShown = useKeyboardShown()
  // Fits the widest case (open pill in the middle, an extra inset on both its sides) and then
  // stays this width whichever tab is open, so the bar never shifts or re-centres.
  const barWidth = (count - 1) * ITEM + openWidth(longest) + (count - 1) * GAP + 2 * ICON_INSET + PAD * 2 + BORDER * 2

  const barBottom = Math.max(insets.bottom, BOTTOM_GAP)
  // Home fits the screen and never scrolls under the bar, so the fade would only wash over its quote panel.
  const showFade = !keyboardShown && state.routes[state.index]?.name !== 'index'

  return (
    <>
      {showFade ? <BottomFade height={barBottom + BAR_HEIGHT + FADE_ABOVE} pageKey={state.index} /> : null}
      <YStack
        position="absolute"
        left={0}
        right={0}
        bottom={barBottom}
        alignItems="center"
        pointerEvents="box-none"
        // Out of the way while typing, so it never covers a text field or its results.
        // Hidden rather than removed, so it keeps its measured width.
        display={keyboardShown ? 'none' : 'flex'}
      >
        <XStack
          role="tablist"
          height={BAR_HEIGHT}
          width={longest ? barWidth : undefined}
          padding={PAD}
          alignItems="center"
          justifyContent="flex-start"
          backgroundColor="card"
          borderRadius={BAR_RADIUS}
          borderWidth={BORDER}
          borderColor="line"
          style={{
            shadowColor: palette.shadow,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 1,
            shadowRadius: 24,
            elevation: 8,
          }}
        >
          {state.routes.map((route, index) => {
            const focused = index === state.index
            const { options } = descriptors[route.key]
            const label = options.title ?? route.name

            const onPress = () => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              })
              if (!focused && !event.defaultPrevented) navigateToTab(route.key)
            }
            const onLongPress = () => emitter.emit({ type: 'tabLongPress', target: route.key })

            // Spacing: every tab square sits PAD in from the bar on all sides, so a pill at either end
            // nests in the bar's corner. Between tabs, the free width is shared by equal flexible
            // spacers, so the open pill sits a little closer to its neighbours than the icons sit to
            // each other: an icon's square has empty space around the glyph, the pill's edge doesn't.
            return (
              <Fragment key={route.key}>
                {index > 0 && <YStack flex={1} minWidth={GAP} />}
                <YStack>
                  <TabItem
                    label={label}
                    Icon={ICONS[route.name] ?? House}
                    focused={focused}
                    progress={progress[index]}
                    onPress={onPress}
                    onLongPress={onLongPress}
                    onLabelWidth={(w) =>
                      setLabelWidths((prev) => (prev[route.key] === w ? prev : { ...prev, [route.key]: w }))
                    }
                  />
                </YStack>
              </Fragment>
            )
          })}
        </XStack>
      </YStack>
    </>
  )
}
