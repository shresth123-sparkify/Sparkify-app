import { router, type Href } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import {
  Bus,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesColumn,
  Megaphone,
  PenLine,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native'
import { ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { XStack, YStack } from 'tamagui'

import { useTabBarSpace } from '@/components/navigation/AppTabBar'
import { PressScale } from '@/components/ui/PressScale'
import { BodyStrong, Display, Title } from '@/components/ui/Typography'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

type AppItem = { label: string; href: Href; Icon: LucideIcon }
type Section = { title: string; items: AppItem[] }

/** The grid, grouped like the school's old app. Labels stay short so they never wrap mid-word. */
const SECTIONS: Section[] = [
  {
    title: 'Communication',
    items: [
      { label: 'Announcements', href: '/apps/announcements', Icon: Megaphone },
      { label: 'Attendance', href: '/apps/attendance', Icon: CalendarCheck },
      { label: 'Write to school', href: '/apps/write', Icon: PenLine },
    ],
  },
  {
    title: 'Academics',
    items: [
      { label: 'Rankings', href: '/apps/rankings', Icon: ChartNoAxesColumn },
    ],
  },
  {
    title: 'School life',
    items: [
      { label: 'Fees', href: '/apps/fees', Icon: Wallet },
      { label: 'Calendar', href: '/apps/calendar', Icon: CalendarDays },
      { label: 'Bus location', href: '/apps/bus', Icon: Bus },
    ],
  },
]

/** Tiles per row. */
const COLUMNS = 3
const GAP = 12

function AppTile({ item }: { item: AppItem }) {
  const { palette } = useAppTheme()
  const { Icon } = item
  return (
    <PressScale
      onPress={() => router.push(item.href)}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      android_ripple={{ color: palette.accentSoft }}
      containerStyle={{ flexGrow: 1, borderRadius: radii.lg, overflow: 'hidden' }}
      style={{ minHeight: 104, padding: 12, alignItems: 'center', justifyContent: 'center', gap: 10 }}
    >
      <YStack
        width={44}
        height={44}
        borderRadius={radii.md}
        backgroundColor="accentSoft"
        alignItems="center"
        justifyContent="center"
      >
        <Icon size={24} color={palette.ink} strokeWidth={2} />
      </YStack>
      <BodyStrong fontSize={13} lineHeight={lh(17)} textAlign="center" numberOfLines={2}>
        {item.label}
      </BodyStrong>
    </PressScale>
  )
}

/** Splits a section into rows of COLUMNS; a short last row keeps tile widths by padding with empty cells. */
function rowsOf(items: AppItem[]) {
  const rows: (AppItem | null)[][] = []
  for (let i = 0; i < items.length; i += COLUMNS) {
    const row: (AppItem | null)[] = items.slice(i, i + COLUMNS)
    while (row.length < COLUMNS) row.push(null)
    rows.push(row)
  }
  return rows
}

export default function AppsScreen() {
  const insets = useSafeAreaInsets()
  const tabBarSpace = useTabBarSpace(24)
  const { isDark } = useAppTheme()

  return (
    <YStack flex={1} backgroundColor="background">
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: tabBarSpace }}>
        <YStack width="100%" maxWidth={640} alignSelf="center" paddingHorizontal={20} gap={28}>
          <Display role="heading">Apps</Display>
          {SECTIONS.map((section) => (
            <YStack key={section.title} gap={GAP}>
              <Title role="heading">{section.title}</Title>
              {rowsOf(section.items).map((row, r) => (
                <XStack key={r} gap={GAP}>
                  {row.map((item, i) =>
                    item ? (
                      <YStack key={item.label} flexBasis={0} flexGrow={1} backgroundColor="card" borderRadius={radii.lg} borderWidth={1} borderColor="line">
                        <AppTile item={item} />
                      </YStack>
                    ) : (
                      <YStack key={`empty-${i}`} flexBasis={0} flexGrow={1} />
                    ),
                  )}
                </XStack>
              ))}
            </YStack>
          ))}
        </YStack>
      </ScrollView>
    </YStack>
  )
}
