import { Link } from 'react-router-dom'
import type { Entity } from '../lib/entities'
import { ENTITY_BY_KEY } from '../lib/entities'
import { HAS_FLAG, flagUrl } from '../lib/refs'
import { FIGURE_PHOTO, PARTY_LOGO } from '../lib/photos'
import { FAMILIES } from '../lib/content'
import EntityImage from './EntityImage'
import { Flag } from './ui'

export interface Closest { label: string; key: string; sim?: number }

/** The big picture on the right: portrait, flag or logo. */
function BigImage({ e }: { e: Entity }) {
  const id = e.key.slice(2)
  if (e.kind === 'figure' && FIGURE_PHOTO[id]) return <img className="eh-photo" src={FIGURE_PHOTO[id]} alt={e.name} />
  if (e.kind === 'ideology') return <div className="eh-card"><Flag id={e.ideologyId!} h={180} /></div>
  if (e.kind === 'country' && HAS_FLAG(e.iso!)) return <div className="eh-card flag"><img src={flagUrl(e.iso!)} alt={`Flag of ${e.name}`} /></div>
  if (e.kind === 'party' && PARTY_LOGO[id]) return <div className="eh-card"><img src={PARTY_LOGO[id]} alt={`${e.name} logo`} /></div>
  return <div className="eh-card"><EntityImage e={e} size={160} /></div>
}

/** Header of every library page (ideology, figure, country, party): text and nearest matches on the left, picture on the right. */
export default function EntityHero({ e, pills, desc, closest, compare }: {
  e: Entity; pills: string[]; desc: React.ReactNode; closest: Closest[]; compare: string
}) {
  const fam = FAMILIES[e.family]
  // white or very light family colours (religious politics) get a darker accent so pills and panels stay visible
  const light = (c: string) => { const n = parseInt(c.replace('#', ''), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 215 }
  const accent = fam?.colour && !light(fam.colour) ? fam.colour : '#8A6D3B'
  const style = { '--eh': e.colour, '--eh-fam': accent, '--eh-ink': fam?.colour && !light(fam.colour) ? (fam.ink ?? '#fff') : '#fff' } as React.CSSProperties
  return (
    <div className="ehero" style={style}>
      <div className="eh-main">
        <div className="eh-pills">
          {pills.filter(Boolean).map((p, i) => <span key={p} className={i === 0 ? 'eh-pill strong' : 'eh-pill'}>{p}</span>)}
        </div>
        <h1>{e.name}</h1>
        <div className="eh-desc">{desc}</div>
        <div className="eh-close">
          {closest.map((c, i) => {
            const x = ENTITY_BY_KEY[c.key]
            if (!x) return null
            return (
              <Link key={c.label} to={x.url} className={i < 2 ? 'eh-tile tint' : 'eh-tile'}>
                <span className="eh-img"><EntityImage e={x} size={48} /></span>
                <span className="eh-label">{c.label}</span>
                <b>{x.name}</b>
                {c.sim != null && <small>{c.sim}% match</small>}
              </Link>
            )
          })}
        </div>
        <Link className="eh-btn" to={compare}>Compare with…</Link>
      </div>
      <div className="eh-side"><BigImage e={e} /></div>
    </div>
  )
}
