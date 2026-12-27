import { animations } from './animations'
import { defaultConfig } from '@tamagui/config/v6'
import { createFont, createTamagui } from 'tamagui'

import { fontFamilies } from './fonts'

/**
 * The faces of SPdash.
 *
 * Every colour the app is allowed to use lives here once. Themes are built from
 * these palettes so the Tamagui theme system and the raw values used for icons,
 * shadows and swatches can never drift apart.
 */
export const palettes = {
  /**
   * Crest + Earth: the school's own colours at full strength on white. Crest
   * green owns the routine block and the active tab; a deep earth-brown panel
   * carries the quote; muted orange is kept for notices. Near-black ink, and
   * every text pair is 7:1 or more (WCAG AAA).
   */
  earth: {
    label: 'Crest + Earth',
    scheme: 'light',
    background: '#FFFFFF',
    card: '#F4F3EF',
    cardHover: '#EBE9E3',
    chip: '#E9EEE2',
    line: '#B9B3A6',
    ink: '#0F0D0A',
    muted: '#3F3A33',
    accent: '#235111',
    /** On the accent block: the column rule, and the dashed "changed" style (border, text 5:1 on accent, fill) */
    accentLine: 'rgba(255, 255, 255, 0.35)',
    onAccentChange: '#F2C14E',
    onAccentChangeInk: '#FFE3A3',
    onAccentChangeSoft: 'rgba(242, 193, 78, 0.10)',
    accentInk: '#FFFFFF',
    accentStrong: '#173A0B',
    accentSoft: '#DCEBD0',
    onAccentMuted: '#DCEBD0',
    /** The active tab's pill and its icon and label */
    navPill: '#9FCA97',
    navPillInk: '#15360B',
    /** The quote panel: its surface, the quote, the hairlines and marks, and the author */
    quote: '#5A3F27',
    quoteInk: '#FFF7EC',
    quoteRule: '#EEDACA',
    quoteAuthor: '#F3DFC4',
    secondary: '#87664B',
    highlight: '#B65B36',
    highlightSoft: '#F7E1D6',
    highlightInk: '#78341F',
    success: '#1C5528',
    warning: '#694C00',
    /** Tint behind changed or cautionary items, with its text colour (5:1 on it) */
    warningSoft: '#FFF0C7',
    warningInk: '#6B4700',
    danger: '#872B27',
    shadow: 'rgba(15, 13, 10, 0.14)',
    accentOverlay: 'rgba(255, 255, 255, 0.22)',
    secondarySoft: '#F2E8DC',
    secondaryInk: '#5C4330',
    accentTint: '#DCEBD0',
    accentTintInk: '#173A0B',
    scrim: 'rgba(15, 13, 10, 0.45)',
    /** The action (Undo) on a notice bar, which is ink-coloured: 5:1 or more on `ink` */
    noticeAction: '#9FCA97',
    /** The initials square on the Profile ID card (sits on `accent`), and its letters */
    idTile: '#9FCA97',
    idTileInk: '#15360B',
    /** A chosen option on the accent block (timer type, subject): a quiet surface, not inverted, and its text */
    onAccentPick: '#9FCA97',
    onAccentPickInk: '#15360B',
  },
  light: {
    label: 'Ivory',
    scheme: 'light',
    background: '#FFFFFF',
    card: '#F8F7F4',
    cardHover: '#F1EFE9',
    chip: '#EDEAE3',
    line: '#E5E1D8',
    ink: '#141310',
    muted: '#646059',
    accent: '#1E3B2C',
    /** On the accent block: border of a regular ruler period, and the dashed "changed" style (border, text 5:1 on accent, fill) */
    accentLine: 'rgba(255, 255, 255, 0.34)',
    onAccentChange: '#E0B267',
    onAccentChangeInk: '#F0D3A0',
    onAccentChangeSoft: 'rgba(224, 178, 103, 0.16)',
    accentInk: '#FFFFFF',
    success: '#2C6A4C',
    warning: '#96671F',
    /** Tint behind changed or cautionary items, with its text colour (5:1 on it) */
    warningSoft: '#F5EAD5',
    warningInk: '#7A5213',
    danger: '#9E3A30',
    shadow: 'rgba(20, 19, 16, 0.10)',
    accentStrong: '#142A1F',
    accentSoft: '#B9C7B0',
    onAccentMuted: 'rgba(255, 255, 255, 0.78)',
    navPill: '#B9C7B0',
    navPillInk: '#142A1F',
    quote: '#EDEAE3',
    quoteInk: '#141310',
    quoteRule: '#785C44',
    quoteAuthor: '#694C34',
    secondary: '#8A6A4E',
    highlight: '#A8532F',
    highlightSoft: '#F2E2D9',
    highlightInk: '#8A4022',
    accentOverlay: 'rgba(255, 255, 255, 0.16)',
    secondarySoft: '#F1E8DE',
    secondaryInk: '#694C34',
    accentTint: '#E3EBDE',
    accentTintInk: '#142A1F',
    scrim: 'rgba(20, 19, 16, 0.40)',
    /** The action (Undo) on a notice bar, which is ink-coloured: 5:1 or more on `ink` */
    noticeAction: '#9FCA97',
    /** The initials square on the Profile ID card (sits on `accent`), and its letters */
    idTile: '#B9C7B0',
    idTileInk: '#142A1F',
    /** A chosen option on the accent block (timer type, subject): a quiet surface, not inverted, and its text */
    onAccentPick: '#B9C7B0',
    onAccentPickInk: '#142A1F',
  },
  dark: {
    label: 'Midnight',
    scheme: 'dark',
    background: '#0B0B0C',
    card: '#141416',
    cardHover: '#1C1C1F',
    chip: '#1D1D20',
    line: '#26262A',
    ink: '#F5F4F1',
    muted: '#9B9994',
    accent: '#F0EDE4',
    /** On the accent block: border of a regular ruler period, and the dashed "changed" style (border, text 5:1 on accent, fill) */
    accentLine: 'rgba(18, 17, 16, 0.28)',
    onAccentChange: '#96671F',
    onAccentChangeInk: '#6E4A12',
    onAccentChangeSoft: 'rgba(150, 103, 31, 0.14)',
    accentInk: '#121110',
    success: '#6FC196',
    warning: '#E0B267',
    /** Tint behind changed or cautionary items, with its text colour (5:1 on it) */
    warningSoft: '#2E2516',
    warningInk: '#EFC98A',
    danger: '#E37F72',
    shadow: 'rgba(0, 0, 0, 0.55)',
    accentStrong: '#FFFFFF',
    accentSoft: '#3A3936',
    onAccentMuted: 'rgba(18, 17, 16, 0.72)',
    navPill: '#3A3936',
    navPillInk: '#FFFFFF',
    quote: '#1D1D20',
    quoteInk: '#F5F4F1',
    quoteRule: '#C9A98A',
    quoteAuthor: '#E3C7A9',
    secondary: '#C9A98A',
    highlight: '#E08A63',
    highlightSoft: '#3A2419',
    highlightInk: '#F0B395',
    accentOverlay: 'rgba(0, 0, 0, 0.10)',
    secondarySoft: '#2B231C',
    secondaryInk: '#E3C7A9',
    accentTint: '#1C2820',
    accentTintInk: '#B7D9C3',
    scrim: 'rgba(0, 0, 0, 0.62)',
    /** The action (Undo) on a notice bar, which is ink-coloured: 5:1 or more on `ink` */
    noticeAction: '#1F5C36',
    /** The initials square on the Profile ID card (sits on `accent`), and its letters */
    idTile: '#3A3936',
    idTileInk: '#FFFFFF',
    /** A chosen option on the accent block (timer type, subject): a quiet surface, not inverted, and its text */
    onAccentPick: '#3A3936',
    onAccentPickInk: '#FFFFFF',
  },
  /**
   * Forest ("Crest at night"): the dark theme. A dark green-grey ground, the
   * routine block in deep crest green with light text (as in the light theme),
   * and the quote on an earth-brown panel. Text is soft, not white: about
   * 11.6:1 for body text, and every text pair is 7:1 or more (WCAG AAA). The block green
   * is too dark to use as text on the page; use `accentTintInk` there.
   */
  forest: {
    label: 'Forest',
    scheme: 'dark',
    background: '#111A15',
    card: '#18241E',
    cardHover: '#1F2D26',
    chip: '#1D2B24',
    line: '#2E3F36',
    ink: '#CBD3CC',
    muted: '#ADBAB1',
    accent: '#22542C',
    /** On the accent block: the column rule, and the dashed "changed" style (border, text 5:1 on accent, fill) */
    accentLine: 'rgba(230, 239, 227, 0.28)',
    onAccentChange: '#E0B655',
    onAccentChangeInk: '#F7E6B6',
    onAccentChangeSoft: 'rgba(224, 182, 85, 0.10)',
    accentInk: '#E6EFE3',
    success: '#7EC69C',
    warning: '#D9B26A',
    /** Tint behind changed or cautionary items, with its text colour (5:1 on it) */
    warningSoft: '#2F281A',
    warningInk: '#E6C68C',
    danger: '#F0A498',
    shadow: 'rgba(0, 0, 0, 0.50)',
    accentStrong: '#1B4423',
    accentSoft: '#24402D',
    onAccentMuted: '#DAEBD9',
    navPill: '#24402D',
    navPillInk: '#C9DDC9',
    quote: '#2A2119',
    quoteInk: '#D6CDBF',
    quoteRule: '#C9A98B',
    quoteAuthor: '#D2B999',
    secondary: '#C2A483',
    highlight: '#D58A6B',
    highlightSoft: '#3A261C',
    highlightInk: '#E9B49C',
    accentOverlay: 'rgba(255, 255, 255, 0.14)',
    secondarySoft: '#2A241D',
    secondaryInk: '#D6BFA2',
    accentTint: '#24402D',
    accentTintInk: '#C9DDC9',
    scrim: 'rgba(0, 0, 0, 0.58)',
    /** The action (Undo) on a notice bar, which is ink-coloured: 5:1 or more on `ink` */
    noticeAction: '#16442A',
    /** The initials square on the Profile ID card (sits on `accent`), and its letters */
    idTile: '#A9C8A6',
    idTileInk: '#12301A',
    /** A chosen option on the accent block (timer type, subject): a quiet surface, not inverted, and its text */
    onAccentPick: '#A9C8A6',
    onAccentPickInk: '#12301A',
  },
  mocha: {
    label: 'Mocha',
    scheme: 'dark',
    background: '#1A120C',
    card: '#251A12',
    cardHover: '#302218',
    chip: '#302116',
    line: '#3A2A1D',
    ink: '#F5E9DA',
    muted: '#BEA793',
    accent: '#C98A5B',
    /** On the accent block: border of a regular ruler period, and the dashed "changed" style (border, text 5:1 on accent, fill) */
    accentLine: 'rgba(26, 18, 12, 0.32)',
    onAccentChange: '#4A2F0E',
    onAccentChangeInk: '#211505',
    onAccentChangeSoft: 'rgba(74, 47, 14, 0.16)',
    accentInk: '#1A120C',
    success: '#9DC08B',
    warning: '#E2B36A',
    /** Tint behind changed or cautionary items, with its text colour (5:1 on it) */
    warningSoft: '#3A2A18',
    warningInk: '#F0C78E',
    danger: '#E08A72',
    shadow: 'rgba(0, 0, 0, 0.55)',
    accentStrong: '#B17448',
    accentSoft: '#5A4130',
    onAccentMuted: 'rgba(26, 18, 12, 0.84)',
    navPill: '#5A4130',
    navPillInk: '#F5E9DA',
    quote: '#302116',
    quoteInk: '#F5E9DA',
    quoteRule: '#D8B48E',
    quoteAuthor: '#EBCDA8',
    secondary: '#D8B48E',
    highlight: '#E58E6A',
    highlightSoft: '#3E2418',
    highlightInk: '#F2B49A',
    accentOverlay: 'rgba(0, 0, 0, 0.14)',
    secondarySoft: '#3A2A1C',
    secondaryInk: '#EBCDA8',
    accentTint: '#2A2E1E',
    accentTintInk: '#D2DEB5',
    scrim: 'rgba(0, 0, 0, 0.60)',
    /** The action (Undo) on a notice bar, which is ink-coloured: 5:1 or more on `ink` */
    noticeAction: '#5A3F27',
    /** The initials square on the Profile ID card (sits on `accent`), and its letters */
    idTile: '#5A4130',
    idTileInk: '#F5E9DA',
    /** A chosen option on the accent block (timer type, subject): a quiet surface, not inverted, and its text */
    onAccentPick: '#5A4130',
    onAccentPickInk: '#F5E9DA',
  },
} as const

