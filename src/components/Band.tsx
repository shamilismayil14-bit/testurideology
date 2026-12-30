import { useState } from 'react'
import type { ReactNode } from 'react'
import { LibraryTabs } from '../pages/Refs'
import Icon from './Icons'

/** The solid green top of a page: title and intro on the left, a search box or other control on the right. */
export default function Band({ title, children, side, tabs }: { title: ReactNode; children?: ReactNode; side?: ReactNode; tabs?: boolean }) {
  return (
    <section className="band">
      <div className="wrap">
        {tabs && <LibraryTabs />}
        <div className="band-in"><div><h1>{title}</h1>{children && <p>{children}</p>}</div>{side}</div>
      </div>
    </section>
  )
}

export function BandSearch({ value, onChange, placeholder }: { value: string; onChange: (s: string) => void; placeholder: string }) {
  return <label className="band-search"><Icon name="search" size={18} /><input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} /></label>
}

/** One list of filters down the side of a catalogue. Picking the active one again clears it. */
export function SideFilter({ label, all, value, onPick, items, fold }: { fold?: boolean; label: string; all: string; value: string; onPick: (v: string) => void; items: { id: string; name?: string; n: number; colour?: string }[] }) {
  const [open, setOpen] = useState(!fold || !!value)
  const total = items.reduce((s, x) => s + x.n, 0)
  return (
    <div className="sf" role="group" aria-label={label}>
      <small>{label}</small>
      <button className={!value ? 'on' : ''} aria-pressed={!value} onClick={() => onPick('')}><span>{all}</span><em>{total}</em></button>
      {(!fold || open) && items.filter((x) => x.n || x.id === value).map((x) => (
        <button key={x.id} className={value === x.id ? 'on' : ''} aria-pressed={value === x.id} onClick={() => onPick(value === x.id ? '' : x.id)}>
          {x.colour && <i style={{ background: x.colour }} />}<span>{x.name ?? x.id}</span><em>{x.n}</em>
        </button>
      ))}
      {fold && <button className="sf-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Filter by place on the spectrum'}</button>}
    </div>
  )
}
