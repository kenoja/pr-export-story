import { useEffect, useRef } from 'react'
import site from '../content/site.json'
import { fill } from '../lib/facts'
import type { Facts, StoryEvent } from '../lib/types'

interface Props { event: StoryEvent; facts: Facts | undefined; onClose: () => void }

/** Event card: side panel on desktop, bottom sheet on mobile (CSS). Esc closes it; focus goes to the close button. */
export default function CardPanel({ event, facts, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const labelId = `card-${event.id}-t`
  return (
    <aside className="card-panel" role="dialog" aria-modal="false" aria-labelledby={labelId} data-card={event.id}>
      <button ref={closeRef} type="button" className="card-panel__close" onClick={onClose} aria-label={site.story.close}>×</button>
      <span className={`badge badge--${event.type}`}>{site.badges[event.type]}</span>
      <p className="card-panel__date">{fill(event.date, facts)}</p>
      <h3 id={labelId}>{event.title}</h3>
      <p>{fill(event.text, facts)}</p>
      <p className="card-panel__see"><strong>{site.story.howToSee}:</strong> {fill(event.how_to_see, facts)}</p>
      <p className="card-panel__sources">
        {site.story.sources}:{' '}
        {event.sources.map((s, i) => (
          <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></span>
        ))}
      </p>
    </aside>
  )
}
