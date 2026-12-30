import { useState } from 'react'
import { GROUPS } from '../lib/groups'
import { AXIS_BY_ID } from '../lib/scoring'
import { GROUP_NAME, THEME_AXES } from '../result/util'
import { AXIS_STYLE, AxisIcon } from './ui'

const POS_COLOURS = ['#5B3A1E', '#2D4C86', '#8B0D1A', '#13302A']

/** Pick any of the 28 axes and see its poles at full size, with the question it answers. */
export default function AxisExplorer() {
  const [id, setId] = useState('3')
  const a = AXIS_BY_ID[id], st = AXIS_STYLE[id]
  const sides = a.poles ? a.poles.map((p, k) => ({ p, c: (k === 0 ? st?.colour : st?.colour2) ?? '#13302A' })) : a.positions!.map((p, k) => ({ p, c: POS_COLOURS[k % 4] }))
  return (
    <div className="axx">
      <div className="axx-panel" key={id} aria-live="polite">
        {sides.map((s, k) => (
          <div key={s.p} style={{ background: `color-mix(in srgb, ${s.c} 72%, #10130f)` }} className={k ? 'r' : 'l'}>
            {a.poles && <AxisIcon id={id} side={k as 0 | 1} size={44} />}
            <b>{s.p.replace(/\//g, "/\u200b")}</b>
          </div>
        ))}
      </div>
      <p className="axx-q"><b>{a.name}.</b> {a.ladder.question} <span className="muted">Measured with {a.statements.length} statements.</span></p>
      <div className="axx-list">
        {GROUPS.map((g) => (
          <div key={g.id}>
            <small>{GROUP_NAME[g.id]}</small>
            {THEME_AXES[g.id].map((x) => (
              <button key={x} className={x === id ? 'on' : ''} aria-pressed={x === id} onClick={() => setId(x)}>
                <AxisIcon id={x} size={22} /><span><b>{AXIS_BY_ID[x].name}</b><em>{AXIS_BY_ID[x].poles?.join(' or ') ?? AXIS_BY_ID[x].positions!.join(', ')}</em></span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
