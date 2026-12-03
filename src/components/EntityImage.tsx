import type { Entity } from '../lib/entities'
import { HAS_FLAG, flagUrl } from '../lib/refs'
import { inkFor } from '../lib/content'
import { Flag } from './ui'
import { FIGURE_PHOTO, PARTY_LOGO } from '../lib/photos'

/** Picture for any entity: ideology flag, country flag, party badge, or a figure's monogram badge. */
export default function EntityImage({ e, size = 40 }: { e: Entity; size?: number }) {
  if (e.kind === 'ideology') return <Flag id={e.ideologyId!} h={Math.round(size * 0.7)} />
  if (e.kind === 'country')
    return HAS_FLAG(e.iso!) ? <img className="cflag" style={{ width: size, height: size * 0.75 }} src={flagUrl(e.iso!)} alt="" loading="lazy" /> : <span className="cflag cflag-none" />
  const id = e.key.slice(2)
  if (e.kind === 'party' && PARTY_LOGO[id])
    return <img className="plogo" src={PARTY_LOGO[id]} alt="" style={{ width: size, height: size }} loading="lazy" />
  if (e.kind === 'figure' && FIGURE_PHOTO[id])
    return <img className="avatar photo" src={FIGURE_PHOTO[id]} alt="" style={{ width: size, height: size }} loading="lazy" />
  if (e.kind === 'party')
    return (
      <span className="pbadge" style={{ background: e.colour, color: inkFor(e.colour), minWidth: size, height: size * 0.75, fontSize: size * 0.28 }}>
        {e.short}
        {HAS_FLAG(e.iso!) && <img src={flagUrl(e.iso!)} alt="" loading="lazy" />}
      </span>
    )
  const initials = e.name.split(' ').filter((w) => /^[A-ZÀ-Ž]/.test(w)).slice(0, 2).map((w) => w[0]).join('')
  return (
    <span className="avatar" style={{ background: e.colour, width: size, height: size }}>
      <Flag id={e.ideologyId!} h={18} />
      <i style={{ fontSize: size * 0.32 }}>{initials}</i>
    </span>
  )
}
