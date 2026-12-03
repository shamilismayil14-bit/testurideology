import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AXES, AXIS_BY_ID, scoreAxis } from '../lib/scoring'
import { encodeAnswers, store } from '../lib/codec'
import { ANSWERS } from '../lib/content'
import type { AnswerSet, Statement } from '../lib/types'

type Mode = 'short' | 'medium' | 'long'
type Item =
  | { type: 'ladder'; axisId: string }
  | { type: 'statement'; axisId: string; s: Statement }
  | { type: 'basis' }
  | { type: 'party' }

const BASIS_IDS = ['2b.R1', '2b.R2', '2b.R3', '2b.R4', '2b.R5', '2b.R6', '2b.R7']

/** The questions for a mode. The basis question is only asked when rulers are not chosen by the people. */
function itemsFor(mode: Mode, a: AnswerSet): Item[] {
  const out: Item[] = []
  for (const ax of AXES) {
    if (mode === 'short') {
      // one plain statement per axis (the most definitive one); position axes keep their single choice question
      if (ax.kind === 'position') out.push({ type: 'ladder', axisId: ax.id })
      else for (const id of ax.short ?? []) out.push({ type: 'statement', axisId: ax.id, s: ax.statements.find((s) => s.id === id)! })
      if (ax.id === '2b') {
        const sel = scoreAxis(ax, a).score
        if (sel != null && sel < 0.5) out.push({ type: 'basis' })
      }
      if (ax.id === '2c') out.push({ type: 'party' })
      continue
    }
    const ids = mode === 'long' ? ax.statements.map((s) => s.id) : ax.medium
    for (const id of ids) {
      if (mode === 'medium' && BASIS_IDS.includes(id)) continue
      out.push({ type: 'statement', axisId: ax.id, s: ax.statements.find((s) => s.id === id)! })
    }
    if (mode === 'medium' && ax.id === '2b') {
      const sel = scoreAxis(ax, a).score
      if (sel != null && sel < 0.5) out.push({ type: 'basis' })
    }
  }
  return out
}

interface Saved { answers: AnswerSet; idx: number; skipped: string[] }

export default function AxesTest() {
  const param = useParams().mode ?? 'short'
  const mode = (['short', 'medium', 'long'].includes(param) ? param : 'short') as Mode
  const key = `tui.axes.${mode}`
  const [st, setSt] = useState<Saved>(() => store.get<Saved>(key) ?? { answers: { statements: {}, ladder: {} }, idx: 0, skipped: [] })
  const items = useMemo(() => itemsFor(mode, st.answers), [mode, st.answers])
  const nav = useNavigate()
  useEffect(() => { store.set(key, st) }, [key, st])

  const finish = (answers: AnswerSet) => {
    store.del(key)
    nav(`/result/axes?m=${mode}&a=${encodeAnswers(answers)}`)
  }
  const advance = (answers: AnswerSet, skippedId?: string) => {
    const next = itemsFor(mode, answers)
    const idx = st.idx + 1
    const skipped = skippedId ? [...new Set([...st.skipped, skippedId])] : st.skipped
    if (idx >= next.length) return finish(answers)
    setSt({ answers, idx, skipped })
  }
  const item = items[Math.min(st.idx, items.length - 1)]

  const answerStatement = (id: string, v: number | null) => {
    const s = { ...st.answers.statements }
    if (v === null) delete s[id]
    else s[id] = v
    advance({ ...st.answers, statements: s }, v === null ? id : undefined)
  }
  const answerLadder = (axisId: string, v: number | string) => advance({ ...st.answers, ladder: { ...st.answers.ladder, [axisId]: v } })
  const answerBasis = (sid: string | null) => {
    const s = { ...st.answers.statements }
    for (const b of BASIS_IDS) s[b] = b === sid ? 2 : -2
    advance({ ...st.answers, statements: s })
  }
  const answerParty = (vals: Record<string, number>) => advance({ ...st.answers, statements: { ...st.answers.statements, ...vals } })
  const back = () => setSt((x) => ({ ...x, idx: Math.max(0, x.idx - 1) }))

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!item) return
      if (e.key === 'Backspace') return back()
      const n = Number(e.key)
      if (Number.isNaN(n)) return
      if (item.type === 'statement') {
        if (n >= 1 && n <= 5) answerStatement(item.s.id, ANSWERS[n - 1].value)
        if (n === 0) answerStatement(item.s.id, null)
      } else if (item.type === 'ladder') {
        const o = AXIS_BY_ID[item.axisId].ladder.options[n - 1]
        if (o) answerLadder(item.axisId, o.value)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (!item) return null
  const ax = 'axisId' in item ? AXIS_BY_ID[item.axisId] : AXIS_BY_ID['2b']
  const pct = Math.round((st.idx / items.length) * 100)
  return (
    <div className="page runner">
      <div className="runner-top">
        <span className="stage">{item.type === 'party' ? AXIS_BY_ID['2c'].name : ax.name}</span>
        <span className="count">{st.idx + 1} / {items.length}</span>
      </div>
      <div className="progress"><div style={{ width: `${pct}%` }} /></div>

      {item.type === 'statement' && (
        <>
          <h2 className="question statement">{item.s.text}</h2>
          <div className="options likert">
            {ANSWERS.map((a, i) => (
              <button key={a.value} className={`opt v${a.value} ${st.answers.statements[item.s.id] === a.value ? 'sel' : ''}`} onClick={() => answerStatement(item.s.id, a.value)}>
                <kbd>{i + 1}</kbd> {a.label}
              </button>
            ))}
            <button className="opt dk" onClick={() => answerStatement(item.s.id, null)}><kbd>0</kbd> Don't know</button>
          </div>
        </>
      )}
      {item.type === 'ladder' && (
        <>
          <h2 className="question">{ax.ladder.question}</h2>
          <div className="options">
            {ax.ladder.options.map((o, i) => (
              <button key={o.label} className={`opt ${st.answers.ladder[ax.id] === o.value ? 'sel' : ''}`} onClick={() => answerLadder(ax.id, o.value)}>
                <kbd>{i + 1}</kbd> {o.label}
              </button>
            ))}
          </div>
        </>
      )}
      {item.type === 'basis' && (
        <>
          <h2 className="question">{AXIS_BY_ID['2b'].basisQuestion!.question}</h2>
          <div className="options">
            {AXIS_BY_ID['2b'].basisQuestion!.options.map((o, i) => (
              <button key={o.label} className="opt" onClick={() => answerBasis(o.statement)}><kbd>{i + 1}</kbd> {o.label}</button>
            ))}
          </div>
        </>
      )}
      {item.type === 'party' && (
        <>
          <h2 className="question">{AXIS_BY_ID['2c'].partyQuestion!.question}</h2>
          <div className="options">
            {AXIS_BY_ID['2c'].partyQuestion!.options.map((o, i) => (
              <button key={o.label} className="opt" onClick={() => answerParty(o.answers)}><kbd>{i + 1}</kbd> {o.label}</button>
            ))}
          </div>
        </>
      )}
      <div className="runner-foot">
        <button className="link" disabled={st.idx === 0} onClick={back}>← Back</button>
        {st.idx > 0 && <button className="link" onClick={() => setSt({ answers: { statements: {}, ladder: {} }, idx: 0, skipped: [] })}>Start over</button>}
        {st.idx > 5 && <button className="link" onClick={() => finish(st.answers)}>See results now</button>}
      </div>
      <p className="hint">Keys: 1–5 to answer{item.type === 'statement' ? ', 0 for don’t know' : ''}, Backspace to go back. Your progress is saved in this browser.</p>
    </div>
  )
}
