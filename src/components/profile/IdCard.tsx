import { Text, XStack, YStack } from 'tamagui'

import { Headline, Label, Supporting, Title } from '@/components/ui/Typography'
import { getInitials, type UserData } from '@/data/user'
import { fonts } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { lh } from '@/theme/units'

/** The school year runs April to March: "2026–27". */
function sessionLabel(today: Date) {
  const start = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1
  return `${start}–${String(start + 1).slice(-2)}`
}

/** One fact on the card: a small label over its value. Facts in a row share it equally. */
function Fact({ label, value, first }: { label: string; value: string; first?: boolean }) {
  return (
    <YStack
      flex={1}
      flexBasis={0}
      gap={2}
      paddingLeft={first ? 0 : 12}
      paddingRight={8}
      borderLeftWidth={first ? 0 : 1}
      borderColor="accentLine"
    >
      <Label color="onAccentMuted">{label}</Label>
      <Title color="accentInk" fontVariant={['tabular-nums']}>
        {value}
      </Title>
    </YStack>
  )
}

/**
 * The page's green block: the student's school ID. Initials stand in for a
 * photo. Under the name, two ruled rows: roll number and blood group as
 * columns, then the admission number across the full width (it is the one
 * offices ask for, and too long for a column on narrow phones).
 */
export function IdCard({ user, today }: { user: UserData; today: Date }) {
  const name = `${user.firstName} ${user.lastName}`
  const session = sessionLabel(today)

  return (
    <YStack
      backgroundColor="accent"
      borderRadius={radii.lg}
      paddingHorizontal={18}
      paddingTop={18}
      paddingBottom={14}
      gap={16}
      accessible
      aria-label={`School ID. ${name}, class ${user.className}, section ${user.section}. Roll number ${user.rollNumber}. Admission number ${user.admissionNumber}.${user.bloodGroup ? ` Blood group ${user.bloodGroup}.` : ''} Session ${session}.`}
    >
      <XStack gap={16} alignItems="center">
        <YStack
          width={76}
          height={92}
          borderRadius={radii.md}
          backgroundColor="idTile"
          alignItems="center"
          justifyContent="center"
        >
          <Text fontFamily={fonts.display} fontSize={28} lineHeight={lh(34)} color="idTileInk">
            {getInitials(user)}
          </Text>
        </YStack>
        <YStack flex={1} gap={4}>
          <Headline color="accentInk">{name}</Headline>
          <Supporting fontSize={15} lineHeight={lh(21)} color="onAccentMuted">
            Class {user.className}, section {user.section}
          </Supporting>
        </YStack>
      </XStack>

      <YStack>
        <XStack borderTopWidth={1} borderColor="accentLine" paddingVertical={12}>
          <Fact first label="Roll no." value={String(user.rollNumber)} />
          {user.bloodGroup ? <Fact label="Blood group" value={user.bloodGroup} /> : null}
        </XStack>
        <XStack borderTopWidth={1} borderColor="accentLine" paddingTop={12}>
          <Fact first label="Admission no." value={user.admissionNumber} />
        </XStack>
      </YStack>

      <Label fontFamily={fonts.body} color="onAccentMuted">
        {`St. Paul's High School, Hajipur. Session ${session}`}
      </Label>
    </YStack>
  )
}
