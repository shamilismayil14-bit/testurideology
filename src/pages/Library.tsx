import { useState } from 'react'
import { FAMILY_ORDER } from '../lib/content'
import { IDEOLOGIES, SPECTRA } from '../lib/scoring'
import { FamilyChip, IdeologyChip } from '../components/ui'
import { LibraryTabs } from './Refs'

export default function Library() {
  const [f, setF] = useState('')
  const [q, setQ] = useState('')
  const [sp, setSp] = useState('')
  const list = IDEOLOGIES.filter((i) => (!f || i.family === f) && (!sp || i.spectrum === sp) && i.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="page">
      <LibraryTabs />
      <h1>Ideologies</h1>
      <p className="lede">{IDEOLOGIES.length} ideologies in six families, each also placed on the spectrum (radical left to far right, plus Third Position, libertarian and anarchist). Each page shows how it answers the axes, the regime it favours, and who represents it today.</p>
      <div className="filters">
        <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search ideologies" />
        <button className={!f ? 'fbtn on' : 'fbtn'} onClick={() => setF('')}>All</button>
        {FAMILY_ORDER.map((x) => (
          <button key={x} className={f === x ? 'fbtn on' : 'fbtn'} onClick={() => setF(x)}>{x}</button>
        ))}
      </div>
      <div className="filters">
        <button className={!sp ? 'fbtn on' : 'fbtn'} onClick={() => setSp('')}>Whole spectrum</button>
        {SPECTRA.map((x) => <button key={x} className={sp === x ? 'fbtn on' : 'fbtn'} onClick={() => setSp(x)}>{x}</button>)}
      </div>
      {FAMILY_ORDER.filter((x) => !f || x === f).map((fam) => {
        const items = list.filter((i) => i.family === fam)
        if (!items.length) return null
        return (
          <section key={fam}>
            <h2><FamilyChip family={fam} /></h2>
            <div className="chips">{items.map((i) => <IdeologyChip key={i.id} ideology={i} />)}</div>
          </section>
        )
      })}
    </div>
  )
}
