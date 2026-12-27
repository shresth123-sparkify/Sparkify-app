/**
 * The app's shape scale (dp): Material 3's shape scale, kept tight: corners are
 * defined, not soft.
 * Main cards get defined corners (lg), smaller parts get tighter ones, and
 * a fully rounded shape is kept for things that are truly round.
 *
 * - xs   2  small indicators: colour samples in the ruler key, progress segments
 * - sm   4  subject tiles on the time ruler, status tags (New, Changed, Now,
 *           Submit), the day chip, the Submission and Changed chips
 * - md   6  smaller cards and controls: buttons, date tiles, rows in a sheet,
 *           the ruler key card, the active tab
 * - lg   8  main cards: the green day block, Announcements, the quote panel
 * - xl  12  special surfaces: the day sheet's top corners
 * - full    avatars, unread dots, circular controls
 *
 * A box inside a box takes the outer radius minus the gap between them, so
 * the curves run parallel (see the tab bar).
 */
export const radii = {
  xs: 2,
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 999,
} as const
