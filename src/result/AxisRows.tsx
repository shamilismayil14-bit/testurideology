import type { Profile } from '../lib/types'
import { AXIS_BY_ID } from '../lib/scoring'
import { AXIS_STYLE, AxisIcon } from '../components/ui'
import { THEME_AXES } from './util'
import { GROUPS } from '../lib/groups'

export const AXIS_ORDER = GROUPS.flatMap((g) => THEME_AXES[g.id])

/** Where a profile stands on a two-sided axis: which side, how far (50-100 %) and its colour. */
export function axisSide(p: Profile, id: string) {
  const s = p.axes[id]?.score
  if (s == null || AXIS_BY_ID[id].kind !== 'two-pole') return null
  const a = Math.round(((s + 2) / 4) * 100), side: 0 | 1 = a >= 50 ? 0 : 1, pct = side === 0 ? a : 100 - a
  return { side, pct, even: pct < 53, colour: (side === 0 ? AXIS_STYLE[id]?.colour : AXIS_STYLE[id]?.colour2) ?? '#666' }
}

/** One line per axis: name, both ends, a bar that grows from the middle, and the percentage. */
export default function AxisRows({ p }: { p: Profile }) {
  return (
    <div className="xr">
      {AXIS_ORDER.map((id, k) => {
        const ax = AXIS_BY_ID[id], st = AXIS_STYLE[id], delay = { animationDelay: `${Math.min(k, 16) * 0.035}s` }
        if (ax.kind === 'position') {
          const pos = p.axes[id]?.position
          return (
            <div key={id} className="xr-row steps"><b>{ax.name}</b>
              <div className="xr-steps">{ax.positions!.map((x) => <span key={x} className={x === pos ? 'on' : ''} style={{ ['--c' as string]: st?.colour }}>{x}</span>)}</div>
            </div>
          )
        }
        const l = axisSide(p, id)
        const w = l && !l.even ? l.pct - 50 : 0
        const won = (k2: 0 | 1) => l && !l.even && l.side === k2
        return (
          <div key={id} className={'xr-row' + (l ? '' : ' none')}>
            <b>{ax.name}</b>
            <span className={'l' + (won(0) ? ' won' : '')}>{ax.poles![0]} <AxisIcon id={id} side={0} size={24} /></span>
            <i className="xr-bar">{l && <em className={l.side === 0 ? 'left' : ''} style={{ width: `${w}%`, background: l.colour, [l.side === 0 ? 'right' : 'left']: '50%', ...delay }} />}</i>
            <span className={'r' + (won(1) ? ' won' : '')}><AxisIcon id={id} side={1} size={24} /> {ax.poles![1]}</span>
            <strong>{!l ? 'Not answered' : l.even ? 'Balanced' : `${l.pct}%`}</strong>
          </div>
        )
      })}
    </div>
  )
}
