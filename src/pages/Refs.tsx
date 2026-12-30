import { useState } from 'react'
import SelfTest from '../components/SelfTest'
import { Link, NavLink, useParams } from 'react-router-dom'
import { ENTITIES, ENTITY_BY_KEY, KIND_LABEL, byKind, type Entity, type Kind } from '../lib/entities'
import { AXES, IDEOLOGY_BY_ID, SPECTRA, closestIdeologies } from '../lib/scoring'
import Band, { BandSearch, SideFilter } from '../components/Band'
import { spectrumStyle } from '../lib/spectrum'
import { familyStyle } from '../lib/family'
import { StandsEntity } from '../components/Sides'
import { COUNTRIES, FIGURES, PARTIES, closest } from '../lib/refs'
import { AxisBar, IdeologyChip } from '../components/ui'
import EntityHero from '../components/EntityHero'
import EntityImage from '../components/EntityImage'
import { FAMILIES, FAMILY_ORDER, tintFor } from '../lib/content'

export function LibraryTabs() {
  return (
    <nav className="tabs" aria-label="Library">
      <NavLink to="/library" end>Ideologies</NavLink>
      <NavLink to="/figures">Figures</NavLink>
      <NavLink to="/countries">Countries</NavLink>
      <NavLink to="/parties">Parties</NavLink>
      <NavLink to="/values">Values</NavLink>
    </nav>
  )
}

const PATH: Record<Kind, string> = { ideology: '/library', figure: '/figures', country: '/countries', party: '/parties' }

const PAGE = 12

export function EntityList({ kind }: { kind: Exclude<Kind, 'ideology'> }) {
  const [q, setQ] = useState('')
  const [hist, setHist] = useState<'all' | 'modern' | 'historical'>('all')
  const [sp, setSp] = useState('')
  const [fam, setFam] = useState('')
  const [more, setMore] = useState<Record<string, boolean>>({})
  const all = byKind(kind)
  const isHist = (e: Entity) => (kind === 'party' ? e.sub.includes('historical') : kind === 'figure' ? !e.sub.endsWith(' · modern') : false)
  const spOf = (e: Entity) => IDEOLOGY_BY_ID[e.ideologyId ?? '']?.spectrum ?? ''
  const found = all.filter((e) => (e.name + ' ' + e.sub).toLowerCase().includes(q.trim().toLowerCase()))
  const base = found.filter((e) => hist === 'all' || (hist === 'historical') === isHist(e))
  const order = (e: Entity) => SPECTRA.indexOf(spOf(e))
  const list = base.filter((e) => (!fam || e.family === fam) && (!sp || spOf(e) === sp)).sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name))
  const title = { figure: 'Political figures', country: 'Countries', party: 'Parties' }[kind]
  const reset = () => setMore({})
  const intro = kind === 'figure'
    ? `${FIGURES.length} leaders, thinkers and activists: ${FIGURES.filter((f) => !f.modern).length} historical and ${FIGURES.filter((f) => f.modern).length} living, all scored on the same 221 statements.`
    : kind === 'country' ? `${COUNTRIES.length} countries, scored on their constitutions and laws, or on practice where the two are far apart.`
    : `${PARTIES.length} parties: current ones in ${new Set(PARTIES.filter((p) => !p.historical).map((p) => p.iso)).size} countries, plus historical ones.`
  const eras = [{ id: 'modern', name: kind === 'figure' ? 'Living' : 'Current' }, { id: 'historical', name: 'Historical' }]
  return (
    <>
      <Band tabs title={title} side={<BandSearch value={q} onChange={(v) => { setQ(v); reset() }} placeholder={kind === 'figure' ? 'Search a name or role' : kind === 'party' ? 'Search a party or country' : 'Search a country'} />}>{intro}</Band>
      <div className="wrap cat">
        <aside className="cat-side">
          <SideFilter label="Family" all="Every family" value={fam} onPick={(v) => { setFam(v); reset() }} items={FAMILY_ORDER.map((x) => ({ id: x, colour: familyStyle(x).c, n: base.filter((e) => e.family === x && (!sp || spOf(e) === sp)).length }))} />
          {kind !== 'country' && <SideFilter label="Time" all="All" value={hist === 'all' ? '' : hist} onPick={(v) => { setHist((v || 'all') as typeof hist); reset() }} items={eras.map((x) => ({ ...x, n: found.filter((e) => (x.id === 'historical') === isHist(e)).length }))} />}
          <SideFilter fold label="Spectrum" all="Whole spectrum" value={sp} onPick={(v) => { setSp(v); reset() }} items={SPECTRA.map((x) => ({ id: x, colour: spectrumStyle(x).c, n: base.filter((e) => spOf(e) === x && (!fam || e.family === fam)).length }))} />
        </aside>
        <div className="cat-main">
          <div className="cat-bar"><span className="muted">{list.length} {KIND_LABEL[kind].toLowerCase()}, by family</span></div>
          {!list.length && <p className="cat-empty">Nothing matches. Clear the search or a filter to see more.</p>}
          {FAMILY_ORDER.map((g) => {
            const xs = list.filter((e) => e.family === g)
            if (!xs.length) return null
            const show = more[g] || fam ? xs : xs.slice(0, PAGE)
            return (
              <section key={g} className="cat-sec" style={{ ['--gc' as string]: familyStyle(g).c }}>
                <h2>{g} <small>{xs.length}</small></h2>
                <p>{FAMILIES[g].core}.</p>
                <div className="ecard-grid">
                  {show.map((e) => (
                    <Link key={e.key} to={e.url} className="ecard" style={{ ['--sp' as string]: familyStyle(g).c }}>
                      <span className="ecard-img"><EntityImage e={e} size={kind === 'country' ? 64 : 60} /></span>
                      <span><b>{e.name}</b><em>{kind === 'party' ? e.sub.replace(' · historical', '') : e.sub.replace(' · modern', '')}</em><small><i />{IDEOLOGY_BY_ID[e.ideologyId ?? '']?.name}{kind !== 'country' && isHist(e) ? ' · historical' : ''}</small></span>
                    </Link>
                  ))}
                </div>
                {show.length < xs.length && <button className="btn-ghost more" onClick={() => setMore({ ...more, [g]: true })}>Show all {xs.length}</button>}
              </section>
            )
          })}
        </div>
      </div>
    </>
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
        pills={kind === 'figure' ? [e.family, fig?.role.split(',')[0] ?? 'Figure', fig?.country ?? '', fig?.years ?? '']
          : kind === 'country' ? [e.family, p.regime || 'Country', 'Present-day country']
          : [e.family, party?.historical ? 'Historical party' : 'Party', party?.country ?? '', party?.short ?? '']}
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
      <StandsEntity known={p.known} answers={p.answers} name={e.name} />
    </div>
  )
}

export const ALL_COUNT = ENTITIES.length
