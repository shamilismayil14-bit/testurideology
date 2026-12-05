import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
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
  const [by, setBy] = useState<'family' | 'spectrum' | 'az'>(sp ? 'spectrum' : 'family')
  const base = IDEOLOGIES.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))
  const fBase = base.filter((i) => !f || i.family === f)
  const list = fBase.filter((i) => !sp || i.spectrum === sp).sort((a, b) => a.name.localeCompare(b.name))
  return (
    <div className="wrap list-page">
      <LibraryTabs />
      <h1 className="display">Political ideologies</h1>
      <p className="lede">{IDEOLOGIES.length} political currents. Each belongs to one of six families (where it comes from) and sits at one place on the spectrum (where it stands today); both are shown on every card.</p>
      <div className="searchbar"><Icon name="search" size={18} /><input placeholder="Search an ideology" value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE) }} aria-label="Search ideologies" /></div>
      <div className="chipbar">
        <button className={!f ? 'chip on' : 'chip'} onClick={() => { setF(''); setN(PAGE) }}>Every family</button>
        {FAMILY_ORDER.map((x) => <button key={x} className={f === x ? 'chip on' : 'chip'} onClick={() => { setF(f === x ? '' : x); setN(PAGE) }}><i style={{ background: FAMILIES[x].colour, outline: x === 'Religious politics' ? '1px solid #bbb' : undefined }} />{x} <small>{base.filter((i) => i.family === x).length}</small></button>)}
      </div>
      <div className="chipbar sub">
        <button className={!sp ? 'chip on' : 'chip'} onClick={() => setSp('')}>All <small>{fBase.length}</small></button>
        {SPECTRA.map((x) => (
          <button key={x} className={sp === x ? 'chip on' : 'chip'} onClick={() => setSp(sp === x ? '' : x)}>
            <i style={{ background: spectrumStyle(x).c }} />{x} <small>{fBase.filter((i) => i.spectrum === x).length}</small>
          </button>
        ))}
      </div>
      <div className="seg lib-by">
        {([['family', 'By family'], ['spectrum', 'By spectrum'], ['az', 'A–Z']] as const).map(([k, label]) => <button key={k} className={by === k ? 'on' : ''} onClick={() => { setBy(k); setN(PAGE) }}>{label}</button>)}
      </div>
      {by === 'az' ? (
        <div className="panel">
          <h2>{sp || 'All ideologies'}{f ? ` · ${f}` : ''}</h2>
          <small className="muted">Showing {Math.min(n, list.length)} of {list.length}</small>
          <div className="itile-grid">{list.slice(0, n).map((i) => <Tile key={i.id} i={i} />)}</div>
          {n < list.length && <button className="btn-ghost more" onClick={() => setN(n + PAGE * 2)}>Show more</button>}
        </div>
      ) : (by === 'family' ? FAMILY_ORDER : SPECTRA).map((g) => {
        const xs = list.filter((i) => (by === 'family' ? i.family : i.spectrum) === g)
        if (!xs.length) return null
        const fam = FAMILIES[g], spc = spectrumStyle(g)
        return (
          <Reveal as="section" key={g} className="panel lib-group" style={{ ['--gc' as string]: by === 'family' ? (fam.colour === '#FFFFFF' ? '#B08D2A' : fam.colour === '#F2C318' ? '#9A7700' : fam.colour) : spc.c }}>
            <div className="lib-group-head">
              <h2>{g}</h2><span className="muted">{xs.length} ideologies</span>
              <p>{by === 'family' ? fam.core : spc.desc}</p>
              {by === 'family' && <div className="lib-mix">{SPECTRA.map((x) => { const k = xs.filter((i) => i.spectrum === x).length; return k ? <span key={x} style={{ flex: k, background: spectrumStyle(x).c }} title={`${x}: ${k}`} /> : null })}</div>}
            </div>
            <div className="itile-grid">{xs.map((i) => <Tile key={i.id} i={i} />)}</div>
          </Reveal>
        )
      })}
    </div>
  )
}

function Tile({ i }: { i: (typeof IDEOLOGIES)[number] }) {
  const s = spectrumStyle(i.spectrum), fam = FAMILIES[i.family]
  return (
    <Link to={`/library/${i.slug}`} className="itile" style={{ background: s.bg, ['--sp' as string]: s.c }} title={describe(i.id)}>
      <span className="itile-tags">
        <span className="pill fam" style={{ background: fam.colour, color: fam.ink, borderColor: fam.colour === '#FFFFFF' ? '#cbbf9a' : fam.colour }}>{i.family}</span>
        <span className="pill">{i.spectrum}</span>
      </span>
      <h3>{i.name}</h3>
      {i.branch && i.branch.replace(/\s*\(.*\)$/, '') !== i.family && <small>{i.branch.replace(/\s*\(.*\)$/, '')}</small>}
      <span className="itile-flag"><Flag id={i.id} h={26} /></span>
    </Link>
  )
}
