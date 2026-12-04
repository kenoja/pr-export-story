/** Switchable defaults (REQUIREMENTS §11). */
export const EXPORT_DEFINITION_NOTE = {
  census: 'Foreign destinations only (Census Bureau)',
  iepr: 'All outbound shipments, including the U.S. mainland (IEPR)',
} as const

/** A product counts as "exported" in a year above this value (USD); same as MIN_VALUE in scripts/transform.py. */
export const MIN_VALUE = 100_000

/** Products the CNE report names as Puerto Rico's main exports, plus rum (same list as FOCUS in scripts/transform.py). */
export const FOCUS = ['3004', '3002', '2937', '9018', '9021', '3822', '2208']
