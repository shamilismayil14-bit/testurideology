import { StandsEntity } from '../components/Sides'
import { Link, useParams } from 'react-router-dom'
import { ATLAS_PUBLIC, ATLAS_URL, tintFor } from '../lib/content'
import { AXES, IDEOLOGY_BY_SLUG, closestIdeologies, ideologyProfile } from '../lib/scoring'
import { AxisBar, IdeologyChip, describe } from '../components/ui'
import EntityHero from '../components/EntityHero'
import SelfTest from '../components/SelfTest'
import THINKERS from '../data/thinkers.json'

const TH = THINKERS as Record<string, { thinkers: string; texts: string }>
import { ENTITY_BY_KEY } from '../lib/entities'
import { COUNTRIES, FIGURES, closest } from '../lib/refs'
import { SORTER, pathTo } from '../lib/flow'

export default function IdeologyPage() {
  const slug = useParams().slug ?? ''
  const i = IDEOLOGY_BY_SLUG[slug === 'classical-marxism' ? 'marxism-leninism' : slug] // removed entry: old links still open something useful
  if (!i) return <div className="page"><p>Ideology not found. <Link to="/library">All ideologies</Link></p></div>
  const p = ideologyProfile(i.id)
  const near = closestIdeologies(p, 6, i.id)
  return (
    <div className="page wide result tinted" style={tintFor(i.family) as React.CSSProperties}>
      <EntityHero e={ENTITY_BY_KEY[`i:${i.slug}`]}
        pills={[i.family, i.spectrum, i.branch && i.branch !== i.family ? i.branch : '', p.regime ? `Favours: ${p.regime}` : '']}
        desc={<>
          {describe(i.id) && <p className="lead-desc">{describe(i.id)}</p>}
          {TH[i.id] && <p><b>Key thinkers:</b> {TH[i.id].thinkers}</p>}
          {TH[i.id] && <p><b>Key texts:</b> {TH[i.id].texts}</p>}
          {i.panel && <p><b>Represented today by:</b> {i.panel}</p>}
          {i.texts && i.texts !== '—' && <p className="small"><b>Scored mainly from:</b> {i.texts}</p>}
          {ATLAS_PUBLIC && <p className="small">Full profile (history, branches) in the <a href={ATLAS_URL} target="_blank" rel="noreferrer">Atlas of Political Ideologies</a>.</p>}
        </>}
        closest={[
          { label: 'Closest ideology', key: `i:${near[0].ideology.slug}`, sim: near[0].sim },
          ...closest(p, FIGURES, 1).map((x) => ({ label: 'Closest figure', key: `f:${x.ref.id}`, sim: x.sim })),
          ...closest(p, COUNTRIES, 1).map((x) => ({ label: 'Closest country', key: `c:${x.ref.id}`, sim: x.sim })),
        ]}
        compare={`/compare?e=i:${i.slug}`} />
      <SelfTest p={p} entryKey={`i:${i.slug}`} name={i.name} />
      <section>
        <h2>Closest ideologies</h2>
        <div className="chips">{near.map((c) => <IdeologyChip key={c.ideology.id} ideology={c.ideology} sim={c.sim} />)}</div>
      </section>
      <section>
        <h2>Axes</h2>
        {AXES.map((a) => <AxisBar key={a.id} score={p.axes[a.id]} />)}
      </section>
      <StandsEntity known={p.known} answers={p.answers} name={i.name} />
      <section>
        <h2>How to get this result in the ideology test</h2>
        <ol className="path">
          {(pathTo(i.id) ?? []).map((s) => (
            <li key={s.node}><span className="muted">{SORTER.nodes[s.node].q}</span> <b>{SORTER.nodes[s.node].options[s.choice].label}</b></li>
          ))}
        </ol>
      </section>
    </div>
  )
}
