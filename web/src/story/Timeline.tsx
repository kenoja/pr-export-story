import events from '../content/events.json'
import site from '../content/site.json'
import type { StoryEvent } from '../lib/types'

const START = 1900
const END = 2030

/** All events on one axis, sorted by date. Clicking one opens its card and jumps to its chapter. */
export default function Timeline({ onSelect }: { onSelect: (id: string) => void }) {
  const list = [...(events as StoryEvent[])].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))
  return (
    <section className="timeline" aria-label={site.story.timelineLabel}>
      <h2 className="timeline__h">{site.story.timelineHeading}</h2>
      <div className="timeline__axis">
        <ul className="timeline__list">
          {list.map((e, i) => (
            <li key={e.id} style={{ left: `${((e.year - START) / (END - START)) * 100}%`, top: `${(i % 3) * 1.9}rem` }}>
              <button type="button" className={`timeline__dot badge--${e.type}`} onClick={() => onSelect(e.id)} aria-label={`${e.year}: ${e.title}`} title={`${e.year}: ${e.title}`} />
            </li>
          ))}
        </ul>
        <div className="timeline__ticks" aria-hidden="true">
          {[1900, 1950, 2000, 2025].map((y) => <span key={y} style={{ left: `${((y - START) / (END - START)) * 100}%` }}>{y}</span>)}
        </div>
      </div>
    </section>
  )
}
