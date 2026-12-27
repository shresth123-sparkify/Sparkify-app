import { router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, RefreshControl, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text, View, XStack, YStack } from 'tamagui'

import { DayBlock } from '@/components/home/DayBlock'
import { Greeting } from '@/components/home/Greeting'
import { NotificationsButton } from '@/components/home/NotificationsButton'
import { useTabBarSpace } from '@/components/navigation/AppTabBar'
import { QuoteBlock } from '@/components/home/QuoteBlock'
import { SchoolBackdrop } from '@/components/home/SchoolBackdrop'
import { AnnouncementSection } from '@/components/home/UpcomingList'
import { PressScale } from '@/components/ui/PressScale'
import { Supporting } from '@/components/ui/Typography'
import { getAnnouncements } from '@/data/home'
import { getMinuteQuote, stepQuote, type Quote } from '@/data/quotes'
import { getInitials, getUserData } from '@/data/user'
import { greetingFor } from '@/features/home/dayState'
import { useFocusVisit } from '@/hooks/useFocusVisit'
import { useNow } from '@/hooks/useNow'
import { fonts } from '@/theme/fonts'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

/** Space between the sections below the greeting (dp), always the same. */
const SECTION_GAP = 24
/**
 * The smallest Announcements card: a one-line title and the New/date row
 * (heading, body and "Also new" folded away), measured at 97. The
 * announcement gives way first; the quote is left out only when even this
 * would not fit beside it.
 */
const MIN_ANNOUNCEMENT = 100

