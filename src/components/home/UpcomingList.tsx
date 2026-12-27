import { CalendarCheck } from 'lucide-react-native'
import { useRef, useState } from 'react'
import { View, XStack, YStack } from 'tamagui'

import { Body, BodyStrong, Label, Supporting, Title } from '@/components/ui/Typography'
import type { Announcement, UpcomingItem } from '@/data/home'
import { radii } from '@/theme/radii'
import { CARD_PADDING } from '@/theme/spacing'
import { useAppTheme } from '@/theme/ThemeContext'
import { lh } from '@/theme/units'

const WEEKDAY_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function Divider() {
  return <View height={1} backgroundColor="line" />
}

/**
 * Each kind of item gets its own date-tile tint, drawn from the Forest & Earth
 * palette: homework stays quiet (it is the most common), tests take earth brown,
 * notices keep their muted orange and events take sage. The row's detail text
 * always names the kind too, so colour is never the only cue.
 */
const KIND_TILE = {
  homework: { bg: 'chip', fg: 'ink' },
  test: { bg: 'secondarySoft', fg: 'secondaryInk' },
  notice: { bg: 'highlightSoft', fg: 'highlightInk' },
  event: { bg: 'accentTint', fg: 'accentTintInk' },
} as const

function UpcomingRow({ item }: { item: UpcomingItem }) {
  const tile = KIND_TILE[item.kind]
  return (
    <XStack alignItems="center" gap={14} paddingVertical={13} minHeight={56}>
      <YStack width={44} paddingVertical={5} borderRadius={radii.md} alignItems="center" backgroundColor={tile.bg}>
        <Title lineHeight={lh(22)} color={tile.fg}>
          {item.date.getDate()}
        </Title>
        <Label fontFamily="bodyMedium" fontSize={11} color={tile.fg}>
          {WEEKDAY_SHORT[item.date.getDay()]}
        </Label>
      </YStack>
      <YStack flex={1}>
        <BodyStrong>{item.title}</BodyStrong>
        <Supporting>{item.detail}</Supporting>
      </YStack>
      {item.kind === 'notice' ? (
        <View backgroundColor="highlightSoft" borderRadius={radii.sm} paddingHorizontal={8} paddingVertical={3}>
          <Label color="highlightInk" fontSize={11}>
            Notice
          </Label>
        </View>
      ) : null}
    </XStack>
  )
}

function AttendanceRow({
  present,
  schoolDays,
  monthLabel,
}: {
  present: number
  schoolDays: number
  monthLabel: string
}) {
  const { palette } = useAppTheme()
  const percent = Math.round((present / schoolDays) * 100)

  return (
    <XStack
      alignItems="center"
      gap={14}
      paddingVertical={13}
      accessible
      role="group"
      aria-label={`Attendance ${monthLabel.toLowerCase()}: ${percent} percent, ${present} of ${schoolDays} school days`}
    >
      <View width={44} alignItems="center">
        <CalendarCheck size={22} color={palette.accent} strokeWidth={2} />
      </View>
      <YStack flex={1}>
        <BodyStrong>Attendance {monthLabel.toLowerCase()}</BodyStrong>
        <Supporting>
          {present} of {schoolDays} school days present
        </Supporting>
      </YStack>
      <BodyStrong color="accent">{percent}%</BodyStrong>
    </XStack>
  )
}

export function UpcomingSection({
  items,
  attendance,
}: {
  items: UpcomingItem[]
  attendance: { present: number; schoolDays: number; monthLabel: string }
}) {
  return (
    <YStack>
      <Title role="heading" marginBottom={2}>
        Coming up
      </Title>
      {items.length === 0 ? (
        <Supporting paddingVertical={13}>Nothing due this week. Enjoy it.</Supporting>
      ) : (
        items.map((item) => (
          <YStack key={item.id}>
            <UpcomingRow item={item} />
            <Divider />
          </YStack>
        ))
      )}
      <AttendanceRow {...attendance} />
    </YStack>
  )
}

