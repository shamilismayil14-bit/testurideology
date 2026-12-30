import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
import { IDEOLOGIES, SPECTRA } from '../lib/scoring'
import { familyStyle } from '../lib/family'

/** Coloured strips, one per family; the open one says what it stands for and how it spreads over the spectrum. */
export default function FamilyStrips() {
  const [open, setOpen] = useState('Socialism')
  return (
    <div className="strips">
      {FAMILY_ORDER.map((f) => {
        const xs = IDEOLOGIES.filter((i) => i.family === f)
        const sp = SPECTRA.map((s) => [s, xs.filter((i) => i.spectrum === s).length] as const).filter(([, n]) => n)
        return (
          <div key={f} className={'strip' + (open === f ? ' open' : '')} style={{ background: familyStyle(f).c }}>
            <button onClick={() => setOpen(f)} aria-expanded={open === f}><span>{f}</span></button>
            <div className="strip-body" aria-hidden={open !== f}>
              <p>{FAMILIES[f].core}.</p>
              <p className="strip-ex">{xs.slice(0, 5).map((i) => i.name).join(', ')}{xs.length > 5 ? '…' : ''}</p>
              <p className="strip-ex">On the spectrum: {sp.map(([s, n]) => `${s.toLowerCase()} ${n}`).join(', ')}.</p>
              <Link to={`/library?f=${encodeURIComponent(f)}`} tabIndex={open === f ? 0 : -1}>See all {xs.length} →</Link>
            </div>
          </div>
        )
      })}
    </div>
  )
}
