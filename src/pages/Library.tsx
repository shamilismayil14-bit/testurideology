import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FAMILY_ORDER } from '../lib/content'
import { IDEOLOGIES, SPECTRA } from '../lib/scoring'
import { Flag, describe } from '../components/ui'
import Icon from '../components/Icons'
import { Reveal } from '../components/Motion'
import { spectrumStyle } from '../lib/spectrum'
import { LibraryTabs } from './Refs'

const PAGE = 24

export default function Library() {
  const [params, setParams] = useSearchParams()
  const sp = params.get('sp') ?? ''
  const setSp = (x: string) => { setParams(x ? { sp: x } : {}); setN(PAGE) }
  const [f, setF] = useState('')
  const [q, setQ] = useState('')
  const [n, setN] = useState(PAGE)
  const base = IDEOLOGIES.filter((i) => (!f || i.family === f) && i.name.toLowerCase().includes(q.toLowerCase()))
  const list = base.filter((i) => !sp || i.spectrum === sp).sort((a, b) => a.name.localeCompare(b.name))
  return (
    <div className="wrap list-page">
      <LibraryTabs />
      <h1 className="display">Political ideologies</h1>
      <p className="lede">{IDEOLOGIES.length} political currents in six families, each placed on the spectrum and scored on all 221 statements.</p>
      <div className="searchbar"><Icon name="search" size={18} /><input placeholder="Search an ideology" value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE) }} aria-label="Search ideologies" /></div>
      <div className="chipbar">
        <button className={!sp ? 'chip on' : 'chip'} onClick={() => setSp('')}>All <small>{base.length}</small></button>
        {SPECTRA.map((x) => (
          <button key={x} className={sp === x ? 'chip on' : 'chip'} onClick={() => setSp(sp === x ? '' : x)}>
            <i style={{ background: spectrumStyle(x).c }} />{x} <small>{base.filter((i) => i.spectrum === x).length}</small>
          </button>
        ))}
      </div>
      <div className="chipbar sub">
        <button className={!f ? 'chip on' : 'chip'} onClick={() => { setF(''); setN(PAGE) }}>Every family</button>
        {FAMILY_ORDER.map((x) => <button key={x} className={f === x ? 'chip on' : 'chip'} onClick={() => { setF(f === x ? '' : x); setN(PAGE) }}>{x}</button>)}
      </div>
      <div className="panel">
        <h2>{sp || 'All ideologies'}{f ? ` · ${f}` : ''}</h2>
        <small className="muted">Showing {Math.min(n, list.length)} of {list.length}</small>
        <div className="itile-grid">
          {list.slice(0, n).map((i) => {
            const s = spectrumStyle(i.spectrum)
            return (
              <Reveal key={i.id} className="itile-wrap">
                <Link to={`/library/${i.slug}`} className="itile" style={{ background: s.bg, ['--sp' as string]: s.c }} title={describe(i.id)}>
                  <span className="pill">{i.spectrum}</span>
                  <h3>{i.name}</h3>
                  <small>{i.family}</small>
                  <span className="itile-flag"><Flag id={i.id} h={26} /></span>
                </Link>
              </Reveal>
            )
          })}
        </div>
        {n < list.length && <button className="btn-ghost more" onClick={() => setN(n + PAGE * 2)}>Show more</button>}
      </div>
    </div>
  )
}
