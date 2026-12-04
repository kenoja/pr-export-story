import type { Trajectory } from '../lib/types'

/** Same values as tokens.css; kept here because SVG attributes are set from code. */
export const STATUS_COLOR: Record<Trajectory, string> = {
  grew: '#0f766e',
  declined: '#b45309',
  disappeared: '#9ca3af',
  new: '#7c3aed',
  stable: '#64748b',
  transient: '#94a3b8',
}

export const SECTOR_COLORS = ['#0f766e', '#b45309', '#7c3aed', '#be123c', '#1d4ed8', '#4d7c0f', '#a21caf', '#0e7490', '#15803d', '#475569']

export const INK = '#1f2933'
export const MUTED = '#5b6471'
export const BG = '#fbf8f3'
export const ACCENT = '#0f766e'

/** Stable colour per sector: sectors sorted by name get colours in order. */
export const UNCLASSIFIED_COLOR = '#9ca3af'
export function sectorColorMap(sectors: string[]): Record<string, string> {
  const names = [...new Set(sectors)].filter((s) => s !== 'Unclassified').sort()
  return { ...Object.fromEntries(names.map((s, i) => [s, SECTOR_COLORS[i % SECTOR_COLORS.length]])), Unclassified: UNCLASSIFIED_COLOR }
}

export function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}
