import { Text, styled } from 'tamagui'

import { fonts } from '@/theme/fonts'
import { lh } from '@/theme/units'

/**
 * The SPdash type scale. Screens pick a role, never a raw size, so hierarchy
 * stays consistent. Sizes follow the system font-scale setting automatically.
 */

/** Page-level greeting or title, 30 */
export const Display = styled(Text, {
  fontFamily: fonts.display,
  fontSize: 30,
  lineHeight: lh(36),
  letterSpacing: -0.6,
  color: 'ink',
})

/** The lead item inside a feature block, 24 */
export const Headline = styled(Text, {
  fontFamily: fonts.display,
  fontSize: 24,
  lineHeight: lh(30),
  letterSpacing: -0.3,
  color: 'ink',
})

/** Section headings, 18 */
export const Title = styled(Text, {
  fontFamily: fonts.heading,
  fontSize: 18,
  lineHeight: lh(24),
  color: 'ink',
})

/** Set-piece quotation, 18 */
export const QuoteText = styled(Text, {
  fontFamily: fonts.headingSemi,
  fontSize: 18,
  lineHeight: lh(26),
  color: 'ink',
})

/** Default reading text, 15 */
export const Body = styled(Text, {
  fontFamily: fonts.body,
  fontSize: 15,
  lineHeight: lh(21),
  color: 'ink',
})

/** Row titles and emphasised body text, 15 */
export const BodyStrong = styled(Text, {
  fontFamily: fonts.bodySemi,
  fontSize: 15,
  lineHeight: lh(21),
  color: 'ink',
})

/** Secondary detail under a title, 13 */
export const Supporting = styled(Text, {
  fontFamily: fonts.body,
  fontSize: 13,
  lineHeight: lh(18),
  color: 'muted',
})

/** Small labels, tags and navigation text, 12 */
export const Label = styled(Text, {
  fontFamily: fonts.bodySemi,
  fontSize: 12,
  lineHeight: lh(16),
  color: 'muted',
})
