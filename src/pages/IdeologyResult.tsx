import { Link, useSearchParams } from 'react-router-dom'
import { FAMILIES } from '../lib/content'
import { withModifiers } from '../lib/flow'
import { IDEOLOGY_BY_ID, ideologyProfile } from '../lib/scoring'
import { shareCard } from '../lib/share'
import { Flag, FamilyChip } from '../components/ui'

export default function IdeologyResult() {
  const [q] = useSearchParams()
  const ideology = q.get('i') ? IDEOLOGY_BY_ID[q.get('i')!] : null
  const family = ideology?.family ?? q.get('f') ?? ''
  const mods = q.get('mods')?.split('|').filter(Boolean) ?? []
  const fam = FAMILIES[family]
  const title = ideology ? withModifiers(ideology.name, mods) : withModifiers(family, mods)
  const colour = ideology?.colour ?? fam?.colour ?? '#444'
  const prof = ideology ? ideologyProfile(ideology.id) : null

  return (
    <div className="page result">
      <div className="result-hero" style={{ background: colour, color: colour === '#FFFFFF' ? '#1a1a1a' : undefined }}>
        <span className="result-kicker">Your result</span>
        {ideology && <Flag id={ideology.id} h={84} className="hero-flag" />}
        <h1>{title}</h1>
        <div className="result-meta"><FamilyChip family={ideology?.family ?? family} />{prof?.regime && <span className="tag">Favours: {prof.regime}</span>}</div>
      </div>
      {ideology ? (
        <section>
          <p>
            <b>{ideology.name}</b> belongs to the {ideology.family.toLowerCase()} family{ideology.branch && ideology.branch !== ideology.family ? ` (branch: ${ideology.branch})` : ''}.
            {ideology.panel && <> Today it is represented by: {ideology.panel}.</>}
            {ideology.texts && <> Key texts and thinkers: {ideology.texts}.</>}
          </p>
          {mods.length > 0 && <p>Your modifiers: {mods.join(', ')}.</p>}
          <div className="row">
            <Link className="btn" to={`/library/${ideology.slug}`}>Read about {ideology.name}</Link>
            <Link className="btn" to="/test/axes/short">See your axes (short test)</Link>
          </div>
        </section>
      ) : (
        <section>
          <p>{fam?.core}</p>
          <div className="row"><Link className="btn primary" to="/test/ideology">Take the ideology test</Link></div>
        </section>
      )}
      <section className="row">
        <button
          className="btn"
          onClick={() =>
            shareCard({ title, subtitle: `My ideology · ${ideology?.family ?? family}`, colour, lines: prof ? [`Regime: ${prof.regime}`] : [], footer: 'testurideology · beta' })
          }
        >
          Share card
        </button>
        <Link className="btn" to="/tests">Another test</Link>
      </section>
    </div>
  )
}
