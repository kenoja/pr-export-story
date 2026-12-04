import about from '../content/about.json'

const P = about.project

export default function AboutProject() {
  return (
    <div className="about">
      <p className="about__lead">{P.intro}</p>
      <h2>{P.headings.why}</h2>
      <p>{P.why}</p>
      <h2>{P.headings.partners}</h2>
      <ul className="about__list">{P.partners.map((p) => <li key={p.name}><strong>{p.name}.</strong> {p.role}</li>)}</ul>
      <h2>{P.headings.team}</h2>
      <p>{P.team}</p>
      <h2>{P.headings.prototype}</h2>
      <p className="about__notice">{P.prototype}</p>
      <h2>{P.headings.feedback}</h2>
      <p>{P.feedback}</p>
    </div>
  )
}