/** How long a quote chosen by swiping stays before the minute schedule resumes (ms). */
const SWIPED_QUOTE_STAYS = 2 * 60_000

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** One short fade-and-rise each time Home comes into view; none if the system asks for reduced motion. */
function useEntrance(visit: number) {
  const [progress] = useState(() => new Animated.Value(0))
  useEffect(() => {
    let cancelled = false
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return
      if (reduce) progress.setValue(1)
      else {
        progress.setValue(0)
        Animated.timing(progress, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }).start()
      }
    })
    return () => {
      cancelled = true
    }
  }, [progress, visit])
  return useMemo(
    () => ({
      opacity: progress,
      transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
    }),
    [progress],
  )
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets()
  const tabBarSpace = useTabBarSpace()
  const { palette, isDark } = useAppTheme()
  const { now, refresh } = useNow()
  const [refreshing, setRefreshing] = useState(false)
  // Home fits the screen without scrolling: the page is exactly as tall as the
  // view. The gaps stay fixed; the quote panel takes the spare height, and on
  // short screens Announcements fits itself into what the quote's text leaves.
  const [viewHeight, setViewHeight] = useState(0)
  const [regionHeight, setRegionHeight] = useState(0)
  const [quoteHeight, setQuoteHeight] = useState(0)
  // On very short screens the quote gives way, so the newest announcement keeps its title and date.
  const showQuote = !regionHeight || !quoteHeight || regionHeight - quoteHeight - SECTION_GAP * 2 >= MIN_ANNOUNCEMENT
  const announcementRoom = regionHeight
    ? Math.max(0, regionHeight - SECTION_GAP - (showQuote ? quoteHeight + SECTION_GAP : 0))
    : undefined
  // Each return to Home remounts its content (key below), so every entrance plays again.
  const visit = useFocusVisit()
  const entrance = useEntrance(visit)
  const user = getUserData()

  // Recomputed when the minute changes. Sample data today; API calls later.
  const dayKey = now.toDateString()
  const announcements = useMemo(() => getAnnouncements(new Date(dayKey)), [dayKey])
  // A new quote every minute, from today's schedule in src/data/quotes.ts.
  // A quote reached by swiping stays for a couple of minutes, then the schedule takes over again.
  const [swiped, setSwiped] = useState<{ quote: Quote; until: number } | null>(null)
  const quote = swiped && now.getTime() < swiped.until ? swiped.quote : getMinuteQuote(now)
  // Stable for the minute, so a swipe in progress keeps its handler. Every
  // quote takes the same height, so any quote fits wherever the panel fits.
  const onQuoteStep = useCallback(
    (step: 1 | -1) =>
      setSwiped((prev) => {
        const current = prev && now.getTime() < prev.until ? prev.quote : getMinuteQuote(now)
        return { quote: stepQuote(current, step, now), until: Date.now() + SWIPED_QUOTE_STAYS }
      }),
    [now],
  )
  const dateLabel = `${WEEKDAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]}`
  const unread = announcements.filter((a) => a.unread).length

  // A short pause so the spinner reads as a refresh; cleared if Home unmounts mid-pull.
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(refreshTimer.current), [])
  const onRefresh = () => {
    if (refreshTimer.current) return
    setRefreshing(true)
    refreshTimer.current = setTimeout(() => {
      refreshTimer.current = undefined
      refresh()
      setRefreshing(false)
    }, 600)
  }

  return (
    <View flex={1} backgroundColor="background">
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <SchoolBackdrop />
      {/* Still a ScrollView, for pull-to-refresh; its content is held to the view's height so nothing scrolls. */}
      <ScrollView
        onLayout={(e) => setViewHeight(e.nativeEvent.layout.height)}
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: tabBarSpace,
          ...(viewHeight ? { height: viewHeight } : { flexGrow: 1 }),
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[palette.accentTintInk]}
            progressBackgroundColor={palette.card}
            tintColor={palette.accentTintInk}
            progressViewOffset={insets.top}
          />
        }
      >
        <YStack key={visit} flex={1} width="100%" maxWidth={640} alignSelf="center" paddingHorizontal={20}>
          <XStack alignItems="center" justifyContent="space-between" marginLeft={-4} marginRight={-12}>
            <PressScale
              scaleTo={0.9}
              onPress={() => router.navigate('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open your profile"
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
            >
              <View width={40} height={40} borderRadius={20} backgroundColor="accent" alignItems="center" justifyContent="center">
                <Text fontFamily="heading" fontSize={14} color="accentInk">
                  {getInitials(user)}
                </Text>
              </View>
            </PressScale>
            {/* Today's date, centred between the avatar and the bell. */}
            <YStack flex={1} alignItems="center" paddingHorizontal={8} accessible aria-label={dateLabel}>
              <Supporting color="ink" fontFamily={fonts.headingSemi} fontSize={17} lineHeight={lh(22)} numberOfLines={1}>
                {dateLabel}
              </Supporting>
            </YStack>
            <NotificationsButton unread={unread} />
          </XStack>

          <YStack marginTop={16}>
            <Greeting greeting={greetingFor(now)} name={user.firstName} />
          </YStack>

          {/* The greeting has its own entrance; the rest of the page fades up beneath it. */}
          <Animated.View style={[entrance, { flex: 1 }]}>
            <YStack marginTop={SECTION_GAP}>
              <DayBlock now={now} />
            </YStack>

            {/* The rest of the screen: Announcements, then the quote panel at its own fixed height. */}
            <YStack
              flex={1}
              position="relative"
              onLayout={(e) => {
                setRegionHeight(e.nativeEvent.layout.height)
              }}
            >
              <YStack marginTop={SECTION_GAP}>
                <AnnouncementSection items={announcements} now={now} maxHeight={announcementRoom} />
              </YStack>
              {showQuote ? (
                <YStack marginTop={SECTION_GAP}>
                  <QuoteBlock quote={quote} onContentHeight={setQuoteHeight} onStep={onQuoteStep} />
                </YStack>
              ) : (
                // Hidden, but still measured, so the panel comes back if the screen gets taller (rotation, font size).
                <View position="absolute" left={0} right={0} opacity={0} pointerEvents="none" aria-hidden>
                  <QuoteBlock quote={quote} onContentHeight={setQuoteHeight} />
                </View>
              )}
            </YStack>
          </Animated.View>
        </YStack>
      </ScrollView>
    </View>
  )
}
