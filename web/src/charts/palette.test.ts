import { describe, expect, it } from 'vitest'
import { BG, contrast, INK, MUTED, SECTOR_COLORS, STATUS_COLOR } from './palette'

describe('palette', () => {
  it('sector colours have >= 3:1 contrast against the background', () => {
    // Why: marks must be distinguishable from the page (WCAG non-text contrast).
    for (const c of SECTOR_COLORS) expect(contrast(c, BG), c).toBeGreaterThanOrEqual(3)
  })
  it('text colours have >= 4.5:1 contrast', () => {
    // Why: WCAG AA for body and label text.
    expect(contrast(INK, BG)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(MUTED, BG)).toBeGreaterThanOrEqual(4.5)
  })
  it('status colours (except the deliberately faded "disappeared" and "transient") reach 3:1', () => {
    // Why: "disappeared"/"transient" are drawn faded and dashed on purpose; the others must stay readable.
    for (const [k, c] of Object.entries(STATUS_COLOR)) if (k !== 'disappeared' && k !== 'transient') expect(contrast(c, BG), k).toBeGreaterThanOrEqual(3)
  })
})
