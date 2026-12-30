import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CAT_COLOUR, VALUES, VALUE_BY_ID, VALUE_CATS, valueHolders, valueParts, valueStrength } from '../lib/values'
import { linked, unpackAnswers } from '../lib/codec'
import { decodeScores } from '../lib/scorecode'
import { IDEOLOGIES, IDEOLOGY_BY_ID, profileOf } from '../lib/scoring'
import { ENTITIES } from '../lib/entities'
import EntityImage from '../components/EntityImage'
import Icon from '../components/Icons'
import { Reveal } from '../components/Motion'
import { LibraryTabs } from './Refs'

/** Your own last result, if there is one in this browser. */
function useMine() {
  return useMemo(() => {
    const last = linked.get<{ code: string; url?: string }>('tui.lastAxes')
    if (!last) return null
    const packed = last.url?.match(/\*([^?]+)/)?.[1]
    try { if (packed) return profileOf(unpackAnswers(decodeURIComponent(packed))) } catch { /* fall back to the scores */ }
    return decodeScores(last.code)
  }, [])
}
const catName = (c: string) => VALUE_CATS.find((x) => x[0] === c)![1]

export default function Values() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const holders = useMemo(() => valueHolders(), [])
  const mine = useMine()
  const list = VALUES.filter((v) => (!cat || v.cat === cat) && (v.name + ' ' + v.about).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="wrap list-page">
      <LibraryTabs />
      <h1 className="display">Values</h1>
      <p className="lede">{VALUES.length} concrete positions, from federalism to pacifism. Ideologies, parties, countries and figures each hold some of them, and so do you. Open one to see who holds it most and how it is measured.</p>
      <div className="searchbar"><Icon name="search" size={18} /><input placeholder="Search a value" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search values" /></div>
      <div className="chipbar">
        <button className={!cat ? 'chip on' : 'chip'} onClick={() => setCat('')}>All <small>{VALUES.length}</small></button>
        {VALUE_CATS.map(([id, label]) => <button key={id} className={cat === id ? 'chip on' : 'chip'} onClick={() => setCat(cat === id ? '' : id)}><i style={{ background: CAT_COLOUR[id] }} />{label} <small>{VALUES.filter((v) => v.cat === id).length}</small></button>)}
      </div>
      {VALUE_CATS.filter(([id]) => list.some((v) => v.cat === id)).map(([id, label]) => (
        <Reveal as="section" key={id} className="panel lib-group" style={{ ['--gc' as string]: CAT_COLOUR[id] }}>
          <div className="lib-group-head"><h2>{label}</h2><span className="muted">{list.filter((v) => v.cat === id).length} values</span></div>
          <div className="itile-grid">
            {list.filter((v) => v.cat === id).map((v) => {
              const you = mine ? valueStrength(mine, v) : null
              return (
                <Link key={v.id} to={`/values/${v.id}`} className="itile vtile" style={{ ['--c' as string]: CAT_COLOUR[v.cat] }}>
                  <span className="itile-tags"><span className="pill vpill">{label}</span>{you != null && you >= 80 && <span className="pill you">You {you}%</span>}</span>
                  <h3>{v.name}</h3>
                  <small>{v.about}</small>
                  <em>{holders[v.id].length} of {IDEOLOGIES.length} ideologies</em>
                </Link>
              )
            })}
          </div>
        </Reveal>
      ))}
    </div>
  )
}

const KINDS: [string, string][] = [['ideology', 'Ideologies'], ['figure', 'Figures'], ['party', 'Parties'], ['country', 'Countries']]

export function ValuePage() {
  const { id = '' } = useParams()
  const v = VALUE_BY_ID[id]
  const [kind, setKind] = useState('ideology')
  const mine = useMine()
  const ranked = useMemo(() => {
    if (!v) return []
    return ENTITIES.filter((e) => e.kind === kind).map((e) => ({ e, s: valueStrength(e.profile(), v) })).filter((x): x is { e: typeof x.e; s: number } => x.s != null).sort((a, b) => b.s - a.s)
  }, [v, kind])
  if (!v) return <div className="wrap"><p>No such value. <Link to="/values">All values</Link></p></div>
  const you = mine ? valueStrength(mine, v) : null
  const c = CAT_COLOUR[v.cat]
  const held = ranked.filter((x) => x.s >= 80)
  const related = VALUES.filter((x) => x.cat === v.cat && x.id !== v.id)
  return (
    <div className="wrap value-page" style={{ ['--c' as string]: c }}>
      <LibraryTabs />
      <div className="vp-hero">
        <Link to="/values" className="pill vpill">{catName(v.cat)}</Link>
        <h1 className="display sm">{v.name}</h1>
        <p className="lede">{v.about}</p>
        {you != null && <div className="vyou big"><span>You</span><i><em className="grow" style={{ width: `${you}%` }} /></i><b>{you}%</b>{you >= 80 ? <small>You hold this value.</small> : <small>You don't hold this value (80% needed).</small>}</div>}
      </div>
      <section className="panel">
        <h2>Who holds it</h2>
        <div className="seg">{KINDS.map(([k, label]) => <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{label}</button>)}</div>
        <p className="small muted">{held.length} of {ranked.length} hold it at 80% or more. Strongest first; the last three are its strongest opponents.</p>
        <div className="toplist">
          {[...ranked.slice(0, 12), ...ranked.slice(-3)].map((x, k) => (
            <Link key={x.e.key} to={x.e.url} className={'tl-row' + (k >= 12 ? ' opp' : '')}>
              <small>{k >= 12 ? '−' : String(k + 1).padStart(2, '0')}</small>
              <EntityImage e={x.e} size={40} />
              <div><b>{x.e.name}</b><span>{x.e.kind === 'ideology' ? IDEOLOGY_BY_ID[x.e.ideologyId ?? '']?.family ?? x.e.sub : x.e.sub}</span><i><em className="grow" style={{ width: `${x.s}%`, background: c }} /></i></div>
              <strong style={{ color: c }}>{x.s}%</strong>
            </Link>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>How it is measured</h2>
        <p className="small muted">The average of these answers. Agreeing with a statement marked “disagree” counts against the value.</p>
        <ul className="vparts">{valueParts(v).map((x, k) => <li key={k}><span className={x.agree ? 'ok' : 'no'}>{x.agree ? 'agree' : 'disagree'}</span>{x.text}</li>)}</ul>
      </section>
      <section className="panel">
        <h2>Other values in {catName(v.cat).toLowerCase()}</h2>
        <div className="tags">{related.map((x) => <Link key={x.id} to={`/values/${x.id}`} className="tagw">{x.name}</Link>)}</div>
      </section>
    </div>
  )
}
