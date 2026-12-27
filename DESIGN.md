---
name: SPdash
description: The St. Paul's High School student app. Today's page, set in Forest & Earth.
colors:
  cream-ground: "#FDFDFB"
  paper-white: "#F4F1E6"
  paper-pressed: "#F1F0EA"
  sage-mist: "#E0EBDA"
  hairline: "#D0D5C8"
  pine-ink: "#111915"
  lichen-grey: "#48544C"
  forest: "#14492F"
  forest-deep: "#0C3120"
  sage: "#9FCA97"
  sage-on-forest: "#CFE3D3"
  earth-brown: "#8A5A35"
  earth-brown-wash: "#F2E3D2"
  earth-brown-ink: "#5F3D20"
  terracotta: "#C24A22"
  terracotta-wash: "#FADBCC"
  terracotta-ink: "#8A2F10"
  sage-wash: "#D7EAD0"
  success-green: "#1D6B43"
  ochre-warning: "#9A6514"
  brick-danger: "#A8352A"
  crest-green: "#235111"
typography:
  display:
    fontFamily: "Plus Jakarta Sans ExtraBold, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: "36px"
    letterSpacing: "-0.6px"
  headline:
    fontFamily: "Plus Jakarta Sans ExtraBold, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: "30px"
    letterSpacing: "-0.3px"
  title:
    fontFamily: "Plus Jakarta Sans Bold, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: "24px"
  quote:
    fontFamily: "Plus Jakarta Sans SemiBold, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: "26px"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "21px"
  body-strong:
    fontFamily: "Inter SemiBold, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "21px"
  supporting:
    fontFamily: "Inter, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  label:
    fontFamily: "Inter SemiBold, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
rounded:
  xs: "2px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "999px"
spacing:
  hairline: "1px"
  tight: "4px"
  row-gap: "14px"
  row: "13px"
  page: "20px"
  section: "28px"
  section-wide: "32px"
components:
  lead-block:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.cream-ground}"
    typography: "{typography.headline}"
    rounded: "{rounded.lg}"
    padding: "18px 18px 16px"
  lead-tag:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.forest-deep}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  date-tile-homework:
    backgroundColor: "{colors.sage-mist}"
    textColor: "{colors.pine-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    width: "44px"
  date-tile-test:
    backgroundColor: "{colors.earth-brown-wash}"
    textColor: "{colors.earth-brown-ink}"
    rounded: "{rounded.md}"
    width: "44px"
  date-tile-notice:
    backgroundColor: "{colors.terracotta-wash}"
    textColor: "{colors.terracotta-ink}"
    rounded: "{rounded.md}"
    width: "44px"
  date-tile-event:
    backgroundColor: "{colors.sage-wash}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.md}"
    width: "44px"
  notice-chip:
    backgroundColor: "{colors.terracotta-wash}"
    textColor: "{colors.terracotta-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "3px 8px"
  list-row:
    textColor: "{colors.pine-ink}"
    typography: "{typography.body-strong}"
    padding: "13px 0"
    height: "56px"
  nav-bar:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.lichen-grey}"
    typography: "{typography.label}"
    rounded: "19px"
    height: "62px"
    padding: "0 6px"
  nav-indicator-active:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.md}"
    width: "48px"
    height: "48px"
  avatar:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.cream-ground}"
    rounded: "{rounded.full}"
    size: "40px"
  icon-button:
    textColor: "{colors.pine-ink}"
    size: "48px"
---

# Design System: SPdash

## Overview

**Creative North Star: "The School Almanac"**

SPdash reads like a well-set day book for one student at St. Paul's. Each tab is a page: the date and a greeting at the head, one confident block for what matters right now, then entries set in type and separated by thin rules. It is not a dashboard of equal tiles. The page is warm cream, the ink is a deep pine, and the school's forest green is used firmly but rarely, so when it appears the eye goes there first.

The mood is calm, warm and encouraging. Colour, motion and decoration earn their place by helping a student understand their day; nothing is there only to look busy. Material 3 sets the structure (navigation bar, 48dp targets, system Back), and the almanac sets the voice: editorial type hierarchy, generous space above headings, hairlines instead of boxes.

Rejected: the crowded school-ERP grid where every feature gets an identical card; drop-shadowed card stacks; loud gamified colour; anything childish or generic.

