import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Profile } from '../lib/types'
import { VALUE_CATS, valuesOf } from '../lib/values'

export const CAT_COLOUR: Record<string, string> = {
  government: '#2D4C86', economy: '#B33A1E', society: '#A23C77', freedom: '#C27A0E', world: '#1C7ED6', nature: '#2B8A3E', method: '#5F3DC4',
}

/** The values a profile holds, grouped by area. */
export default function ValuesBlock({ p, limit = 14 }: { p: Profile; limit?: number }) {
  const all = valuesOf(p)
  const [open, setOpen] = useState(false)
  if (!all.length) return <p className="muted">Answer a longer test to see your values.</p>
  const shown = open ? all : all.slice(0, limit)
  return (
    <>
      <div className="vals stagger-kids">
        {VALUE_CATS.map(([cat, label]) => {
          const xs = shown.filter((x) => x.v.cat === cat)
          if (!xs.length) return null
          return (
            <div key={cat} className="vals-cat" style={{ ['--c' as string]: CAT_COLOUR[cat] }}>
              <small>{label}</small>
              <div>{xs.map(({ v, s }) => <Link key={v.id} to={`/values#${v.id}`} className="vchip" title={v.about}>{v.name}<em>{s}%</em></Link>)}</div>
            </div>
          )
        })}
      </div>
      {all.length > limit && <button className="btn-ghost more" onClick={() => setOpen(!open)}>{open ? 'Show fewer' : `Show all ${all.length} values`}</button>}
    </>
  )
}
