import { isWeb } from 'tamagui'

/**
 * Line height in dp. Use this for every `lineHeight`.
 *
 * Tamagui passes a numeric lineHeight to CSS without a unit on web, where CSS
 * reads it as a multiple of the font size (16 becomes 16 × 12px = 192px).
 * Native already treats numbers as dp, so only web gets the `px` suffix.
 */
export function lh(value: number): number {
  return isWeb ? (`${value}px` as unknown as number) : value
}
