import { useMemo, useState } from 'react'
import SelfTest from '../components/SelfTest'
import { Link, NavLink, useParams } from 'react-router-dom'
import { ENTITIES, ENTITY_BY_KEY, KIND_LABEL, byKind, type Entity, type Kind } from '../lib/entities'
import { AXES, IDEOLOGY_BY_ID, closestIdeologies } from '../lib/scoring'
import { COUNTRIES, FIGURES, PARTIES, closest } from '../lib/refs'
import { AxisBar, FamilyChip, IdeologyChip } from '../components/ui'
import EntityHero from '../components/EntityHero'
import EntityImage from '../components/EntityImage'
import { FAMILY_ORDER, tintFor } from '../lib/content'

export function LibraryTabs() {
  return (
    <nav className="tabs" aria-label="Library">
      <NavLink to="/library" end>Ideologies</NavLink>
      <NavLink to="/figures">Figures</NavLink>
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
    .filter((e) => hist === 'all' || (kind === 'party' ? (hist === 'historical') === e.sub.includes('historical')
      : kind === 'figure' ? (hist === 'modern') === e.sub.endsWith(' · modern') : true))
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
        {kind === 'figure' && `${FIGURES.length} figures: ${FIGURES.filter((f) => !f.modern).length} historical ones (at least one for every ideology) and ${FIGURES.filter((f) => f.modern).length} living leaders, politicians and thinkers. All are scored on the same 221 statements.`}
        {kind === 'country' && `${COUNTRIES.length} countries, scored on their constitutions and laws (or on practice where the two are far apart).`}
        {kind === 'party' && `${PARTIES.length} parties: current parties in ${new Set(PARTIES.filter((p) => !p.historical).map((p) => p.iso)).size} countries, plus historical parties.`}
      </p>
      <div className="filters">
        <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        {kind !== 'country' && (['all', 'modern', 'historical'] as const).map((h) => (
          <button key={h} className={hist === h ? 'fbtn on' : 'fbtn'} onClick={() => setHist(h)}>{h === 'all' ? 'All' : h === 'modern' ? (kind === 'figure' ? 'Modern' : 'Current') : 'Historical'}</button>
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
  const party = kind === 'party' ? PARTIES.find((x) => x.id === id) : null
  const cty = kind === 'country' ? COUNTRIES.find((x) => x.id === id) : null
  return (
    <div className="page wide result tinted" style={tintFor(e.family) as React.CSSProperties}>
      <LibraryTabs />
      <EntityHero e={e}
        pills={kind === 'figure' ? [fig?.role.split(',')[0] ?? 'Figure', fig?.country ?? '', fig?.years ?? '']
          : kind === 'country' ? [p.regime || 'Country', 'Present-day country']
          : [party?.historical ? 'Historical party' : 'Party', party?.country ?? '', party?.short ?? '']}
        desc={<>
          {kind === 'figure' && <p>{fig?.role}.</p>}
          {kind === 'country' && cty?.note && <p>Government: {cty.note}.</p>}
          {kind === 'party' && party?.note && <p>{party.note}.</p>}
          {base && <p>Closest in its roots to <Link to={`/library/${base.slug}`}>{base.name}</Link>{base.family ? ` (${base.family})` : ''}{p.regime && kind !== 'country' ? `; favours ${p.regime.toLowerCase()}` : ''}.</p>}
          {fig && <p className="small"><b>Sources:</b> {fig.src}</p>}
          {fig?.party && PARTIES.find((x) => x.id === fig.party) && (
            <p className="small">Scored like their party, <Link to={`/parties/${fig.party}`}>{PARTIES.find((x) => x.id === fig.party)!.name}</Link>, then changed where their own record differs.</p>
          )}
          {base && !fig?.party && <p className="small">Scored from {kind === 'figure' ? 'their own writings and actions' : kind === 'party' ? 'the party programme and its record' : 'the constitution and laws'}, starting from {base.name}.</p>}
        </>}
        closest={[
          { label: 'Closest ideology', key: `i:${ideos[0].ideology.slug}`, sim: ideos[0].sim },
          ...(kind === 'figure' ? near.slice(0, 1).map((x) => ({ label: 'Closest figure', key: `f:${x.ref.id}`, sim: x.sim }))
            : closest(p, FIGURES, 1).map((x) => ({ label: 'Closest figure', key: `f:${x.ref.id}`, sim: x.sim }))),
          ...(kind === 'country'
            ? closest(p, PARTIES.filter((x) => !x.historical), 1).map((x) => ({ label: 'Closest party', key: `p:${x.ref.id}`, sim: x.sim }))
            : closest(p, COUNTRIES, 1).map((x) => ({ label: 'Closest country', key: `c:${x.ref.id}`, sim: x.sim }))),
        ]}
        compare={`/compare?e=${encodeURIComponent(e.key)}`} />
      <SelfTest p={p} entryKey={e.key} name={e.name} />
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
    </div>
  )
}

export const ALL_COUNT = ENTITIES.length
