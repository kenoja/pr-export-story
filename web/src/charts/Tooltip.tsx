import type { ReactNode } from 'react'

/** Absolutely positioned tooltip; place it inside a `position: relative` container. */
export default function Tooltip({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div className="tooltip" role="status" style={{ left: x, top: y }}>
      {children}
    </div>
  )
}
