import site from '../content/site.json'
import { fill } from '../lib/facts'
import type { Chapter, Facts } from '../lib/types'

export default function ProgressRail({ chapters, active, facts }: { chapters: Chapter[]; active: string; facts: Facts | undefined }) {
  return (
    <nav className="rail" aria-label={site.story.chapterNav}>
      <ol>
        {chapters.map((c) => {
          const year = fill(c.period, facts).slice(0, 4)
          return (
            <li key={c.id}>
              <a href={`#story/${c.id}`} aria-current={active === c.id ? 'step' : undefined} aria-label={`${fill(c.title, facts)} (${year})`}>
                <span className="rail__dot" />
                <span className="rail__year">{year}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
