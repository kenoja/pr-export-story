import about from '../content/about.json'
import charts from '../content/charts.json'
import site from '../content/site.json'
import { fill } from '../lib/facts'
import { useData } from '../lib/data'

const A = about.data
const usdBn = (v: number) => `$${(v / 1e9).toFixed(1)}B`

export default function AboutData() {
  const facts = useData('facts')
  const cov = useData('coverage')
  const totals = useData('totals')
  const f = facts.data
  const generated = cov.data?.generated_utc ?? '…'
  const t = (text: string) => fill(text.replace('{generated}', generated), f)
  if (facts.loading || cov.loading) return <p className="not-available" role="status">{charts.ui.loading}</p>
  if (!f || !cov.data) return <p className="not-available">{site.notAvailable}</p>
  const c = cov.data
  const shares = c.hs_match.map((h) => h.matched_share).filter((x): x is number => x !== null)
  const lastMatch = c.hs_match[c.hs_match.length - 1]
  return (
    <div className="about">
      <p className="about__lead">{t(A.intro)}</p>

      <h2>{A.headings.sources}</h2>
      <ul className="about__list">
        {A.sources.map((s) => (
          <li key={s.name}>
            <strong><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></strong>. {s.what} <em>{t(s.coverage)}.</em> {s.licence}
          </li>
        ))}
      </ul>
      <p>{A.sourcesNote}</p>

      <h2>{A.headings.definitions}</h2>
      <dl className="about__dl">{A.definitions.map((d) => <div key={d.title}><dt>{d.title}</dt><dd>{d.text}</dd></div>)}</dl>
      <p>{A.definitionsNote}</p>

      <h2>{A.headings.glossary}</h2>
      <dl className="about__dl">{A.glossary.map((g) => <div key={g.term}><dt>{g.term}</dt><dd>{g.text}</dd></div>)}</dl>

      <h2>{A.headings.method}</h2>
      <ul className="about__list">{A.method.map((m) => <li key={m}>{m}</li>)}</ul>

      <h2>{A.headings.coverage}</h2>
      <table className="about__table">
        <tbody>
          <tr><th scope="row">{A.coverageLabels.census}</th><td>{c.census_years[0]}–{c.census_years[c.census_years.length - 1]}</td></tr>
          <tr><th scope="row">{A.coverageLabels.censusMissing}</th><td>{c.census_unavailable_years.length ? `${c.census_unavailable_years[0]}–${c.census_unavailable_years[c.census_unavailable_years.length - 1]}` : '—'}</td></tr>
          <tr><th scope="row">{A.coverageLabels.iepr}</th><td>{c.iepr_years[0]}–{c.iepr_years[c.iepr_years.length - 1]}</td></tr>
          <tr><th scope="row">{A.coverageLabels.ieprPartial}</th><td>{Object.entries(c.iepr_partial_years).map(([y, m]) => `${y} (${m} months)`).join(', ')}</td></tr>
          <tr><th scope="row">{A.coverageLabels.atlas}</th><td>{c.atlas_years[0]}–{c.atlas_years[c.atlas_years.length - 1]}</td></tr>
          <tr><th scope="row">{A.coverageLabels.match}</th><td>{(Math.min(...shares) * 100).toFixed(1)}% to {(Math.max(...shares) * 100).toFixed(1)}% ({A.coverageLabels.matchRange})</td></tr>
          {lastMatch?.unmatched[0] && <tr><th scope="row">{A.coverageLabels.unmatched}</th><td>HS {lastMatch.unmatched[0].hs4}, {usdBn(lastMatch.unmatched[0].value_usd)}</td></tr>}
        </tbody>
      </table>

      <h2>{A.headings.crosscheck}</h2>
      <p>{A.crosscheck.intro}</p>
      {totals.data && (
        <div className="data-table" tabIndex={0} role="region" aria-label={A.headings.crosscheck}>
          <table>
            <thead><tr>{A.crosscheck.columns.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {totals.data.census_vs_iepr_nonus.map((r) => <tr key={r.year}><th scope="row">{r.year}</th><td>{usdBn(r.census_usd)}</td><td>{usdBn(r.iepr_nonus_usd)}</td><td>{r.ratio.toFixed(2)}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}

      <h2>{A.headings.limits}</h2>
      <ol className="about__limits">{A.limits.map((l) => <li key={l.title}><strong>{l.title}.</strong> {t(l.text)}</li>)}</ol>

      <h2>{A.headings.facts}</h2>
      <div className="data-table" tabIndex={0} role="region" aria-label={A.headings.facts}>
        <table>
          <thead><tr><th scope="col">{A.tableHeads.meaning}</th><th scope="col">{A.tableHeads.value}</th><th scope="col">{A.tableHeads.source}</th></tr></thead>
          <tbody>
            {Object.entries(f).map(([k, v]) => (
              <tr key={k}><th scope="row" title={k}>{v.label}</th><td>{v.value === null ? `n/a (${v.reason})` : `${v.value}${v.unit && !['text', 'year', 'count', 'rank'].includes(v.unit) ? ` ${v.unit}` : ''}`}</td><td>{v.source}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>{A.headings.downloads}</h2>
      <p>{A.downloadsNote}</p>
      <ul className="about__downloads">
        {A.files.map((n) => <li key={n}><a href={`${import.meta.env.BASE_URL}data/${n}.json`} download>{n}.json</a></li>)}
      </ul>
    </div>
  )
}
