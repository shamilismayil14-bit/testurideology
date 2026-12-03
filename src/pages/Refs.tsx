import { useMemo, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { ENTITIES, ENTITY_BY_KEY, KIND_LABEL, KIND_ONE, byKind, type Entity, type Kind } from '../lib/entities'
import { AXES, IDEOLOGY_BY_ID, closestIdeologies } from '../lib/scoring'
import { COUNTRIES, FIGURES, PARTIES, closest } from '../lib/refs'
import { AxisBar, FamilyChip, IdeologyChip } from '../components/ui'
import EntityImage from '../components/EntityImage'
import { FAMILY_ORDER, tintFor } from '../lib/content'

export function LibraryTabs() {
  return (
    <nav className="tabs" aria-label="Library">
      <NavLink to="/library" end>Ideologies</NavLink>
      <NavLink to="/figures">Historical figures</NavLink>
      <NavLink to="/countries">Countries</NavLink>
      <NavLink to="/parties">Parties</NavLink>
    </nav>
  )
}

const PATH: Record<Kind, string> = { ideology: '/library', figure: '/figures', country: '/countries', party: '/parties' }

export function EntityList({ kind }: { kind: Exclude<Kind, 'ideology'> }) {
  const [q, setQ] = useState('')
  const [hist, setHist] = useState<'all' | 'modern' | 'historical'>('all')
  const all = byKind(kind)
  const list = all.filter((e) => (e.name + ' ' + e.sub).toLowerCase().includes(q.toLowerCase()))
    .filter((e) => kind !== 'party' || hist === 'all' || (hist === 'historical') === e.sub.includes('historical'))
  const groups = useMemo(() => {
    const g = new Map<string, Entity[]>()
    for (const e of list) {
      const k = kind === 'party' ? e.sub.split(' · ')[0] : kind === 'figure' ? e.family : e.name[0]
      if (!g.has(k)) g.set(k, [])
      g.get(k)!.push(e)
    }
    const keys = [...g.keys()].sort((a, b) => (kind === 'figure' ? FAMILY_ORDER.indexOf(a) - FAMILY_ORDER.indexOf(b) : a.localeCompare(b)))
    return keys.map((k) => [k, g.get(k)!] as const)
  }, [list, kind])
  return (
    <div className="page">
      <LibraryTabs />
      <h1>{KIND_LABEL[kind]}</h1>
      <p className="lede">
        {kind === 'figure' && `${FIGURES.length} figures, at least one for every ideology. Each is scored on the same 221 statements from their own writings and actions.`}
        {kind === 'country' && `${COUNTRIES.length} countries, scored on their constitutions and laws (or on practice where the two are far apart).`}
        {kind === 'party' && `${PARTIES.length} parties: current parties in ${new Set(PARTIES.filter((p) => !p.historical).map((p) => p.iso)).size} countries, plus historical parties.`}
      </p>
      <div className="filters">
        <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        {kind === 'party' && (['all', 'modern', 'historical'] as const).map((h) => (
          <button key={h} className={hist === h ? 'fbtn on' : 'fbtn'} onClick={() => setHist(h)}>{h === 'all' ? 'All' : h === 'modern' ? 'Current' : 'Historical'}</button>
        ))}
      </div>
      {groups.map(([g, items]) => (
        <section key={g}>
          <h2>{kind === 'figure' ? <FamilyChip family={g} /> : g}</h2>
          <div className="ent-grid">
            {items.map((e) => (
              <Link key={e.key} to={e.url} className="ent">
                <EntityImage e={e} size={40} />
                <span><b>{e.name}</b><small>{kind === 'party' ? e.short : e.sub}</small></span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function EntityPage({ kind }: { kind: Exclude<Kind, 'ideology'> }) {
  const id = useParams().id ?? ''
  const prefix = { figure: 'f', country: 'c', party: 'p' }[kind]
  const e = ENTITY_BY_KEY[`${prefix}:${id}`]
  if (!e) return <div className="page"><p>Not found. <Link to={PATH[kind]}>Back to the list</Link></p></div>
  const p = e.profile()
  const ideos = closestIdeologies(p, 5)
  const fig = kind === 'figure' ? FIGURES.find((f) => f.id === id) : null
  const sameKind = { figure: FIGURES, country: COUNTRIES, party: PARTIES }[kind] as { id: string; name: string; a: string }[]
  const near = closest(p, sameKind.filter((x) => x.id !== id), 6)
  const base = IDEOLOGY_BY_ID[e.ideologyId ?? '']
  return (
    <div className="page result tinted" style={tintFor(e.family) as React.CSSProperties}>
      <LibraryTabs />
      <div className="result-hero" style={{ background: e.colour, color: e.colour === '#FFFFFF' ? '#1a1a1a' : undefined }}>
        <span className="result-kicker">{KIND_ONE[kind]}</span>
        <div className="hero-img"><EntityImage e={e} size={84} /></div>
        <h1>{e.name}</h1>
        <div className="result-meta">
          {e.family && <FamilyChip family={e.family} />}
          {p.regime && <span className="tag">{kind === 'country' ? 'System' : 'Favours'}: {p.regime}</span>}
        </div>
      </div>
      <section className="facts">
        <p>{e.sub}</p>
        {fig && <p><b>Sources:</b> {fig.src}</p>}
        {base && <p className="small">Scoring started from <Link to={`/library/${base.slug}`}>{base.name}</Link>, then changed where {kind === 'figure' ? 'their own writings and actions' : kind === 'party' ? 'the party programme' : 'the law'} differs.</p>}
      </section>
      <section>
        <h2>Closest ideologies</h2>
        <div className="chips">{ideos.map((c) => <IdeologyChip key={c.ideology.id} ideology={c.ideology} sim={c.sim} />)}</div>
      </section>
      <section>
        <h2>Closest {KIND_LABEL[kind].toLowerCase()}</h2>
        <div className="ent-grid">
          {near.map(({ ref, sim }) => {
            const x = ENTITY_BY_KEY[`${prefix}:${ref.id}`]
            return (
              <Link key={x.key} to={x.url} className="ent">
                <EntityImage e={x} size={40} />
                <span><b>{x.name}</b><small>{sim}% match</small></span>
              </Link>
            )
          })}
        </div>
      </section>
      <section>
        <h2>Axes</h2>
        {AXES.map((a) => <AxisBar key={a.id} score={p.axes[a.id]} />)}
      </section>
      <section className="row"><Link className="btn" to={`/compare?e=${encodeURIComponent(e.key)}`}>Compare with others</Link></section>
    </div>
  )
}

export const ALL_COUNT = ENTITIES.length