export type ThemeName = keyof typeof palettes
export type Palette = (typeof palettes)[ThemeName]
export type Tone = 'accent' | 'success' | 'warning' | 'danger'

/**
 * The theme the app boots into. `scripts/reset-project.js` keeps this value, so
 * a reset never loses the chosen light/dark look.
 */
export const defaultTheme: ThemeName = 'earth'

/** The two themes the app uses: the Profile tab's Appearance choice (and the phone's setting) moves between them. */
export const lightTheme: ThemeName = 'earth'
export const darkTheme: ThemeName = 'forest'

export const themeOrder = Object.keys(palettes) as ThemeName[]

function baseTheme(name: ThemeName) {
  return palettes[name].scheme === 'light'
    ? defaultConfig.themes.light
    : defaultConfig.themes.dark
}

/**
 * Merge a palette into one of the v6 base themes so built-in Tamagui
 * components (background, color, border-color, ...) stay consistent, then add
 * the app's own semantic keys on top.
 */
function buildTheme(name: ThemeName) {
  const palette = palettes[name]
  const base = baseTheme(name)

  return {
    ...base,
    background: palette.background,
    'background-hover': palette.card,
    'background-press': palette.chip,
    'background-focus': palette.card,
    'background-active': palette.chip,
    'border-color': palette.line,
    'border-color-hover': palette.cardHover,
    'border-color-press': palette.chip,
    'border-color-focus': palette.accent,
    color: palette.ink,
    'color-hover': palette.ink,
    'color-press': palette.ink,
    'color-focus': palette.ink,
    'placeholder-color': palette.muted,
    'outline-color': palette.accent,
    'shadow-color': palette.shadow,
    'accent-background': palette.accent,
    'accent-color': palette.accentInk,
    // keep the built-in colour ramp pointing at the palette
    'color-1': palette.background,
    'color-2': palette.card,
    'color-3': palette.chip,
    'color-6': palette.muted,
    'color-9': palette.accent,
    'color-11': palette.ink,
    // app-level semantic keys
    card: palette.card,
    cardHover: palette.cardHover,
    chip: palette.chip,
    line: palette.line,
    ink: palette.ink,
    muted: palette.muted,
    accent: palette.accent,
    accentInk: palette.accentInk,
    accentLine: palette.accentLine,
    onAccentChange: palette.onAccentChange,
    onAccentChangeInk: palette.onAccentChangeInk,
    onAccentChangeSoft: palette.onAccentChangeSoft,
    success: palette.success,
    warning: palette.warning,
    warningSoft: palette.warningSoft,
    warningInk: palette.warningInk,
    danger: palette.danger,
    shadow: palette.shadow,
    accentStrong: palette.accentStrong,
    navPill: palette.navPill,
    navPillInk: palette.navPillInk,
    quote: palette.quote,
    quoteInk: palette.quoteInk,
    quoteRule: palette.quoteRule,
    quoteAuthor: palette.quoteAuthor,
    accentSoft: palette.accentSoft,
    onAccentMuted: palette.onAccentMuted,
    secondary: palette.secondary,
    highlight: palette.highlight,
    highlightSoft: palette.highlightSoft,
    highlightInk: palette.highlightInk,
    accentOverlay: palette.accentOverlay,
    secondarySoft: palette.secondarySoft,
    secondaryInk: palette.secondaryInk,
    accentTint: palette.accentTint,
    accentTintInk: palette.accentTintInk,
    scrim: palette.scrim,
    noticeAction: palette.noticeAction,
    idTile: palette.idTile,
    idTileInk: palette.idTileInk,
    onAccentPick: palette.onAccentPick,
    onAccentPickInk: palette.onAccentPickInk,
  }
}

export const appThemes = {
  earth: buildTheme('earth'),
  light: buildTheme('light'),
  dark: buildTheme('dark'),
  forest: buildTheme('forest'),
  mocha: buildTheme('mocha'),
}

/**
 * One Tamagui font per loaded face. Sizes live on the text roles in
 * `src/components/ui/Typography.tsx`, so each font only needs a fallback size.
 */
function face(family: string) {
  return createFont({ family, size: { true: 15 } })
}

const appFonts = {
  ...defaultConfig.fonts,
  display: face(fontFamilies.display),
  heading: face(fontFamilies.heading),
  headingSemi: face(fontFamilies.headingSemi),
  body: face(fontFamilies.body),
  bodyMedium: face(fontFamilies.bodyMedium),
  bodySemi: face(fontFamilies.bodySemi),
}

export const config = createTamagui({
  ...defaultConfig,
  // keep the familiar React Native longhand props alongside v6 shorthands
  settings: { ...defaultConfig.settings, onlyAllowShorthands: false },
  themes: appThemes,
  fonts: appFonts,
  animations,
})

export type AppConfig = typeof config

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppConfig {}
}
