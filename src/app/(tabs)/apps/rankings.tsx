import { router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ActivityIndicator, Animated, Easing, Pressable, RefreshControl, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { View, XStack, YStack } from 'tamagui'

import { useTabBarSpace } from '@/components/navigation/AppTabBar'
import { ExamTabs } from '@/components/rankings/ExamTabs'
import { MarksSheet } from '@/components/rankings/MarksSheet'
import { RankBlock, RankEmpty, RankMessage, RankResult } from '@/components/rankings/RankBlock'
import { TopThree } from '@/components/rankings/TopThree'
import { BodyStrong, Supporting } from '@/components/ui/Typography'
import { useRankings } from '@/features/rankings/useRankings'
import { useFocusVisit } from '@/hooks/useFocusVisit'
import { useReduceMotion } from '@/hooks/useReduceMotion'
import { useAppTheme } from '@/theme/ThemeContext'

/** Space between the sections below the exam tabs (dp). */
const SECTION_GAP = 32

/**
 * A short fade-in each time `key` changes, so switching exams (or coming back
 * to the tab) reads as the page turning to another result. It starts from a visible state, so nothing
 * flashes blank, and is skipped under Reduce Motion.
 */
function useSwitchFade(key: string | null) {
  const reduce = useReduceMotion()
  const [opacity] = useState(() => new Animated.Value(1))
  // The first result arrives at full strength; only a switch from one result to another fades.
  const previous = useRef(key)
  useEffect(() => {
    const switched = previous.current !== null && key !== null && previous.current !== key
    previous.current = key
    if (reduce || !switched) {
      opacity.setValue(1)
      return
    }
    opacity.setValue(0.3)
    const anim = Animated.timing(opacity, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    })
    anim.start()
    return () => anim.stop()
  }, [key, reduce, opacity])
  return opacity
}

export default function RankingsScreen() {
  const insets = useSafeAreaInsets()
  // The marks sheet ends the page; 24dp keeps its Total line well clear of the floating bar.
  const tabBarSpace = useTabBarSpace(24)
  const { palette, isDark } = useAppTheme()

  // Sample data today, loaded like an API call: it can be slow or fail (see `simulate` in dummy/rankings.ts).
  const { overview, examId, selectExam, result, reload } = useRankings()
  // With no exam to show (none published yet), only the overview counts.
  const busy = overview.status === 'loading' || (examId !== null && result.status === 'loading')

  // Pull to refresh shows its spinner only for a pull, not when an exam is switched.
  const [pulling, setPulling] = useState(false)
  if (pulling && !busy) setPulling(false)

  const ov = overview.data
  const examName = ov?.tabs.find((t) => t.id === examId)?.name
  const tryAgain = { label: 'Try again', onPress: reload }
  // A refresh failed but earlier results are still on screen: say so, quietly, and offer to retry.
  const refreshFailed = (ov && overview.status === 'error') || (result.isCurrent && result.status === 'error')
  // While the next exam loads, the last result stays on screen at full strength (dimming it would drop its
  // text below 6:1) and a line under the exam tabs says what is loading, instead of the page emptying.
  const switching = !!result.data && !result.isCurrent && result.status === 'loading'
  const shown = result.data && (result.isCurrent || switching) ? result.data : undefined
  // The new result fades in when it lands, not when the tab is tapped.
  // Coming back to Rankings plays the result's entrance again, as if the exam had just been opened.
  const visit = useFocusVisit()
  const revealKey = shown ? `${shown.exam.id}:${visit}` : null
  const opacity = useSwitchFade(revealKey)

  let block: ReactNode
  if (!ov) {
    block =
      overview.status === 'error' ? (
        <RankMessage title="Couldn't load your ranks" body="Check your internet connection, then try again." action={tryAgain} />
      ) : (
        <RankMessage busy title="Loading your ranks" />
      )
  } else if (!ov.latestExamId) {
    block = <RankEmpty nextExam={ov.nextExam} />
  } else if (shown) {
    block = (
      <View aria-busy={switching}>
        <RankResult
          result={shown}
          nextExam={shown.exam.id === ov.latestExamId ? ov.nextExam : null}
          fade={opacity}
          revealKey={revealKey ?? ''}
        />
      </View>
    )
  } else if (result.status === 'error') {
    block = (
      <RankMessage
        title={`Couldn't load ${examName ?? 'these'} results`}
        body="Check your internet connection, then try again."
        action={tryAgain}
      />
    )
  } else {
    block = <RankMessage busy title={`Loading ${examName ?? 'results'}`} />
  }

  return (
    <View flex={1} backgroundColor="background">
      {/* The green block runs under the status bar, so its icons take the block's ink. */}
      <StatusBar style={isDark ? 'dark' : 'light'} />
      <ScrollView
        // Android's scroll indicator would draw a grey line down the green banner's right edge.
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarSpace }}
        refreshControl={
          <RefreshControl
            refreshing={pulling && busy}
            onRefresh={() => {
              setPulling(true)
              reload()
            }}
            colors={[palette.accentTintInk]}
            progressBackgroundColor={palette.card}
            tintColor={palette.accentInk}
            progressViewOffset={insets.top}
          />
        }
      >
        {/* Back to the Apps grid; opened straight from a link, there is nothing to go back to, so it goes to the grid. */}
        <RankBlock topInset={insets.top} onBack={() => (router.canGoBack() ? router.back() : router.navigate('/apps'))}>
          {block}
        </RankBlock>
        {ov ? <ExamTabs tabs={ov.tabs} selectedId={examId} onSelect={selectExam} /> : null}

        {switching ? (
          <XStack
            width="100%"
            maxWidth={640}
            alignSelf="center"
            paddingHorizontal={20}
            paddingVertical={12}
            alignItems="center"
            gap={10}
            borderBottomWidth={1}
            borderColor="line"
            aria-live="polite"
          >
            <ActivityIndicator size="small" color={palette.accentTintInk} />
            <Supporting flex={1}>
              {`Loading ${examName ?? 'results'}. Showing ${shown?.exam.name ?? 'the last result'} until then.`}
            </Supporting>
          </XStack>
        ) : null}

        {refreshFailed ? (
          <XStack
            width="100%"
            maxWidth={640}
            alignSelf="center"
            paddingLeft={20}
            paddingRight={8}
            alignItems="center"
            gap={8}
            borderBottomWidth={1}
            borderColor="line"
            aria-live="polite"
          >
            <Supporting flex={1} paddingVertical={12}>
              {"Couldn't refresh. Showing the results you already had."}
            </Supporting>
            <Pressable
              onPress={reload}
              accessibilityRole="button"
              style={{ minHeight: 48, paddingHorizontal: 12, justifyContent: 'center' }}
            >
              <BodyStrong color="accentTintInk">Try again</BodyStrong>
            </Pressable>
          </XStack>
        ) : null}

        {shown ? (
          <Animated.View style={{ opacity }} aria-busy={switching}>
            <YStack width="100%" maxWidth={640} alignSelf="center" paddingHorizontal={20} paddingTop={28} gap={SECTION_GAP}>
              <TopThree
                podium={shown.podium}
                around={shown.around}
                hidden={shown.hidden}
                revealKey={revealKey ?? ''}
              />
              <MarksSheet subjects={shown.subjects} total={shown.me.total} outOf={shown.me.outOf} />
            </YStack>
          </Animated.View>
        ) : null}
      </ScrollView>
    </View>
  )
}
