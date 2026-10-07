import { useEffect } from 'react'
import site from './content/site.json'
import { formatHash, SECTIONS, useRoute } from './lib/route'
import type { Section } from './lib/route'
import './styles/tokens.css'
import './styles/global.css'
import './styles/story.css'
import Story from './story/Story'

function scrollToRoute(section: Section, param: string | null) {
  const target = (param && document.getElementById(`${section}-${param}`)) || document.getElementById(section)
  target?.scrollIntoView({ block: 'start' })
}

export default function App() {
  const route = useRoute()

  useEffect(() => {
    scrollToRoute(route.section, route.param)
  }, [route.section, route.param])

  return (
    <>
      <a className="skip-link" href="#main">{site.skipLink}</a>
      <nav className="nav" aria-label="Main">
        <a className="nav__brand" href={formatHash({ section: 'story', param: null })}>{site.brand}</a>
        <ul className="nav__links">
          {site.nav.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} aria-current={route.section === n.id ? 'true' : undefined}>{n.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <main id="main">
        {SECTIONS.map((s) => (
          <section key={s} id={s} className={s === 'story' ? 'section section--wide' : 'section'} aria-labelledby={`${s}-h`}>
            <h1 id={`${s}-h`}>{site.sections[s].heading}</h1>
            {s === 'story' ? <Story /> : <p className="not-available">{site.notAvailable}</p>}
          </section>
        ))}
      </main>
      <footer className="footer">
        <p>{site.footer.sources}</p>
        <p>{site.footer.prototype}</p>
      </footer>
    </>
  )
}
