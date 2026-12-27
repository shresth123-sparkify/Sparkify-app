import { StatusBar } from 'expo-status-bar'
import { ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { YStack } from 'tamagui'

import { useTabBarSpace } from '@/components/navigation/AppTabBar'
import { FocusBlock } from '@/components/productivity/FocusBlock'
import { FocusMode } from '@/components/productivity/FocusMode'
import { ProgressRow } from '@/components/productivity/ProgressRow'
import { TaskList } from '@/components/productivity/TaskList'
import { NoticeBar } from '@/components/ui/NoticeBar'
import { Display, Supporting } from '@/components/ui/Typography'
import { useProductivity } from '@/features/productivity/ProductivityContext'
import { useAppTheme } from '@/theme/ThemeContext'
import { Probe } from '@/debugProbe'

/** Space between the page's sections (dp). */
const SECTION_GAP = 24

/**
 * Productivity: the focus timer (the page's green block), today's progress
 * (goal bar and this week's graph), and tonight's tasks.
 * Starting a session opens Focus mode over the whole screen.
 */
export default function ProductivityScreen() {
  const insets = useSafeAreaInsets()
  const tabBarSpace = useTabBarSpace(24)
  const { isDark } = useAppTheme()
  const { notice, dismissNotice, saveFailed } = useProductivity()
  // Notices float just above the tab bar.
  const noticeBottom = useTabBarSpace(8)

  return (
    <YStack flex={1} backgroundColor="background">
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: tabBarSpace }}
      >
        <YStack width="100%" maxWidth={640} alignSelf="center" paddingHorizontal={20} gap={SECTION_GAP}>
          <Display role="heading">Productivity</Display>

          {saveFailed ? (
            <Supporting
              color="warningInk"
              backgroundColor="warningSoft"
              borderRadius={6}
              paddingHorizontal={12}
              paddingVertical={10}
              aria-live="polite"
            >
              {"Couldn't save on this phone (storage may be full). Changes since then will be lost when the app closes."}
            </Supporting>
          ) : null}

          <Probe name="FocusBlock"><FocusBlock /></Probe>

          <ProgressRow />
          <Probe name="TaskList"><TaskList /></Probe>
        </YStack>
      </ScrollView>

      {notice ? (
        <NoticeBar
          key={notice.id}
          id={notice.id}
          text={notice.text}
          action={notice.action}
          stays={notice.stays}
          onDismiss={dismissNotice}
          bottom={noticeBottom}
        />
      ) : null}
      <FocusMode />
    </YStack>
  )
}
