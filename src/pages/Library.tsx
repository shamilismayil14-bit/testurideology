import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
import { IDEOLOGIES, SPECTRA } from '../lib/scoring'
import { Flag, describe } from '../components/ui'
import Band, { BandSearch, SideFilter } from '../components/Band'
import { spectrumStyle } from '../lib/spectrum'

const famColour = (f: string) => { const c = FAMILIES[f].colour; return c === '#FFFFFF' ? '#B08D2A' : c === '#F2C318' ? '#C79A00' : c }

export default function Library() {
  const [params, setParams] = useSearchParams()
  const sp = params.get('sp') ?? '', f = params.get('f') ?? ''
  const set = (k: 'sp' | 'f', v: string) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }) }
  const [q, setQ] = useState('')
  const [byState, setBy] = useState<'family' | 'spectrum' | 'az'>()
  const by = byState ?? (sp && !f ? 'spectrum' : 'family')
  const base = IDEOLOGIES.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()))
  const list = base.filter((i) => (!f || i.family === f) && (!sp || i.spectrum === sp)).sort((a, b) => a.name.localeCompare(b.name))
  const groups = by === 'az' ? ['A–Z'] : by === 'family' ? FAMILY_ORDER : SPECTRA
  return (
    <>
      <Band tabs title="Political ideologies" side={<BandSearch value={q} onChange={setQ} placeholder="Search an ideology" />}>
        {IDEOLOGIES.length} political currents, each with a family (where it comes from) and a place on the spectrum (where it stands).
      </Band>
      <div className="wrap cat">
        <aside className="cat-side">
          <SideFilter label="Family" all="Every family" value={f} onPick={(v) => set('f', v)} items={FAMILY_ORDER.map((x) => ({ id: x, colour: famColour(x), n: base.filter((i) => i.family === x && (!sp || i.spectrum === sp)).length }))} />
          <SideFilter label="Spectrum" all="Whole spectrum" value={sp} onPick={(v) => set('sp', v)} items={SPECTRA.map((x) => ({ id: x, colour: spectrumStyle(x).c, n: base.filter((i) => i.spectrum === x && (!f || i.family === f)).length }))} />
        </aside>
        <div className="cat-main">
          <div className="cat-bar"><span className="muted">{list.length} of {IDEOLOGIES.length}</span>
            <div className="seg">{([['family', 'By family'], ['spectrum', 'By spectrum'], ['az', 'A–Z']] as const).map(([k, label]) => <button key={k} className={by === k ? 'on' : ''} aria-pressed={by === k} onClick={() => setBy(k)}>{label}</button>)}</div>
          </div>
          {!list.length && <p className="cat-empty">No ideology matches. Clear the search or a filter to see more.</p>}
          {groups.map((g) => {
            const xs = by === 'az' ? list : list.filter((i) => (by === 'family' ? i.family : i.spectrum) === g)
            if (!xs.length) return null
            return (
              <section key={g} className="cat-sec" style={{ ['--gc' as string]: by === 'family' ? famColour(g) : by === 'spectrum' ? spectrumStyle(g).c : 'var(--deep)' }}>
                <h2>{g} <small>{xs.length}</small></h2>
                <p>{by === 'family' ? `${FAMILIES[g].core}.` : by === 'spectrum' ? spectrumStyle(g).desc : 'Every ideology in alphabetical order.'}</p>
                <div className="cat-list">
                  {xs.map((i) => (
                    <Link key={i.id} to={`/library/${i.slug}`} title={describe(i.id)} style={{ ['--sp' as string]: by === 'spectrum' ? famColour(i.family) : spectrumStyle(i.spectrum).c }}>
                      <Flag id={i.id} h={24} /><span><b>{i.name}</b><small><i />{by === 'spectrum' ? i.family : i.spectrum}</small></span>
                    </Link>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
