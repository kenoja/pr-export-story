import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import charts from '../content/charts.json'
import { EXPORT_DEFINITION_NOTE } from '../config'
import DataTable from './DataTable'
import type { TableData } from './DataTable'
import { useSize } from './useSize'

type ChartId = 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7' | 'G8' | 'G9' | 'G10'

interface Props {
  id: ChartId
  /** false/undefined data -> empty state. Pass `empty` with a reason to explain why. */
  hasData: boolean
  reason?: string
  /** Overrides the default title from charts.json (for chart variants). */
  title?: string
  /** Overrides the export-definition label from charts.json (chart variants). */
  definition?: 'census' | 'iepr'
  loading?: boolean
  table?: TableData
  controls?: ReactNode
  children: (width: number) => ReactNode
}

/** Title, export-definition label, chart area, "Show data" table toggle, source line, empty/error state. */
export default function ChartFrame({ id, hasData, reason, title, definition, loading, table, controls, children }: Props) {
  const meta = charts[id]
  const [showTable, setShowTable] = useState(false)
  const tableId = useId()
  const { ref, width } = useSize<HTMLDivElement>()
  const defKey = definition ?? meta.definition
  const def = defKey === 'census' ? EXPORT_DEFINITION_NOTE.census : defKey === 'iepr' ? EXPORT_DEFINITION_NOTE.iepr : null
  return (
    <figure className="chart" data-chart={id} aria-label={title ?? meta.title}>
      <figcaption className="chart__head">
        <strong className="chart__title">{title ?? meta.title}</strong>
        {def && <span className="chart__def">{def}</span>}
      </figcaption>
      {controls && <div className="chart__controls">{controls}</div>}
      <div className="chart__area" ref={ref}>
        {loading ? (
          <p className="not-available">{charts.ui.loading}</p>
        ) : hasData ? (
          <div role="group" aria-label={meta.aria}>{children(width)}</div>
        ) : (
          <p className="not-available" role="status">
            {charts.ui.notAvailable}
            {reason ? ` — ${reason}` : ''}
          </p>
        )}
      </div>
      <div className="chart__foot">
        <span className="chart__source">{meta.source}</span>
        {hasData && table && (
          <button type="button" className="chart__toggle" aria-expanded={showTable} aria-controls={tableId} onClick={() => setShowTable((s) => !s)}>
            {showTable ? charts.ui.hideData : charts.ui.showData}
          </button>
        )}
      </div>
      {hasData && table && showTable && <div id={tableId}><DataTable table={table} /></div>}
    </figure>
  )
}
