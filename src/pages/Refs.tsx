import { useMemo, useState } from 'react'
import SelfTest from '../components/SelfTest'
import ValuesBlock from '../result/ValuesBlock'
import { Link, NavLink, useParams } from 'react-router-dom'
import { ENTITIES, ENTITY_BY_KEY, KIND_LABEL, byKind, type Entity, type Kind } from '../lib/entities'
import { AXES, IDEOLOGY_BY_ID, SPECTRA, closestIdeologies } from '../lib/scoring'
import Icon from '../components/Icons'
import { Reveal } from '../components/Motion'
import { spectrumStyle } from '../lib/spectrum'
import { COUNTRIES, FIGURES, PARTIES, closest } from '../lib/refs'
import { AxisBar, IdeologyChip } from '../components/ui'
import EntityHero from '../components/EntityHero'
import EntityImage from '../components/EntityImage'
import { tintFor } from '../lib/content'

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

const PAGE = 24

export function EntityList({ kind }: { kind: Exclude<Kind, 'ideology'> }) {
  const [q, setQ] = useState('')
  const [hist, setHist] = useState<'all' | 'modern' | 'historical'>('all')
  const [sp, setSp] = useState('')
  const [n, setN] = useState(PAGE)
  const all = byKind(kind)
  const isHist = (e: Entity) => (kind === 'party' ? e.sub.includes('historical') : kind === 'figure' ? !e.sub.endsWith(' · modern') : false)
  const spOf = (e: Entity) => IDEOLOGY_BY_ID[e.ideologyId ?? '']?.spectrum ?? ''
  const base = all.filter((e) => (e.name + ' ' + e.sub).toLowerCase().includes(q.toLowerCase()))
    .filter((e) => hist === 'all' || (hist === 'historical') === isHist(e))
  const list = useMemo(() => base.filter((e) => !sp || spOf(e) === sp).sort((a, b) => a.name.localeCompare(b.name)), [base, sp])
  const kicker = (e: Entity) => [kind === 'figure' ? (isHist(e) ? 'Historical figure' : 'Modern figure') : kind === 'country' ? 'Present-day country' : isHist(e) ? 'Historical party' : 'Party', spOf(e)].filter(Boolean).join(' · ')
  const title = { figure: 'Political figures', country: 'Countries', party: 'Parties' }[kind]
  const reset = () => setN(PAGE)
  return (
    <div className="wrap list-page">
      <LibraryTabs />
      <h1 className="display">{title}</h1>
      <p className="lede">
        {kind === 'figure' && `${FIGURES.length} leaders, thinkers and activists: ${FIGURES.filter((f) => !f.modern).length} historical (at least one for every ideology) and ${FIGURES.filter((f) => f.modern).length} living. Each is scored on the same 221 statements.`}
        {kind === 'country' && `${COUNTRIES.length} countries, scored on their constitutions and laws (or on practice where the two are far apart).`}
        {kind === 'party' && `${PARTIES.length} parties: current parties in ${new Set(PARTIES.filter((p) => !p.historical).map((p) => p.iso)).size} countries, plus historical ones.`}
      </p>
      <div className="searchbar"><Icon name="search" size={18} /><input placeholder={kind === 'figure' ? 'Search a name or role' : kind === 'party' ? 'Search a party or country' : 'Search a country'} value={q} onChange={(e) => { setQ(e.target.value); reset() }} aria-label="Search" /></div>
      {kind !== 'country' && (
        <div className="chipbar">
          {(['all', 'modern', 'historical'] as const).map((h) => (
            <button key={h} className={hist === h ? 'chip on' : 'chip'} onClick={() => { setHist(h); reset() }}>
              {h === 'all' ? 'All' : h === 'modern' ? (kind === 'figure' ? 'Modern' : 'Current') : 'Historical'}
              <small>{h === 'all' ? all.length : all.filter((e) => (h === 'historical') === isHist(e)).length}</small>
            </button>
          ))}
        </div>
      )}
      <div className="chipbar sub">
        <button className={!sp ? 'chip on' : 'chip'} onClick={() => { setSp(''); reset() }}>Whole spectrum</button>
        {SPECTRA.map((x) => {
          const c = base.filter((e) => spOf(e) === x).length
          return c ? <button key={x} className={sp === x ? 'chip on' : 'chip'} onClick={() => { setSp(sp === x ? '' : x); reset() }}><i style={{ background: spectrumStyle(x).c }} />{x} <small>{c}</small></button> : null
        })}
      </div>
      <div className="panel">
        <h2>{sp || `All ${title.toLowerCase()}`}</h2>
        <small className="muted">Showing {Math.min(n, list.length)} of {list.length}</small>
        <div className="ecard-grid">
          {list.slice(0, n).map((e) => (
            <Reveal key={e.key}>
              <Link to={e.url} className="ecard">
                <span className="ecard-img"><EntityImage e={e} size={kind === 'country' ? 58 : 52} /></span>
                <span><small>{kicker(e)}</small><b>{e.name}</b><em>{kind === 'party' ? e.sub.replace(' · historical', '') : e.sub.replace(' · modern', '')}</em></span>
              </Link>
            </Reveal>
          ))}
        </div>
        {n < list.length && <button className="btn-ghost more" onClick={() => setN(n + PAGE * 2)}>Show more</button>}
      </div>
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
      <section className="panel"><h2>Values</h2><p className="small muted">Held at 80% or more, from the answers. <Link to="/values">What are values?</Link></p><ValuesBlock p={p} limit={12} /></section>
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
