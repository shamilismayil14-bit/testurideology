import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
import { IDEOLOGIES } from '../lib/scoring'
import { SPECTRUM_STYLES } from '../lib/spectrum'

/** Coloured strips, one per family or place on the spectrum; the open one says what it stands for. */
export default function FamilyStrips() {
  const [view, setView] = useState<'family' | 'spectrum'>('family')
  const [open, setOpen] = useState('Socialism')
  const dark = (c: string) => (c === '#FFFFFF' ? '#8A6A1F' : c === '#F2C318' ? '#8F6E00' : c)
  const items = view === 'family'
    ? FAMILY_ORDER.map((f) => ({ id: f, c: dark(FAMILIES[f].colour), text: `${FAMILIES[f].core}.`, xs: IDEOLOGIES.filter((i) => i.family === f), to: `/library?f=${encodeURIComponent(f)}` }))
    : SPECTRUM_STYLES.map((s) => ({ id: s.name, c: s.c, text: s.desc, xs: IDEOLOGIES.filter((i) => i.spectrum === s.name), to: `/library?sp=${encodeURIComponent(s.name)}` }))
  const pick = (v: 'family' | 'spectrum') => { setView(v); setOpen(v === 'family' ? 'Socialism' : 'Radical left') }
  return (
    <>
      <div className="seg">{(['family', 'spectrum'] as const).map((k) => <button key={k} className={view === k ? 'on' : ''} aria-pressed={view === k} onClick={() => pick(k)}>{k === 'family' ? 'Families' : 'Spectrum'}</button>)}</div>
      <div className="strips">
        {items.map((x) => (
          <div key={x.id} className={'strip' + (open === x.id ? ' open' : '')} style={{ background: x.c }}>
            <button onClick={() => setOpen(x.id)} aria-expanded={open === x.id}><span>{x.id}</span></button>
            <div className="strip-body" aria-hidden={open !== x.id}>
              <p>{x.text}</p>
              <p className="strip-ex">{x.xs.slice(0, 5).map((i) => i.name).join(', ')}{x.xs.length > 5 ? '…' : ''}</p>
              <Link to={x.to} tabIndex={open === x.id ? 0 : -1}>See all {x.xs.length} →</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
