import { useCallback, useEffect, useRef, useState } from 'react'
import scrollama from 'scrollama'
import chaptersFile from '../content/chapters.json'
import events from '../content/events.json'
import site from '../content/site.json'
import { fill } from '../lib/facts'
import type { Chapter, StoryEvent } from '../lib/types'
import CardPanel from './CardPanel'
import GraphicSwitch from './GraphicSwitch'
import ProgressRail from './ProgressRail'
import Timeline from './Timeline'
import { useStoryData } from './useStoryData'

const chapters = chaptersFile.chapters as unknown as Chapter[]
const allEvents = events as StoryEvent[]

export default function Story() {
  const data = useStoryData()
  const facts = data.facts.data
  const ready = !data.facts.loading
  const [activeStep, setActiveStep] = useState<Record<string, number>>({})
  const [activeChapter, setActiveChapter] = useState(chapters[0].id)
  const [openId, setOpenId] = useState<string | null>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    if (!ready || !root.current) return
    const s = scrollama()
    s.setup({ step: root.current.querySelectorAll('.step'), offset: 0.6 }).onStepEnter(({ element }) => {
      const el = element as HTMLElement
      const { chapter, step } = el.dataset
      if (!chapter) return
      setActiveStep((a) => ({ ...a, [chapter]: Number(step) }))
      setActiveChapter(chapter)
    })
    const onResize = () => s.resize()
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); s.destroy() }
  }, [ready])

  // The chapter rail belongs to the story only; hide it while the explorer or about pages are on screen.
  useEffect(() => {
    if (!ready || !root.current || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 })
    io.observe(root.current)
    return () => io.disconnect()
  }, [ready])

  const openCard = useCallback((id: string, jump = false) => {
    lastTrigger.current = document.activeElement as HTMLElement | null
    setOpenId(id)
    if (jump) {
      const ev = allEvents.find((e) => e.id === id)
      const target = ev && document.getElementById(`story-${ev.chapter}`)
      target?.scrollIntoView({ block: 'start' })
    }
  }, [])
  const closeCard = useCallback(() => {
    setOpenId(null)
    lastTrigger.current?.focus()
  }, [])
  const onProduct = useCallback((hs4: string) => { window.location.hash = `#explore/${hs4}` }, [])
  const open = allEvents.find((e) => e.id === openId)

  if (!ready) return <p className="not-available" role="status">{site.story.loading}</p>
  return (
    <div className="story" ref={root}>
      <Timeline onSelect={(id) => openCard(id, true)} />
      {inView && <ProgressRail chapters={chapters} active={activeChapter} facts={facts} />}
      {chapters.map((c) => {
        const idx = activeStep[c.id] ?? 0
        const g = c.steps[idx].graphic
        return (
          <section key={c.id} id={`story-${c.id}`} className="chapter" data-chapter={c.id} data-active-step={idx} aria-labelledby={`${c.id}-h`}>
            <header className="chapter__head">
              <p className="chapter__period">{fill(c.period, facts)}</p>
              <h2 id={`${c.id}-h`}>{fill(c.title, facts)}</h2>
            </header>
            <div className="chapter__grid">
              <div className="chapter__graphic">
                <GraphicSwitch chart={g.chart} state={g.state} data={data} onEvent={(id) => openCard(id)} onProduct={onProduct} />
              </div>
              <div className="chapter__steps">
                {c.steps.map((s, i) => (
                  <div key={i} className="step" data-chapter={c.id} data-step={i} aria-current={i === idx ? 'step' : undefined}>
                    <p>{fill(s.text, facts)}</p>
                  </div>
                ))}
                <div className="chapter__after">
                  <ul className="chapter__cards" aria-label={site.story.cards}>
                    {c.cards.map((id) => {
                      const ev = allEvents.find((e) => e.id === id)!
                      return (
                        <li key={id}>
                          <button type="button" className="card-chip" onClick={() => openCard(id)} aria-label={`${site.story.openCard}: ${ev.title}`}>
                            <span className={`badge badge--${ev.type}`}>{site.badges[ev.type]}</span> {ev.title}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                  <p className="chapter__footnote"><strong>{site.story.footnoteLabel}.</strong> {fill(c.footnote, facts)}</p>
                </div>
              </div>
            </div>
          </section>
        )
      })}
      {open && <CardPanel event={open} facts={facts} onClose={closeCard} />}
    </div>
  )
}
