import { useEffect, useMemo, useState } from 'react'
import type { AnswerSet } from '../lib/types'
import { AXIS_BY_ID } from '../lib/scoring'
import { GROUPS } from '../lib/groups'
import { AxisIcon } from '../components/ui'
import { GROUP_NAME, THEME_AXES } from './util'
import Explain, { Gloss } from '../components/Explain'
import { answerWord } from '../components/AnswerSlider'

type Item = { kind: 'st'; axis: string; id: string; text: string } | { kind: 'ladder'; axis: string }
const OPTS: [number, string, string][] = [[2, 'Strongly agree', '✓'], [1, 'Agree', '✓'], [0, 'Neutral or it depends', '–'], [-1, 'Disagree', '✕'], [-2, 'Strongly disagree', '✕']]

/** Change answers theme by theme without retaking the test; Save gives the new result. */
export default function EditAnswers({ aset, mode, onClose, onSave }: { aset: AnswerSet; mode: string; onClose: () => void; onSave: (a: AnswerSet) => void }) {
  const [a, setA] = useState<AnswerSet>(() => ({ statements: { ...aset.statements }, ladder: { ...aset.ladder } }))
  const [theme, setTheme] = useState(GROUPS[0].id)
  const [k, setK] = useState(0)
  const items = useMemo(() => {
    const m: Record<string, Item[]> = {}
    for (const g of GROUPS) {
      m[g.id] = THEME_AXES[g.id].flatMap((axId) => {
        const ax = AXIS_BY_ID[axId]
        const asked = new Set(mode === 'long' ? ax.statements.map((s) => s.id) : mode === 'medium' ? ax.medium : ax.short ?? [])
        const sts: Item[] = ax.statements.filter((s) => asked.has(s.id) || aset.statements[s.id] !== undefined).map((s) => ({ kind: 'st', axis: axId, id: s.id, text: s.text }))
        const lad: Item[] = aset.ladder[axId] !== undefined || (mode === 'short' && ax.kind === 'position') ? [{ kind: 'ladder', axis: axId }] : []
        return [...lad, ...sts]
      })
    }
    return m
  }, [aset, mode])
  const list = items[theme], it = list[Math.min(k, list.length - 1)]
  const changes = Object.keys({ ...a.statements, ...aset.statements }).filter((id) => a.statements[id] !== aset.statements[id]).length
    + Object.keys({ ...a.ladder, ...aset.ladder }).filter((id) => a.ladder[id] !== aset.ladder[id]).length
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h); document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = '' }
  }, [onClose])
  const go = (d: number) => {
    const n = k + d
    if (n >= 0 && n < list.length) return setK(n)
    const gi = GROUPS.findIndex((g) => g.id === theme) + (d > 0 ? 1 : -1)
    if (gi < 0 || gi >= GROUPS.length) return
    const next = GROUPS[gi].id
    setTheme(next); setK(d > 0 ? 0 : items[next].length - 1)
  }
  const pick = (fn: () => void) => { fn(); setTimeout(() => go(1), 180) }
  const ax = it ? AXIS_BY_ID[it.axis] : null
  return (
    <div className="ea-back" onClick={onClose}>
      <div className="ea" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Edit answers">
        <div className="ea-head">
          <h2>Edit answers</h2>
          <span className="muted">{changes ? `${changes} change${changes > 1 ? 's' : ''}` : 'No changes'}</span>
          <button className="btn-dark" disabled={!changes} onClick={() => onSave(a)}>Save answers</button>
          <button className="ea-x" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="ea-body">
          <div className="ea-themes">
            {GROUPS.map((g) => {
              const n = items[g.id].length
              const changed = items[g.id].some((x) => x.kind === 'st' ? a.statements[x.id] !== aset.statements[x.id] : a.ladder[x.axis] !== aset.ladder[x.axis])
              return (
                <button key={g.id} className={theme === g.id ? 'on' : ''} style={{ ['--c' as string]: g.colours[0] }} onClick={() => { setTheme(g.id); setK(0) }} disabled={!n}>
                  <AxisIcon id={g.icons[0][0]} side={g.icons[0][1]} size={26} /> {GROUP_NAME[g.id]}{changed && <i className="ea-dot" />}
                </button>
              )
            })}
          </div>
          {it && ax ? (
            <div className="ea-card" key={`${theme}${k}`}>
              <div className="ea-tags"><span className="ea-axis"><AxisIcon id={ax.id} size={26} /> {ax.name}</span><span className="ea-n">{String(k + 1).padStart(2, '0')}</span></div>
              {it.kind === 'st' ? (
                <>
                  <h3><Gloss text={it.text} /></h3>
                  <Explain id={it.id} />
                  {a.statements[it.id] !== undefined && !Number.isInteger(a.statements[it.id]) && <p className="small muted">Your slider answer: {answerWord(Math.round((a.statements[it.id] + 2) * 25))} · {Math.round((a.statements[it.id] + 2) * 25)}%. Pick an option to replace it.</p>}
                  <div className="ea-opts">
                    {OPTS.map(([v, label, mark]) => (
                      <button key={v} className={'ea-opt v' + v + (a.statements[it.id] === v ? ' sel' : '')} onClick={() => pick(() => setA((x) => ({ ...x, statements: { ...x.statements, [it.id]: v } })))}>
                        <span className="ea-mark">{mark}</span>{label}<i />
                      </button>
                    ))}
                    <button className={'ea-opt dk' + (a.statements[it.id] === undefined ? ' sel' : '')} onClick={() => pick(() => setA((x) => { const s = { ...x.statements }; delete s[it.id]; return { ...x, statements: s } }))}><span className="ea-mark">?</span>Don't know<i /></button>
                  </div>
                </>
              ) : (
                <>
                  <h3>{ax.ladder.question}</h3>
                  <div className="ea-opts">
                    {ax.ladder.options.map((o) => (
                      <button key={o.label} className={'ea-opt' + (a.ladder[ax.id] === o.value ? ' sel' : '')} onClick={() => pick(() => setA((x) => ({ ...x, ladder: { ...x.ladder, [ax.id]: o.value } })))}><span className="ea-mark">•</span>{o.label}<i /></button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : <p className="muted">No questions on this theme in the {mode} test.</p>}
        </div>
        <div className="ea-foot">
          <button className="btn-ghost" onClick={() => go(-1)}>← Back</button>
          <span className="muted">Question {k + 1} of {list.length} · {GROUP_NAME[theme]}</span>
          <button className="btn-ghost" onClick={() => go(1)}>Next →</button>
        </div>
      </div>
    </div>
  )
}
