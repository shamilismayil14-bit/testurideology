import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SORTER, isResult } from '../lib/flow'
import { IDEOLOGY_BY_ID } from '../lib/scoring'
import { Flag } from '../components/ui'
import EXPLAIN from '../data/explain.json'
const EX = EXPLAIN as Record<string, { about: string; opts: string[] }>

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

/** Step-by-step explorer: one question at a time, every answer as a card showing where it leads. */
function Explorer() {
  const [trail, setTrail] = useState<{ node: string; choice?: number }[]>([{ node: SORTER.root }])
  const cur = trail[trail.length - 1].node
  const n = SORTER.nodes[cur]
  const go = (i: number, to: string) => setTrail([...trail.slice(0, -1), { node: cur, choice: i }, { node: to }])
  // how many results lie under a node (to show the size of each branch)
  const count = (id: string, seen = new Set<string>()): number => {
    if (seen.has(id)) return 0
    seen.add(id)
    return SORTER.nodes[id].options.reduce((a, o) => a + (isResult(o.to) ? 1 : count(o.to, seen)), 0)
  }
  return (
    <div className="qx">
      <ol className="qx-trail">
        {trail.slice(0, -1).map((t, k) => (
          <li key={k}><button className="link" onClick={() => setTrail(trail.slice(0, k + 1).map((x, j) => (j === k ? { node: x.node } : x)))}>
            {SORTER.nodes[t.node].q}</button> <b>{SORTER.nodes[t.node].options[t.choice!].label}</b></li>
        ))}
      </ol>
      <div className="qx-q">
        <span className="qx-step">Question {trail.length}</span>
        <h2>{n.q}</h2>
        <p className="small">{EX[cur]?.about ?? n.help}</p>
      </div>
      <div className="qx-opts">
        {n.options.map((o, i) => isResult(o.to) ? (
          <Link key={o.label} className="qx-opt qx-res" to={`/library/${IDEOLOGY_BY_ID[o.to].slug}`} style={{ borderColor: IDEOLOGY_BY_ID[o.to].colour }}>
            <span className="qx-ans">{o.label}</span>
            {EX[cur]?.opts[i] && <span className="qx-why">{EX[cur].opts[i]}</span>}
            <span className="qx-to"><Flag id={o.to} h={22} /> {IDEOLOGY_BY_ID[o.to].name}</span>
          </Link>
        ) : (
          <button key={o.label} className="qx-opt" onClick={() => go(i, o.to)}>
            <span className="qx-ans">{o.label}</span>
            {EX[cur]?.opts[i] && <span className="qx-why">{EX[cur].opts[i]}</span>}
            <span className="qx-to">→ {SORTER.nodes[o.to].q} <small>({count(o.to)} results)</small></span>
          </button>
        ))}
      </div>
      {trail.length > 1 && <button className="btn" onClick={() => setTrail([{ node: SORTER.root }])}>Back to the start</button>}
    </div>
  )
}

export default function QuestionTree() {
  const [view, setView] = useState<'explore' | 'outline'>('explore')
  const [mode, setMode] = useState<{ m: Mode; v: number }>({ m: 'default', v: 0 })
  const set = (m: Mode) => setMode((x) => ({ m, v: x.v + 1 }))
  const count = Object.keys(SORTER.nodes).length
  return (
    <div className="page">
      <h1>Question tree</h1>
      <p className="lede">
        Every question of the ideology test and where each answer leads: {count} questions, {Object.keys(IDEOLOGY_BY_ID).length} results.
        Go through it step by step, or open the whole tree.
      </p>
      <div className="tabs">
        <a className={view === 'explore' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); setView('explore') }}>Step by step</a>
        <a className={view === 'outline' ? 'active' : ''} href="#" onClick={(e) => { e.preventDefault(); setView('outline') }}>Whole tree</a>
      </div>
      {view === 'explore' ? <Explorer /> : <>
      <div className="row">
        <button className="btn" onClick={() => set('open')}>Open everything</button>
        <button className="btn" onClick={() => set('closed')}>Close everything</button>
        <Link className="btn primary" to="/test/ideology">Take the test</Link>
      </div>
      <ul className="qtree" key={mode.v}>
        <Node id={SORTER.root} depth={0} mode={mode.m} />
      </ul>
      </>}
    </div>
  )
}
