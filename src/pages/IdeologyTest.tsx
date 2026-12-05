import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { replay, SKIP, withModifiers } from '../lib/flow'
import { linked, store } from '../lib/codec'
import { IDEOLOGY_BY_ID } from '../lib/scoring'
import { Help, ResumePrompt, TakenBanner } from '../components/ui'
import EXPLAIN from '../data/explain.json'
import { grand } from '../lib/grand'
import GrandBar from '../components/GrandBar'

const EX = EXPLAIN as Record<string, { about: string; opts: string[] }>

const KEY = 'tui.sorter'

export default function IdeologyTest() {
  const [choices, setChoices] = useState<number[]>(() => store.get<number[]>(KEY) ?? [])
  // unfinished progress from an earlier visit: ask before carrying on
  // or a finished result: view it or retake (like 12axes)
  const [asking, setAsking] = useState<'resume' | 'taken' | null>(() =>
    (store.get<number[]>(KEY) ?? []).length > 0 ? 'resume' : linked.sorter() && !grand.on('ideology') ? 'taken' : null)
  const state = useMemo(() => replay(choices), [choices])
  const nav = useNavigate()

  useEffect(() => { store.set(KEY, choices) }, [choices])
  useEffect(() => {
    if (!state.done || !state.ideologyId) return
    store.del(KEY)
    const q = new URLSearchParams({ i: state.ideologyId })
    if (state.modifiers.length) q.set('mods', state.modifiers.join('|'))
    const id = state.ideologyId
    linked.set('tui.lastSorter', { id, mods: state.modifiers, name: withModifiers(IDEOLOGY_BY_ID[id]?.name ?? '', state.modifiers), url: `/result/ideology?${q}` })
    if (grand.on('ideology')) { nav(grand.done({ i: id, mods: state.modifiers }), { replace: true }); return }
    nav(`/result/ideology?${q}`, { replace: true, state: { fromTest: true } })
  }, [state, nav])

  const choose = (i: number) => setChoices((c) => [...c, i])
  const back = () => setChoices((c) => c.slice(0, -1))

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (asking || !state.question) return
      const n = Number(e.key)
      if (n >= 1 && n <= state.question.options.length) choose(n - 1)
      if (e.key === 'Backspace' && choices.length) back()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [state, choices.length, asking])

  if (asking === 'taken') {
    const r = linked.sorter()!
    return (
      <div className="page runner">
        <TakenBanner compact name={r.name ?? IDEOLOGY_BY_ID[r.id]?.name}
          onView={() => nav(r.url ?? `/result/ideology?i=${r.id}`, { state: { fromTest: true } })}
          onRetake={() => { linked.del('tui.lastSorter'); setChoices([]); setAsking(null) }} />
      </div>
    )
  }
  if (asking === 'resume') return (
    <ResumePrompt title="Carry on where you left off?"
      detail={`You have an unfinished ideology test (${choices.length} answer${choices.length === 1 ? '' : 's'} so far). Resume it, or start again from the first question.`}
      onResume={() => setAsking(null)}
      onFresh={() => { setChoices([]); setAsking(null) }} />
  )
  if (!state.question) return <div className="page"><p>Working out your result…</p></div>
  const q = state.question
  const extras = q.stage === 'extras'
  const ideo = state.ideologyId ? IDEOLOGY_BY_ID[state.ideologyId] : null
  const progress = extras ? 70 + (30 * (q.extraIndex ?? 0)) / (q.extraCount ?? 1) : Math.min(65, state.path.length * 9)
  return (
    <div className="page runner">
      <GrandBar stage="ideology" />
      <div className="runner-top">
        <span className="stage">{extras ? 'Extras' : 'Ideology test'}</span>
        <span className="count">{extras ? `Extra ${(q.extraIndex ?? 0) + 1} of ${q.extraCount}` : `Question ${state.path.length + 1}`}</span>
      </div>
      <div className="progress"><div style={{ width: `${progress}%` }} /></div>
      {extras && ideo && (
        <div className="extras-banner" style={{ borderColor: ideo.colour }}>
          <span>You got <b>{ideo.name}</b>. A few quick questions add words like "green" or "feminist" to your result.</span>
          <button className="link" onClick={() => choose(SKIP)}>Skip to my result →</button>
        </div>
      )}
      <h2 className="question">{q.question}</h2>
      <Help key={q.id} text={EX[q.id]?.about || q.help} options={q.options} explain={EX[q.id]?.opts} />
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
