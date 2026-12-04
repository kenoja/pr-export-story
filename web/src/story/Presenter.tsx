import { useCallback, useEffect, useMemo, useState } from 'react'
import chaptersFile from '../content/chapters.json'
import site from '../content/site.json'
import { fill } from '../lib/facts'
import type { Chapter } from '../lib/types'
import GraphicSwitch from './GraphicSwitch'
import { useStoryData } from './useStoryData'

const chapters = chaptersFile.chapters as unknown as Chapter[]

/** Full-screen presentation: one step at a time, arrow keys to move, Esc to leave (#present). */
export default function Presenter() {
  const data = useStoryData()
  const facts = data.facts.data
  const flat = useMemo(() => chapters.flatMap((c) => c.steps.map((s, i) => ({ c, s, i }))), [])
  const [n, setN] = useState(0)
  const go = useCallback((d: number) => setN((x) => Math.max(0, Math.min(flat.length - 1, x + d))), [flat.length])
  const exit = useCallback(() => { window.location.hash = '#story' }, [])
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1) }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1) }
      else if (e.key === 'Home') setN(0)
      else if (e.key === 'End') setN(flat.length - 1)
      else if (e.key === 'Escape') exit()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [go, exit, flat.length])
  if (data.facts.loading) return <div className="present" role="status">{site.story.loading}</div>
  const { c, s, i } = flat[n]
  return (
    <div className="present" data-present-step={n} role="region" aria-label={site.present.label}>
      <header className="present__bar">
        <strong>{fill(c.title, facts)}</strong>
        <span>{fill(c.period, facts)}</span>
        <button type="button" className="btn" onClick={exit}>{site.present.exit}</button>
      </header>
      <div className="present__body">
        <p className="present__text" key={`${c.id}-${i}`}>{fill(s.text, facts)}</p>
        <div className="present__graphic">
          <GraphicSwitch chart={s.graphic.chart} state={s.graphic.state} data={data} onEvent={() => {}} onProduct={() => {}} />
        </div>
      </div>
      <footer className="present__bar">
        <button type="button" className="btn" onClick={() => go(-1)} disabled={n === 0}>{site.present.prev}</button>
        <span aria-live="polite">{site.present.counter.replace('{n}', String(n + 1)).replace('{total}', String(flat.length))}</span>
        <span className="present__hint">{site.present.hint}</span>
        <button type="button" className="btn" onClick={() => go(1)} disabled={n === flat.length - 1}>{site.present.next}</button>
      </footer>
    </div>
  )
}