**Key Characteristics:**
- One focal forest-green block per page; everything else is type on cream.
- Lists are separated by 1px hairlines, never wrapped in cards. The one exception is the single Announcement Card on Home.
- Flat by rule: depth comes from tone, not shadow.
- Plus Jakarta Sans for voice, Inter for reading.
- Colour encodes kind and status, always paired with words.

## Colors

An earthy, low-chroma palette: cream ground, pine ink, forest green as the one strong colour, with sage, earth brown and terracotta as supporting voices.

### Primary
- **Forest** (#14492F): the lead block, avatar, attendance figure, refresh spinner and focus outline. The single strongest colour on a page.
- **Forest Deep** (#0C3120): pressed and emphasised states; text on sage surfaces (lead tag, active nav label).
- **Sage** (#9FCA97): soft accent. The active nav item, the lead block's tag, finished segments of the period bar.
- **Sage on Forest** (#CFE3D3): secondary text inside the lead block.

### Secondary
- **Earth Brown** (#8A5A35): the quote's hairlines, quotation marks and author rule. Warm attribution, never an action.
- **Earth Brown Wash / Ink** (#F2E3D2 / #5F3D20): the date tile for tests; the Ink also sets the quote's author on Sage Mist.

### Tertiary
- **Terracotta** (#C24A22): the unread dot on the bell; its Wash/Ink pair makes the "New" chip on the announcement card, and the dots and "Also new" label in its unread list. Reserved for notices and the unread state.
- **Terracotta Wash / Ink** (#FADBCC / #8A2F10): the Notice chip and the notice date tile.

### Neutral
- **Cream Ground** (#FDFDFB): every page background, all but white.
- **Paper White** (#F4F1E6): warm off-white, one step darker than the page. Text on forest is a lighter cream (#F7F5EC). Used for raised surfaces (the floating nav bar, sheets, dialogs, refresh puck) and the announcement card.
- **Paper Pressed** (#F1F0EA): hover and pressed surface.
- **Sage Mist** (#E0EBDA): ripples, the homework date tile and the quote panel.
- **Sage Wash** (#D7EAD0): the event date tile.
- **Hairline** (#D0D5C8): 1px dividers and borders.
- **Pine Ink** (#111915): primary text and icons.
- **Lichen Grey** (#48544C): supporting text, labels, inactive nav.

### Status
- **Success Green** (#1D6B43), **Ochre Warning** (#9A6514), **Brick Danger** (#A8352A). Always with a word or icon beside them.

### Identity
- **Crest Green** (#235111): reserved for the school logo and crest. It is not an interface colour.

### Alternate themes
`src/theme/config.ts` also ships Ivory, Midnight, Forest and Mocha. Each remaps the same roles; they are not separate designs. Forest & Earth (`earth`) is the canonical theme and the boot default. Any new colour is added as a role to all five palettes, never as a raw hex in a component.

### Named Rules
**The One Green Block Rule.** A page has at most one solid forest surface. If two things want it, one of them is not the focus.

**The Terracotta Is News Rule.** Terracotta means "new or notice". Never spend it on decoration, buttons or headings.

**The Kind Tint Rule.** Coming-up items are tinted by kind (homework neutral, test brown, notice terracotta, event sage), and the row's text always names the kind as well.

## Typography

**Display font:** Plus Jakarta Sans (ExtraBold, Bold, SemiBold), with a sans-serif fallback. It gives greetings, the lead headline and section titles a confident, slightly editorial voice.
**Body font:** Inter (Regular, Medium, SemiBold), with a sans-serif fallback. It carries all reading, labels and controls.

On Android each weight is its own font family (`src/theme/fonts.ts`); pick the family, never set `fontWeight`. Every line height goes through `lh()` (`src/theme/units.ts`). Sizes follow the system font scale.

### Hierarchy
- **Display** (ExtraBold 30, line 36, tracking -0.6): the page greeting or page title. One per page.
- **Headline** (ExtraBold 24, line 30, tracking -0.3): the lead item inside the focal block.
- **Title** (Bold 18, line 24): section headings and the feature-screen header (22/28 there).
- **Quote** (SemiBold 18, line 26): the motivational quote, set as type, not boxed.
- **Body** (Regular 15, line 21): default reading text.
- **Body Strong** (SemiBold 15, line 21): row titles and emphasised figures.
- **Supporting** (Regular 13, line 18): detail under a title; Lichen Grey.
- **Label** (SemiBold 12, line 16): tags, chips, weekday abbreviations, nav labels.

Screens choose a role from `src/components/ui/Typography.tsx`; they never pick a raw size.

## Layout

- Single column, 20px side padding, content capped at 640px and centred for tablets.
- Vertical rhythm on Home: 16 after the header row, 6 under the greeting, 22 to the lead block, 28 to the quote, 32 to Announcements. More space above a heading than below it (headings sit 2px above their first row).
- List rows: 13px vertical padding, 14px gap between the leading tile and text, at least 56px tall.
- Every touch target is 48 × 48dp; icon buttons pull into the page margin (negative margin) so the glyph lines up with text.
- Safe areas are handled per screen with `useSafeAreaInsets()`.

## Elevation & Depth

Flat by rule. No component uses a drop shadow. Depth is tonal: cream ground, sage-mist chrome, tinted tiles, and one solid forest block. Separation comes from 1px hairlines and space.

The `shadow` token (rgba(24, 54, 41, 0.12)) exists only for surfaces that truly float above the page: the floating navigation bar (0 8px 24px, Android elevation 8) and future bottom sheets or menus.

**The Paper Lies Flat Rule.** If you reach for a shadow to separate two things on the page, use a hairline, a tint or more space instead.

## Shapes

Material 3's shape scale, kept tight so corners read as defined, not soft: main cards get defined corners, smaller parts get tighter ones, and nothing is a pill unless it is truly round.
- XS (2px): small indicators, such as the colour samples in the ruler key.
- SM (4px): subject tiles on the time ruler, status tags (New, Changed, Now, Submit), the day chip, and the Submission and Changed chips.
- MD (6px): smaller cards and controls: buttons, date tiles, rows in a sheet, the ruler key card, the active tab.
- LG (8px): main cards: the green day block, Announcements, the quote panel.
- XL (12px): special surfaces: the top corners of the day sheet.
- Full: avatars, unread dots, circular controls.
- No pill-shaped tags or buttons. A box inside a box takes the outer radius minus the gap between them, so the curves run parallel (the tab bar is 13 = 6 + 6 padding + 1 border).

The values live in `src/theme/radii.ts`; use those names, never a raw number.

Borders are 1px Hairline when used at all. Icons are Lucide, 2px stroke, 18 to 22px.

## Components

### Lead Block (signature)
*The day's one focal fact, in forest green.* Forest background, 8px (LG) radius, padding 18/18/16. Headline in Cream Ground, meta and next-up in Sage on Forest, the next value in Inter SemiBold cream. Optional Sage tag (4px, SM) top-right (Forest Deep label). An 8-segment period bar: done segments Sage, the current one cream, upcoming ones a translucent overlay. Its content changes with time of day (before school, in session, after school, no school).

### Quote
*An almanac entry.* A Sage Mist panel (8px LG radius, 20px padding, no shadow) holding the quote in Headline between two 1px Earth Brown hairlines. Earth Brown quotation marks at 32 sit inline beside the first and last words on the Headline line height, so the opening mark lines up with the hairlines and never shifts a line. The author sits right-aligned after a 20px Earth Brown rule, in Supporting SemiBold Earth Brown Ink (Earth Brown is below 4.5:1 on Sage Mist). There is no shuffle button: the quote changes at the top of every minute (see `getMinuteQuote`). Motion (900ms): the hairlines draw outward from the centre while the words do the opposite, sliding in from the panel's edges toward the centre line by line (words left of centre from the left, the rest from the right); then an Earth Brown Ink bar wipes across the author's name left to right, showing it inverted in Sage Mist, and wipes off again to leave it in normal colours, while the dash beside it fades in (560ms). When a new minute brings a new quote, the words slide back out and the hairlines close (220ms). Under Reduce Motion everything appears at once.

### List Row and Hairline
*Entries in the almanac.* Leading 44px column (date tile or icon), Body Strong title over Supporting detail, optional trailing chip or figure, separated by a 1px Hairline.

### Date Tile
*The date, tinted by what is due.* 44px wide, 6px (MD) radius, 5px vertical padding; the day number in Title and the weekday in Label, both in the tile's ink. Four kinds: homework (Sage Mist / Pine Ink), test (Earth Brown Wash / Ink), notice (Terracotta Wash / Ink), event (Sage Wash / Forest Deep).

### Announcement Card
*The latest news, given room, with nothing hidden.* One full-width Paper White card (8px LG radius, 1px Hairline border, 20px padding, no shadow); Paper White marks it as something to act on, while Sage Mist stays with the quote. Inside: a quiet header row, "Announcements" in Body Strong Lichen Grey; the newest announcement's title in Title (the loudest text in the card); its text in Body Lichen Grey, capped at four lines; then a "New" Notice chip (when unread) beside the posted date in Label. Dates read Today, Yesterday, then the day itself ("Tue 15 Dec"). When other announcements are unread, a hairline divides off an "Also new" list (Label SemiBold, Terracotta Ink): up to two titles in Body Strong, each with a 6px Terracotta dot and its date, then "+N more unread". Each part is one screen-reader group, so "New" is announced once.

### Chips and Unread Dots
Notice chip: Terracotta Wash, Terracotta Ink Label, 4px (SM) radius, 3/8 padding. Unread: an 8px Terracotta dot, always paired with words ("New", "3 unread" in the accessibility label).

### Navigation Bar
*A floating bar.* A Paper White bar (13px radius, 1px Hairline border, floating shadow) centred 12px (or the system inset) above the bottom, sized to fit the longest open label so it keeps one width on every tab (spare space is shared out between the tabs). Four destinations (Home, Rankings, Apps, Profile) as 48dp tabs on the 6px MD radius, 6px from the bar's edge and 14px apart, so every curve is concentric. Inactive: Lichen Grey icon at 2 stroke, no visible label (the name is still announced to screen readers). Active: the tab stretches into a Sage item on the same 6px radius that names the tab: Forest Deep icon at 2.5 stroke, then the label in Plus Jakarta SemiBold 13/16 Forest Deep, 8px after the icon and 16px from the item's end (capped at 96px and cut short only at large font scales). Motion: the item widens with the icon held still and the label fades in over the last 60% (280ms exponential ease-out; closing 180ms; instant under Reduce Motion). Sage ripple clipped to the item. Page content scrolls underneath, so tab screens pad their scroll content with `useTabBarSpace()`.

### Bottom Sheet
*A page slid up from under the day.* One shared `BottomSheet` (`src/components/ui/BottomSheet.tsx`) for every sheet, the Home day sheet included: the `background` surface (the day sheet uses `card`) with 12px XL top corners, a 32 × 4 Hairline handle, then the Headline title and optional Supporting subtitle, no shadow. Motion: the scrim fades in while the sheet slides up from exactly its own height (340ms exponential ease-out); closing drops it away faster (200ms ease-in) before the modal unmounts. The handle and title are a drag zone: the sheet follows the finger down (it gives only a little upward) and the scrim lightens with it; letting go past a third of its height or with a downward flick closes it, otherwise it settles back without overshoot. The scrim, Android Back and the sheet's own buttons close it too, so dragging is never the only way out. Under Reduce Motion it appears and goes at once.

### Header and Icon Buttons
Home header: Forest avatar circle (40px in a 48px target) with cream initials, and a bell with an unread dot. Feature screens: a 64px header with a back arrow and a Title at 22/28, no tab bar. Icon buttons are 48dp with a borderless Sage Mist ripple.

## Do's and Don'ts

### Do:
- **Do** keep one solid Forest (#14492F) block per page and let it hold the most time-sensitive fact.
- **Do** separate list entries with a 1px Hairline (#D0D5C8) and 13px row padding.
- **Do** pick text styles from the Typography roles and line heights through `lh()`.
- **Do** add new colours as roles in `src/theme/config.ts`, in all five palettes, and check text contrast of at least 4.5:1 in each.
- **Do** pair every colour cue with a word, an icon or position.
- **Do** keep touch targets at 48 × 48dp and honour Reduce Motion with an instant change.

### Don't:
- **Don't** put drop shadows on cards, rows or blocks.
- **Don't** wrap list rows or sections in cards (except the single Announcement Card), or build a grid of equal tiles on Home.
- **Don't** use Terracotta (#C24A22) for anything except notices and unread state.
- **Don't** use Crest Green (#235111) as an interface colour; it belongs to the logo.
- **Don't** set `fontWeight` on custom fonts or write raw hex values in components.
- **Don't** add a small label or kicker above a heading.
