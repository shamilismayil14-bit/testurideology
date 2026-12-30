import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
import { IDEOLOGIES, SPECTRA } from '../lib/scoring'
import { Flag, describe } from '../components/ui'
import Band, { BandSearch, SideFilter } from '../components/Band'
import { spectrumStyle } from '../lib/spectrum'
import { familyStyle } from '../lib/family'

const famColour = (f: string) => familyStyle(f).c

export default function Library() {
  const [params, setParams] = useSearchParams()
  const sp = params.get('sp') ?? '', f = params.get('f') ?? ''
  const set = (k: 'sp' | 'f', v: string) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }) }
  const [q, setQ] = useState('')
  const [by, setBy] = useState<'family' | 'az'>('family')
  const base = IDEOLOGIES.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()))
  const list = base.filter((i) => (!f || i.family === f) && (!sp || i.spectrum === sp)).sort((a, b) => a.name.localeCompare(b.name))
  const groups = by === 'az' ? ['A–Z'] : FAMILY_ORDER
  return (
    <>
      <Band tabs title="Political ideologies" side={<BandSearch value={q} onChange={setQ} placeholder="Search an ideology" />}>
        {IDEOLOGIES.length} political currents, sorted by family, then by place on the spectrum.
      </Band>
      <div className="wrap cat">
        <aside className="cat-side">
          <SideFilter label="Family" all="Every family" value={f} onPick={(v) => set('f', v)} items={FAMILY_ORDER.map((x) => ({ id: x, colour: famColour(x), n: base.filter((i) => i.family === x && (!sp || i.spectrum === sp)).length }))} />
          <SideFilter fold label="Spectrum" all="Whole spectrum" value={sp} onPick={(v) => set('sp', v)} items={SPECTRA.map((x) => ({ id: x, colour: spectrumStyle(x).c, n: base.filter((i) => i.spectrum === x && (!f || i.family === f)).length }))} />
        </aside>
        <div className="cat-main">
          <div className="cat-bar"><span className="muted">{list.length} of {IDEOLOGIES.length}</span>
            <div className="seg">{([['family', 'By family'], ['az', 'A–Z']] as const).map(([k, label]) => <button key={k} className={by === k ? 'on' : ''} aria-pressed={by === k} onClick={() => setBy(k)}>{label}</button>)}</div>
          </div>
          {!list.length && <p className="cat-empty">No ideology matches. Clear the search or a filter to see more.</p>}
          {groups.map((g) => {
            const xs = by === 'az' ? list : list.filter((i) => i.family === g)
            if (!xs.length) return null
            const item = (i: typeof xs[number], sub: string) => (
              <Link key={i.id} to={`/library/${i.slug}`} title={describe(i.id)} style={{ ['--sp' as string]: famColour(i.family) }}>
                <Flag id={i.id} h={24} /><span><b>{i.name}</b>{sub && <small><i />{sub}</small>}</span>
              </Link>
            )
            return (
              <section key={g} className="cat-sec" style={{ ['--gc' as string]: by === 'family' ? famColour(g) : 'var(--deep)' }}>
                <h2>{g} <small>{xs.length}</small></h2>
                <p>{by === 'family' ? `${FAMILIES[g].core}.` : 'Every ideology in alphabetical order.'}</p>
                {by === 'az' ? <div className="cat-list">{xs.map((i) => item(i, i.family))}</div>
                  : SPECTRA.map((s) => { const ys = xs.filter((i) => i.spectrum === s); return ys.length > 0 && <div key={s} className="cat-sub"><h3 title={spectrumStyle(s).desc}>{s}</h3><div className="cat-list">{ys.map((i) => item(i, ''))}</div></div> })}
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
