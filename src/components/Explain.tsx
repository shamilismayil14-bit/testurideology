import { useState, type ReactNode } from 'react'
import UNDERSTAND from '../data/understand.json'
import GLOSSARY from '../data/glossary.json'

const U = UNDERSTAND as Record<string, { about: string; agree: string; disagree: string }>
const G = GLOSSARY as Record<string, string>
// longest terms first so "central government" wins over shorter overlaps
const TERMS = Object.keys(G).sort((a, b) => b.length - a.length)
const RE = new RegExp(`\\b(${TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi')

/** A statement's text with glossary terms underlined; hover or tap a term to see what it means. */
export function Gloss({ text }: { text: string }) {
  const out: ReactNode[] = []
  let last = 0
  const seen = new Set<string>()
  for (const m of text.matchAll(RE)) {
    const key = TERMS.find((t) => t.toLowerCase() === m[0].toLowerCase())!
    if (seen.has(key)) continue
    seen.add(key)
    out.push(text.slice(last, m.index))
    out.push(<Term key={m.index} word={m[0]} def={G[key]} />)
    last = m.index! + m[0].length
  }
  out.push(text.slice(last))
  return <>{out}</>
}

function Term({ word, def }: { word: string; def: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className={'gloss' + (open ? ' open' : '')} tabIndex={0} onClick={(e) => { e.stopPropagation(); setOpen(!open) }} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onBlur={() => setOpen(false)}>
      {word}<span className="gloss-pop" role="tooltip">{def}</span>
    </span>
  )
}

/** "Understand" button: what the statement means, with an example, and what agreeing or disagreeing says. */
export default function Explain({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  const u = U[id]
  if (!u) return null
  return (
    <div className="und">
      <button className={'und-btn' + (open ? ' on' : '')} onClick={() => setOpen(!open)} aria-expanded={open}><span>?</span> Understand</button>
      {open && (
        <div className="und-body">
          <p>{u.about}</p>
          <dl><div><dt className="ok">Agree</dt><dd>{u.agree}</dd></div><div><dt className="no">Disagree</dt><dd>{u.disagree}</dd></div></dl>
        </div>
      )}
    </div>
  )
}
