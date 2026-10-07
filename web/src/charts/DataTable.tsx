export interface TableData {
  caption: string
  columns: string[]
  rows: (string | number | null)[][]
}

export default function DataTable({ table }: { table: TableData }) {
  return (
    <div className="data-table" tabIndex={0} role="region" aria-label={table.caption}>
      <table>
        <caption>{table.caption}</caption>
        <thead>
          <tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i}>{r.map((v, j) => (j === 0 ? <th key={j} scope="row">{v}</th> : <td key={j}>{v ?? 'n/a'}</td>))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
