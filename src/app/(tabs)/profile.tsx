import { StatusBar } from 'expo-status-bar'
import { ChevronRight, Phone, Settings } from 'lucide-react-native'
import { useState } from 'react'
import { Linking, Pressable, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text, XStack, YStack } from 'tamagui'

import { useTabBarSpace } from '@/components/navigation/AppTabBar'
import { DetailRow, DetailSection } from '@/components/profile/DetailList'
import { IdCard } from '@/components/profile/IdCard'
import { LogOutSheet } from '@/components/profile/LogOutSheet'
import { PasswordSheet } from '@/components/profile/PasswordSheet'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { NoticeBar } from '@/components/ui/NoticeBar'
import { BodyStrong, Display, Supporting } from '@/components/ui/Typography'
import { getUserData } from '@/data/user'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { useAppTheme, type ThemePreference } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Match phone' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

/**
 * Appearance: follow the phone's light/dark setting, or always light or dark.
 * Three segments in one rounded frame; the chosen one takes the active tab's
 * pill colours. Announced as a group of radio options. The choice is saved.
 */
function AppearanceChoice() {
  const { palette, isDark, preference, setPreference } = useAppTheme()
  const now = isDark ? 'Dark' : 'Light'
  const detail = preference === 'system' ? `${now}, from your phone's setting` : `Always ${now.toLowerCase()}`

  return (
    <YStack paddingVertical={16} gap={12}>
      <YStack>
        <BodyStrong role="heading">Appearance</BodyStrong>
        <Supporting color="muted" marginTop={2}>
          {detail}
        </Supporting>
      </YStack>
      <XStack
        role="radiogroup"
        aria-label="Appearance"
        borderWidth={1}
        borderColor="line"
        borderRadius={radii.md + 4}
        padding={4}
        gap={4}
      >
        {OPTIONS.map((o) => {
          const on = preference === o.value
          return (
            <Pressable
              key={o.value}
              onPress={() => setPreference(o.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={o.label}
              android_ripple={{ color: palette.accentSoft }}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radii.md,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? palette.navPill : 'transparent',
              }}
            >
              <Text
                fontFamily={on ? fonts.headingSemi : fonts.bodyMedium}
                fontSize={14}
                lineHeight={lh(18)}
                color={on ? 'navPillInk' : 'muted'}
                numberOfLines={1}
              >
                {o.label}
              </Text>
            </Pressable>
          )
        })}
      </XStack>
    </YStack>
  )
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Space between the page's sections (dp). */
const SECTION_GAP = 24

/** "2011-08-23" → "23 August 2011", read as written (no time zone shift). */
function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return y && m && d ? `${d} ${MONTHS[m - 1]} ${y}` : iso
}

/** A full-width row in the Settings sheet that opens something. */
function SettingsRow({ label, danger, chevron, onPress }: { label: string; danger?: boolean; chevron?: boolean; onPress: () => void }) {
  const { palette } = useAppTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: palette.chip }}
      style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
    >
      <BodyStrong color={danger ? 'danger' : 'ink'}>{label}</BodyStrong>
      {chevron ? <ChevronRight size={20} color={palette.muted} strokeWidth={2} /> : null}
    </Pressable>
  )
}

/**
 * Profile: the student's school ID (the page's green block) and their record
 * as the school office keeps it. The record is read-only; the note under it
 * says who can correct it. Account settings open in a sheet from the gear at
 * the top right.
 */
export default function ProfileScreen() {
  const insets = useSafeAreaInsets()
  const tabBarSpace = useTabBarSpace(24)
  const noticeBottom = useTabBarSpace(8)
  const { palette, isDark } = useAppTheme()
  const user = getUserData()
  const [sheet, setSheet] = useState<'settings' | 'password' | 'logout' | null>(null)
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null)
  const show = (text: string) => {
    setSheet(null)
    setNotice({ id: Date.now(), text })
  }

  const bus = user.transport
    ? `Bus ${user.transport.busNumber}, picks up at ${user.transport.pickupTime} am from ${user.transport.stop}`
    : "Doesn't take the school bus"

  return (
    <YStack flex={1} backgroundColor="background">
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        // Same top padding and section gap as Productivity, so the titles line up across tabs.
        contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: tabBarSpace }}
      >
        <YStack width="100%" maxWidth={640} alignSelf="center" paddingHorizontal={20} gap={SECTION_GAP}>
          <XStack alignItems="center" justifyContent="space-between" gap={12}>
            <Display role="heading" flexShrink={1}>
              Profile
            </Display>
            <Pressable
              onPress={() => setSheet('settings')}
              accessibilityRole="button"
              accessibilityLabel="Settings"
              android_ripple={{ color: palette.chip, borderless: true, radius: 24 }}
              hitSlop={4}
              // Negative margins keep the 48dp target from making the title row taller than the title.
              style={{ width: 48, height: 48, marginVertical: -6, marginRight: -12, alignItems: 'center', justifyContent: 'center' }}
            >
              <Settings size={22} color={palette.ink} strokeWidth={2} />
            </Pressable>
          </XStack>

          <IdCard user={user} today={new Date()} />

          <DetailSection title="About you">
            <DetailRow label="Date of birth" value={formatDate(user.dateOfBirth)} />
            <DetailRow label="Email" value={user.email} />
          </DetailSection>

          <DetailSection title="Family">
            <DetailRow label="Father" value={user.father} />
            <DetailRow label="Mother" value={user.mother} />
            <DetailRow
              label="Phone"
              value={user.homePhone}
              action={
                <Pressable
                  onPress={() => Linking.openURL(`tel:${user.homePhone.replace(/\s/g, '')}`)}
                  accessibilityRole="button"
                  accessibilityLabel="Call home"
                  // Drawn at 44dp so the row matches its neighbours; the slop keeps a 48dp target.
                  hitSlop={2}
                  android_ripple={{ color: palette.accentSoft }}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: radii.md,
                    overflow: 'hidden',
                    backgroundColor: palette.accentTint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Phone size={20} color={palette.accentTintInk} strokeWidth={2} />
                </Pressable>
              }
            />
          </DetailSection>

          <DetailSection
            title="Home and bus"
            footer="These come from the school office. If something is wrong, tell your class teacher."
          >
            <DetailRow label="Address" value={user.address} />
            <DetailRow label="School bus" value={bus} />
          </DetailSection>

        </YStack>
      </ScrollView>

      {notice ? (
        <NoticeBar
          key={notice.id}
          id={notice.id}
          text={notice.text}
          onDismiss={() => setNotice(null)}
          bottom={noticeBottom}
        />
      ) : null}

      <BottomSheet open={sheet === 'settings'} title="Settings" onClose={() => setSheet(null)}>
        <AppearanceChoice />
        <YStack borderTopWidth={1} borderBottomWidth={1} borderColor="line">
          <SettingsRow label="Change password" chevron onPress={() => setSheet('password')} />
        </YStack>
        <SettingsRow label="Log out" danger onPress={() => setSheet('logout')} />
      </BottomSheet>
      <PasswordSheet
        open={sheet === 'password'}
        onClose={() => setSheet(null)}
        onChanged={() => show('Password changed')}
      />
      <LogOutSheet
        open={sheet === 'logout'}
        onClose={() => setSheet(null)}
        onLogOut={() => show('Logged out (demo)')}
      />
    </YStack>
  )
}
