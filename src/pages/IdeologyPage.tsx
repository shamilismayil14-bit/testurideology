import { Link, useParams } from 'react-router-dom'
import { ATLAS_URL, tintFor } from '../lib/content'
import { AXES, IDEOLOGY_BY_SLUG, closestIdeologies, ideologyProfile } from '../lib/scoring'
import { AxisBar, Flag, FamilyChip, IdeologyChip } from '../components/ui'
import { SORTER, pathTo } from '../lib/flow'

export default function IdeologyPage() {
  const i = IDEOLOGY_BY_SLUG[useParams().slug ?? '']
  if (!i) return <div className="page"><p>Ideology not found. <Link to="/library">All ideologies</Link></p></div>
  const p = ideologyProfile(i.id)
  const near = closestIdeologies(p, 6, i.id)
  return (
    <div className="page result tinted" style={tintFor(i.family) as React.CSSProperties}>
      <div className="result-hero" style={{ background: i.colour, color: i.colour === '#FFFFFF' ? '#1a1a1a' : undefined }}>
        <span className="result-kicker">{i.branch && i.branch !== i.family ? i.branch : 'Ideology'}</span>
        <Flag id={i.id} h={84} className="hero-flag" />
        <h1>{i.name}</h1>
        <div className="result-meta"><FamilyChip family={i.family} />{p.regime && <span className="tag">Favours: {p.regime}</span>}</div>
      </div>
      <section className="facts">
        {i.panel && <p><b>Represented today by:</b> {i.panel}</p>}
        {i.texts && <p><b>Key texts and thinkers:</b> {i.texts}</p>}
        <p className="small">Full profile (nine layers, history, branches) in the <a href={ATLAS_URL} target="_blank" rel="noreferrer">Atlas of Political Ideologies</a>.</p>
      </section>
      <section>
        <h2>Closest ideologies</h2>
        <div className="chips">{near.map((c) => <IdeologyChip key={c.ideology.id} ideology={c.ideology} sim={c.sim} />)}</div>
      </section>
      <section>
        <h2>Axes</h2>
        {AXES.map((a) => <AxisBar key={a.id} score={p.axes[a.id]} />)}
      </section>
      <section>
        <h2>How to get this result in the ideology test</h2>
        <ol className="path">
          {(pathTo(i.id) ?? []).map((s) => (
            <li key={s.node}><span className="muted">{SORTER.nodes[s.node].q}</span> <b>{SORTER.nodes[s.node].options[s.choice].label}</b></li>
          ))}
        </ol>
      </section>
      <section className="row"><Link className="btn" to={`/compare?e=i:${i.slug}`}>Compare with others</Link></section>
    </div>
  )
}
