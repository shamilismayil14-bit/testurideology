import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { replay, type IdeologyMode } from '../lib/flow'
import { store } from '../lib/codec'

export default function IdeologyTest() {
  const mode = (useParams().mode === 'short' ? 'short' : 'medium') as IdeologyMode
  const key = `tui.ideology.${mode}`
  const [choices, setChoices] = useState<number[]>(() => store.get<number[]>(key) ?? [])
  const state = useMemo(() => replay(choices, mode), [choices, mode])
  const nav = useNavigate()

  useEffect(() => { store.set(key, choices) }, [key, choices])
  useEffect(() => {
    if (!state.done) return
    store.del(key)
    const q = new URLSearchParams({ m: mode, f: state.family ?? '' })
    if (state.familyModifier) q.set('fm', state.familyModifier)
    if (state.ideologyId) q.set('i', state.ideologyId)
    if (state.modifiers.length) q.set('mods', state.modifiers.join('|'))
    nav(`/result/ideology?${q}`, { replace: true })
  }, [state, mode, nav, key])

  const choose = (i: number) => setChoices((c) => [...c, i])
  const back = () => setChoices((c) => c.slice(0, -1))

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!state.question) return
      const n = Number(e.key)
      if (n >= 1 && n <= state.question.options.length) choose(n - 1)
      if (e.key === 'Backspace' && choices.length) back()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [state, choices.length])

  if (!state.question) return <div className="page"><p>Working out your result…</p></div>
  const q = state.question
  const stageLabel = q.stage === 'family' ? 'Family' : q.stage === 'tree' ? state.family : `${state.family}: modifiers`
  return (
    <div className="page runner">
      <div className="runner-top">
        <span className="stage">{stageLabel}</span>
        <span className="count">Question {choices.length + 1}</span>
      </div>
      <div className="progress"><div style={{ width: `${Math.min(95, choices.length * (mode === 'short' ? 22 : 7))}%` }} /></div>
      <h2 className="question">{q.question}</h2>
      <div className="options">
        {q.options.map((o, i) => (
          <button key={o} className="opt" onClick={() => choose(i)}>
            <kbd>{i + 1}</kbd> {o}
          </button>
        ))}
      </div>
      <div className="runner-foot">
        <button className="link" disabled={!choices.length} onClick={back}>← Back</button>
        {choices.length > 0 && <button className="link" onClick={() => setChoices([])}>Start over</button>}
      </div>
    </div>
  )
}
