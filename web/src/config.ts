/** Switchable defaults (REQUIREMENTS §11). */
export const EXPORT_DEFINITION_NOTE = {
  census: 'Foreign destinations only (Census Bureau)',
  iepr: 'All outbound shipments, including the U.S. mainland (IEPR)',
} as const

/** A product counts as "exported" in a year above this value (USD); same as MIN_VALUE in scripts/transform.py. */
export const MIN_VALUE = 100_000