function postedLabel(posted: Date, now: Date) {
  const a = new Date(posted.getFullYear(), posted.getMonth(), posted.getDate()).getTime()
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const days = Math.round((b - a) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  // Past yesterday, the actual day is clearer than "3 days ago".
  const weekday = WEEKDAY_SHORT[posted.getDay()][0] + WEEKDAY_SHORT[posted.getDay()].slice(1).toLowerCase()
  return `${weekday} ${posted.getDate()} ${MONTH_SHORT[posted.getMonth()]}`
}

/** How many other unread titles the card lists before summarising the rest as "+N more". */
const MORE_UNREAD = 2

/** Body text line height, and the most lines it shows. */
const BODY_LINE = 21
/** Height the "Also new" part takes when folded to one line: 16 margin, 12 padding, 1 rule, a 16 label, and slack for font metrics. */
const FOLDED_ALSO = 52

type Need = { sig: string; card: number; body: number; also: number }

/** Space between the title, body and New/date row (the YStack's gap). */
const ITEM_GAP = 6
/** The "Announcements" heading and the 10 below it: the last thing to fold away. */
const HEADER = 31

/**
 * How the card fits in `maxHeight`, from its natural measurements: first the
 * "Also new" list folds to one line, then the body text gives up lines, then
 * it hides, then the folded line goes (the bell's dot still shows there is
 * more unread), then the "Announcements" heading, and last the title keeps a
 * single line. The title and the New/date row always stay, so the card is
 * never cut off part-way.
 */
function fitTo(need: Need | null, maxHeight: number | undefined, hasAlso: boolean) {
  const full = {
    fold: false,
    showAlso: true,
    lines: undefined as number | undefined,
    showBody: true,
    titleLines: undefined as number | undefined,
    showHeader: true,
  }
  if (maxHeight === undefined || !need || need.card <= maxHeight) return full
  let h = need.card
  const fold = hasAlso
  if (fold) h = h - (need.also + 16) + FOLDED_ALSO
  if (h <= maxHeight) return { ...full, fold }
  const lines = Math.round(need.body / BODY_LINE) - Math.ceil((h - maxHeight) / BODY_LINE)
  if (lines >= 1) return { ...full, fold, lines }
  h -= need.body + ITEM_GAP
  const noBody = { ...full, fold, showBody: false }
  if (h <= maxHeight) return noBody
  if (fold) h -= FOLDED_ALSO
  if (h <= maxHeight) return { ...noBody, showAlso: false }
  h -= HEADER
  const bare = { ...noBody, showAlso: false, showHeader: false }
  if (h <= maxHeight) return bare
  return { ...bare, titleLines: 1 }
}

function NewChip() {
  return (
    <View backgroundColor="highlightSoft" borderRadius={radii.sm} paddingHorizontal={8} paddingVertical={3}>
      <Label color="highlightInk" fontSize={11}>
        New
      </Label>
    </View>
  )
}

/**
 * The newest announcement as one full-width Paper White card with a hairline:
 * a quiet "Announcements" header row, the announcement's title in Title, up to
 * four lines of its text, then a "New" chip (when unread) and the posted date.
 * Any other unread announcements are listed by title at the bottom, so none
 * is ever hidden from Home.
 */
export function AnnouncementSection({
  items,
  now,
  maxHeight,
}: {
  items: Announcement[]
  now: Date
  /** When given, the card fits itself into this height (see `fitTo`) so Home never scrolls. */
  maxHeight?: number
}) {
  const newestFirst = [...items].sort((a, b) => b.postedAt.getTime() - a.postedAt.getTime())
  const latest = newestFirst[0]
  const otherUnread = newestFirst.slice(1).filter((a) => a.unread)
  const listed = otherUnread.slice(0, MORE_UNREAD)
  const extra = otherUnread.length - listed.length

  // Natural heights, measured once with everything shown, for each set of announcements.
  const sig = `${latest?.id ?? ''}|${otherUnread.map((a) => a.id).join(',')}`
  const [need, setNeed] = useState<Need | null>(null)
  const measured = need?.sig === sig ? need : null
  // Always measured first, even before Home passes a `maxHeight`: the card's
  // layout may never change again, so a later measurement would never come.
  const measuring = !measured
  const parts = useRef<Partial<Need>>({})
  const report = (key: 'card' | 'body' | 'also', h: number) => {
    if (!measuring) return
    const p = { ...parts.current, [key]: h }
    parts.current = p
    if (p.card !== undefined && (!latest || p.body !== undefined) && (!otherUnread.length || p.also !== undefined)) {
      parts.current = {}
      setNeed({ sig, card: p.card, body: p.body ?? 0, also: p.also ?? 0 })
    }
  }
  const fit = measuring ? fitTo(null, undefined, false) : fitTo(measured, maxHeight, otherUnread.length > 0)

  return (
    <YStack
      backgroundColor="card"
      borderRadius={radii.lg}
      borderWidth={1}
      borderColor="line"
      padding={CARD_PADDING}
      // Last resort (e.g. a three-line title on a tiny screen): clip rather than scroll.
      // (Not while measuring, which needs the card's natural height.)
      maxHeight={measuring ? undefined : maxHeight}
      overflow="hidden"
      onLayout={(e) => report('card', e.nativeEvent.layout.height)}
    >
      {fit.showHeader ? (
        <BodyStrong role="heading" color="muted" marginBottom={10}>
          Announcements
        </BodyStrong>
      ) : null}
      {!latest ? (
        <Supporting marginTop={-2}>No announcements yet.</Supporting>
      ) : (
        <YStack
          gap={ITEM_GAP}
          accessible
          role="group"
          aria-label={`${fit.showHeader ? '' : 'Announcement: '}${latest.unread ? 'New. ' : ''}${latest.title}. ${latest.excerpt} Posted ${postedLabel(latest.postedAt, now)}`}
        >
          <Title numberOfLines={fit.titleLines}>{latest.title}</Title>
          {fit.showBody ? (
            <Body color="muted" numberOfLines={fit.lines ?? 4} onLayout={(e) => report('body', e.nativeEvent.layout.height)}>
              {latest.excerpt}
            </Body>
          ) : null}
          <XStack alignItems="center" gap={8} marginTop={4}>
            {latest.unread ? <NewChip /> : null}
            <Label fontFamily="bodyMedium">{postedLabel(latest.postedAt, now)}</Label>
          </XStack>
        </YStack>
      )}

      {otherUnread.length > 0 && !fit.showAlso ? null : otherUnread.length > 0 && fit.fold ? (
        <XStack
          marginTop={16}
          paddingTop={12}
          borderTopWidth={1}
          borderColor="line"
          alignItems="center"
          gap={8}
          accessible
          role="group"
          aria-label={`Also new: ${otherUnread.map((a) => a.title).join('. ')}`}
        >
          <View width={6} height={6} borderRadius={3} backgroundColor="highlight" />
          <Label fontFamily="bodySemi" color="highlightInk">
            Also new
          </Label>
          <Label fontFamily="bodyMedium">
            {otherUnread.length} more unread
          </Label>
        </XStack>
      ) : otherUnread.length > 0 ? (
        <YStack
          onLayout={(e) => report('also', e.nativeEvent.layout.height)}
          marginTop={16}
          paddingTop={12}
          borderTopWidth={1}
          borderColor="line"
          gap={8}
          accessible
          role="group"
          aria-label={`Also new: ${listed.map((a) => a.title).join('. ')}${extra > 0 ? `. And ${extra} more unread.` : ''}`}
        >
          <Label fontFamily="bodySemi" color="highlightInk">
            Also new
          </Label>
          {listed.map((a) => (
            <XStack key={a.id} alignItems="center" gap={10}>
              <View width={6} height={6} borderRadius={3} backgroundColor="highlight" />
              <BodyStrong flex={1} numberOfLines={1}>
                {a.title}
              </BodyStrong>
              <Label fontFamily="bodyMedium">{postedLabel(a.postedAt, now)}</Label>
            </XStack>
          ))}
          {extra > 0 ? <Supporting>+{extra} more unread</Supporting> : null}
        </YStack>
      ) : null}
    </YStack>
  )
}
