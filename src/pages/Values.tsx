import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { VALUES, VALUE_CATS, valueHolders, valueStrength } from '../lib/values'
import { linked, unpackAnswers } from '../lib/codec'
import { decodeScores } from '../lib/scorecode'
import { IDEOLOGY_BY_ID, profileOf } from '../lib/scoring'
import { CAT_COLOUR } from '../result/ValuesBlock'
import { Reveal } from '../components/Motion'

export default function Values() {
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const holders = useMemo(() => valueHolders(), [])
  // your own last result, if you have one
  const mine = useMemo(() => {
    const last = linked.get<{ code: string; url?: string }>('tui.lastAxes')
    if (!last) return null
    const packed = last.url?.match(/\*([^?]+)/)?.[1]
    try { if (packed) return profileOf(unpackAnswers(decodeURIComponent(packed))) } catch { /* fall back to scores */ }
    return decodeScores(last.code)
  }, [])
  useEffect(() => { const h = decodeURIComponent(location.hash.split('#').pop() || ''); if (h) setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200) }, [])
  const list = VALUES.filter((v) => (!cat || v.cat === cat) && (!q || (v.name + v.about).toLowerCase().includes(q.toLowerCase())))
  return (
    <div className="wrap values-page">
      <h1 className="display sm">Values</h1>
      <p className="lead">Values are smaller, concrete positions, like federalism, welfare or pacifism. Ideologies combine many of them; your test result shows which ones you hold. A value counts when you agree with it at 80% or more.</p>
      <input className="searchbar" placeholder="Search values" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chipbar">
        <button className={'chip' + (!cat ? ' on' : '')} onClick={() => setCat('')}>All <em>{VALUES.length}</em></button>
        {VALUE_CATS.map(([id, label]) => <button key={id} className={'chip' + (cat === id ? ' on' : '')} onClick={() => setCat(id)}><i style={{ background: CAT_COLOUR[id] }} /> {label} <em>{VALUES.filter((v) => v.cat === id).length}</em></button>)}
      </div>
      <div className="vgrid">
        {list.map((v) => {
          const hs = holders[v.id]
          const you = mine ? valueStrength(mine, v) : null
          return (
            <Reveal key={v.id} id={v.id} className="vcard" style={{ ['--c' as string]: CAT_COLOUR[v.cat] }}>
              <small>{VALUE_CATS.find((c) => c[0] === v.cat)![1]}</small>
              <h3>{v.name}</h3>
              <p>{v.about}</p>
              {you != null && <div className="vyou"><span>You</span><i><em className="grow" style={{ width: `${you}%` }} /></i><b>{you}%</b></div>}
              <div className="vheld"><span>Held by {hs.length} of 140 ideologies</span>
                <div className="tags">{hs.slice(0, 4).map((h) => <Link key={h.id} className="tagw" to={`/library/${IDEOLOGY_BY_ID[h.id].slug}`}>{IDEOLOGY_BY_ID[h.id].name}</Link>)}</div>
              </div>
            </Reveal>
          )
        })}
      </div>
    </div>
  )
}
