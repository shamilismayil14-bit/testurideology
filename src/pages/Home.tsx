import { Link } from 'react-router-dom'
import { FAMILIES, FAMILY_ORDER, PERSPECTIVE } from '../lib/content'
import { TESTS } from './Tests'

export default function Home() {
  return (
    <div className="page">
      <section className="hero">
        <h1>Find your ideology.</h1>
        <p className="lede">
          Two ways in: a quick path through the six families of political thought to a named ideology, or a full map of where you
          stand on 26 axes, from who should rule to who owns the factories.
        </p>
        <div className="hero-cta">
          <Link className="btn primary" to="/test/ideology/medium">Take the ideology test</Link>
          <Link className="btn" to="/tests">See all tests</Link>
        </div>
        <div className="fam-strip" aria-hidden>
          {FAMILY_ORDER.map((f) => (
            <span key={f} style={{ background: FAMILIES[f].colour }} />
          ))}
        </div>
      </section>
      <section className="cards">
        {TESTS.map((t) => (
          <Link key={t.to} to={t.to} className="card">
            <span className="card-kind">{t.kind}</span>
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
            <span className="card-meta">{t.meta}</span>
          </Link>
        ))}
      </section>
      <section className="perspective">
        <h2>Perspective</h2>
        <p>{PERSPECTIVE}</p>
      </section>
    </div>
  )
}
