import { useEffect } from 'react'
import site from './content/site.json'
import { formatHash, parseHash, SECTIONS, usePresent, useRoute } from './lib/route'
import { setLang, useLang } from './lib/lang'
import type { Section } from './lib/route'
import './styles/tokens.css'
import './styles/global.css'
import './styles/story.css'
import Story from './story/Story'
import Explorer from './explore/Explorer'
import Presenter from './story/Presenter'
import AboutData from './about/AboutData'
import AboutProject from './about/AboutProject'

function scrollToRoute(section: Section, param: string | null, behavior: ScrollBehavior = 'auto') {
  const target = (param && document.getElementById(`${section}-${param}`)) || document.getElementById(section)
  target?.scrollIntoView({ block: 'start', behavior })
}

export default function App() {
  const route = useRoute()
  const present = usePresent()
  const lang = useLang()

  // Deep link on first load: the page grows while charts and data arrive, so keep the target in place
  // (instant scroll) for a few seconds, until the reader scrolls or presses a key.
  useEffect(() => {
    if (!window.location.hash) return
    const r = parseHash(window.location.hash)
    const again = () => scrollToRoute(r.section, r.param, 'instant')
    again()
    const ro = new ResizeObserver(again)
    ro.observe(document.body)
    const stop = () => { ro.disconnect(); events.forEach((e) => window.removeEventListener(e, stop)) }
    const events = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }))
    const t = window.setTimeout(stop, 4000)
    return () => { window.clearTimeout(t); stop() }
  }, [])

  useEffect(() => {
    if (route.section !== 'story' || route.param) scrollToRoute(route.section, route.param, 'auto')
  }, [route.section, route.param])

  if (present) return <Presenter />
  return (
    <>
      <a className="skip-link" href="#main">{site.skipLink}</a>
      <nav className="nav" aria-label="Main">
        <a className="nav__brand" href={formatHash({ section: 'story', param: null })}>{site.brand}</a>
        <ul className="nav__links">
          {site.nav.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} aria-label={n.label} aria-current={route.section === n.id ? 'true' : undefined}><span className="nav__long">{n.label}</span><span className="nav__short" aria-hidden="true">{n.short}</span></a>
            </li>
          ))}
        </ul>
        <div className="lang" role="group" aria-label={site.lang.label}>
          {(['en', 'es'] as const).map((l) => (
            <button key={l} type="button" className="lang__btn" aria-pressed={lang === l} onClick={() => setLang(l)} aria-label={site.lang[`${l}Full` as const]} lang={l}>{site.lang[l]}</button>
          ))}
        </div>
      </nav>
      {lang === 'es' && <p className="lang__banner" lang="es" role="status">{site.lang.esBanner}</p>}
      <main id="main">
        {SECTIONS.map((s) => (
          <section key={s} id={s} className={s === 'story' ? 'section section--wide' : 'section'} aria-labelledby={`${s}-h`}>
            <h1 id={`${s}-h`}>{site.sections[s].heading}</h1>
            {s === 'story' ? <Story /> : s === 'explore' ? <Explorer route={route} /> : s === 'data' ? <AboutData /> : <AboutProject />}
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
