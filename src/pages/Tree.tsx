import { useState } from 'react'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
import { IDEOLOGIES } from '../lib/scoring'
import { IdeologyChip } from '../components/ui'
import type { Ideology } from '../lib/types'

/** Family tree explorer: family → branch → ideologies, built from the "Branch / parent" column. */
export default function Tree() {
  const [open, setOpen] = useState<Record<string, boolean>>({ Socialism: true })
  return (
    <div className="page">
      <h1>Family tree</h1>
      <p className="lede">Six families by descent. Open a family to see its branches; each ideology links to its page.</p>
      <div className="tree">
        {FAMILY_ORDER.map((fam) => {
          const members = IDEOLOGIES.filter((i) => i.family === fam)
          const branches = new Map<string, Ideology[]>()
          for (const m of members) {
            const b = m.branch && m.branch !== fam ? m.branch : fam
            if (!branches.has(b)) branches.set(b, [])
            branches.get(b)!.push(m)
          }
          const f = FAMILIES[fam]
          return (
            <div key={fam} className="tree-fam">
              <button className="tree-head" style={{ borderColor: f.colour }} onClick={() => setOpen((o) => ({ ...o, [fam]: !o[fam] }))} aria-expanded={!!open[fam]}>
                <span className="dot" style={{ background: f.colour }} />
                <b>{fam}</b> <span className="muted">{f.core} · {members.length}</span>
                <span className="caret">{open[fam] ? '−' : '+'}</span>
              </button>
              {open[fam] && (
                <div className="tree-body">
                  {[...branches.entries()].map(([b, list]) => (
                    <div key={b} className="tree-branch">
                      <span className="branch-name">{b === fam ? 'Main line' : b}</span>
                      <div className="chips">{list.map((i) => <IdeologyChip key={i.id} ideology={i} />)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
