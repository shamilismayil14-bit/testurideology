import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SORTER, isResult } from '../lib/flow'
import { IDEOLOGY_BY_ID } from '../lib/scoring'
import { Flag } from '../components/ui'

type Mode = 'default' | 'open' | 'closed'
function Node({ id, depth, mode }: { id: string; depth: number; mode: Mode }) {
  const [isOpen, setOpen] = useState(mode === 'open' ? true : mode === 'closed' ? false : depth < 1)
  const n = SORTER.nodes[id]
  return (
    <li className="qt-node">
      <button className="qt-q" onClick={() => setOpen(!isOpen)} aria-expanded={isOpen}>
        <span className="qt-caret">{isOpen ? '▾' : '▸'}</span> {n.q}
      </button>
      {isOpen && (
        <ul>
          {n.options.map((o) => (
            <li key={o.label} className="qt-opt">
              <span className="qt-label">{o.label}</span>
              {isResult(o.to) ? (
                <Link className="qt-result" to={`/library/${IDEOLOGY_BY_ID[o.to].slug}`}>
                  <Flag id={o.to} h={16} /> {IDEOLOGY_BY_ID[o.to].name}
                </Link>
              ) : (
                <ul><Node id={o.to} depth={depth + 1} mode={mode} /></ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

export default function QuestionTree() {
  const [mode, setMode] = useState<{ m: Mode; v: number }>({ m: 'default', v: 0 })
  const set = (m: Mode) => setMode((x) => ({ m, v: x.v + 1 }))
  const count = Object.keys(SORTER.nodes).length
  return (
    <div className="page">
      <h1>Question tree</h1>
      <p className="lede">
        Every question of the ideology test and where each answer leads: {count} questions, {Object.keys(IDEOLOGY_BY_ID).length} results.
        Click a question to open it.
      </p>
      <div className="row">
        <button className="btn" onClick={() => set('open')}>Open everything</button>
        <button className="btn" onClick={() => set('closed')}>Close everything</button>
        <Link className="btn primary" to="/test/ideology">Take the test</Link>
      </div>
      <ul className="qtree" key={mode.v}>
        <Node id={SORTER.root} depth={0} mode={mode.m} />
      </ul>
    </div>
  )
}
