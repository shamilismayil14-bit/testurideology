import Explain, { Gloss } from '../components/Explain'
import AnswerSlider from '../components/AnswerSlider'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { grand } from '../lib/grand'
import GrandBar from '../components/GrandBar'
import { AXES, AXIS_BY_ID, scoreAxis } from '../lib/scoring'
import { encodeAnswers, linked, store } from '../lib/codec'
import { AxisIcon, ResumePrompt, TakenBanner } from '../components/ui'
import { ANSWERS } from '../lib/content'
import { FOLLOWUPS, nextFollowup } from '../lib/followup'
import type { AnswerSet, Statement } from '../lib/types'
import { TOPICS, sideOf } from '../lib/stances'
import { FaithStep, RegionStep, SideStep, clearSide } from '../components/Sides'

type Mode = 'short' | 'medium' | 'long'
type Item =
  | { type: 'ladder'; axisId: string }
  | { type: 'statement'; axisId: string; s: Statement; followup?: true }
  | { type: 'basis' }
  | { type: 'party' }

const BASIS_IDS = ['2b.R1', '2b.R2', '2b.R3', '2b.R4', '2b.R5', '2b.R6', '2b.R7']

const CARRY = 'tui.axes.carry'
const ORDER: Mode[] = ['short', 'medium', 'long']

/** The questions for a mode. The basis question is only asked when rulers are not chosen by the people.
 *  `skip` holds statements already answered in a shorter test, which are not asked again. */
function itemsFor(mode: Mode, a: AnswerSet, skip: string[] = []): Item[] {
  const out = itemsAll(mode, a)
  if (!skip.length) return out
  const sk = new Set(skip)
  return out.filter((it) => !(it.type === 'statement' && sk.has(it.s.id)) && !(it.type === 'basis' && BASIS_IDS.some((b) => sk.has(b))))
}

function itemsAll(mode: Mode, a: AnswerSet): Item[] {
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

/** `pre` = steps before the statements done; `post` = step after them, once they are finished */
interface Saved { answers: AnswerSet; idx: number; skipped: string[]; carried?: string[]; fu?: number; pre?: number; post?: number }
interface Carry { mode: Mode; statements: Record<string, number>; pos?: AnswerSet['pos']; faith?: string; regions?: string[] }
type Step = 'faith' | 'issue' | 'now' | 'past' | 'region'
const PRE: Step[] = ['faith', 'issue']
/** statements answered with a slider in the issues step, so not asked again */
const ISSUE_IDS = TOPICS.filter((t) => t.statement).map((t) => t.statement!)
const EMPTY: Saved = { answers: { statements: {}, ladder: {} }, idx: 0, skipped: [] }

export default function AxesTest() {
  const param = useParams().mode ?? 'short'
  const mode = (['short', 'medium', 'long'].includes(param) ? param : 'short') as Mode
  const key = `tui.axes.${mode}`
  const saved = useMemo(() => store.get<Saved>(key), [key])
  const [st, setSt] = useState<Saved>(() => saved ?? EMPTY)
  // answers from a finished shorter test that this test also asks
  const carry = useMemo(() => {
    const c = store.get<Carry>(CARRY)
    if (!c || ORDER.indexOf(c.mode) >= ORDER.indexOf(mode)) return null
    const asked = new Set(itemsAll(mode, { statements: {}, ladder: {} }).flatMap((it) => (it.type === 'statement' ? [it.s.id] : [])))
    const ids = Object.keys(c.statements).filter((id) => asked.has(id) || BASIS_IDS.includes(id))
    const n = ids.filter((id) => asked.has(id)).length
    return n ? { ...c, n, statements: Object.fromEntries(ids.map((id) => [id, c.statements[id]])) } : null
  }, [mode])
  const inGrand = mode === 'long' && grand.on('axes')
  const taken = useMemo(() => { const a = linked.axes(); return a && a.mode === mode && !inGrand ? a : null }, [mode, inGrand])
  const [asking, setAsking] = useState<'resume' | 'taken' | 'carry' | null>(() =>
    saved && saved.idx > 0 ? 'resume' : taken ? 'taken' : carry ? 'carry' : null)
  const items = useMemo(() => itemsFor(mode, st.answers, st.carried), [mode, st.answers, st.carried])
  const nav = useNavigate()
  useEffect(() => { store.set(key, st) }, [key, st])

  // after the statements come the conflicts and the regions; the grand test asks about today's conflicts in its foreign policy part
  const POST: Step[] = inGrand ? ['past', 'region'] : ['now', 'past', 'region']
  const finish = (answers: AnswerSet) => {
    if (answers.pos && TOPICS.some((t) => t.set !== 'issue' && answers.pos![t.id] !== undefined)) return done(answers)
    setSt({ ...st, answers, post: 0 })
    window.scrollTo({ top: 0 })
  }
  const done = (answers: AnswerSet) => {
    store.del(key)
    store.set(CARRY, { mode, statements: answers.statements, pos: answers.pos, faith: answers.faith, regions: answers.regions } satisfies Carry)
    if (inGrand) return nav(grand.done({ a: encodeAnswers(answers) }))
    nav(`/result/axes?m=${mode}&a=${encodeAnswers(answers)}`, { state: { fromTest: true } })
  }
  // after the main questions, a few follow-ups between the closest ideologies (see lib/followup.ts)
  const fuMax = FOLLOWUPS[mode]
  const advance = (answers: AnswerSet, skippedId?: string) => {
    const next = itemsFor(mode, answers, st.carried)
    const idx = st.idx + 1
    const skipped = skippedId ? [...new Set([...st.skipped, skippedId])] : st.skipped
    const fu = (st.fu ?? 0) + (st.idx >= items.length ? 1 : 0)
    if (idx >= next.length && !nextFollowup(answers, skipped, fu, fuMax)) return finish(answers)
    setSt({ ...st, answers, idx, skipped, fu })
  }
  const followup = useMemo(() => (st.idx >= items.length ? nextFollowup(st.answers, st.skipped, st.fu ?? 0, fuMax) : null),
    [st.idx, items.length, st.answers, st.skipped, st.fu, fuMax])
  const item: Item | undefined = st.idx < items.length ? items[st.idx] : followup ?? items[items.length - 1]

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
  const back = () => setSt((x) => ({ ...x, idx: Math.max(0, x.idx - 1), fu: x.idx > items.length ? Math.max(0, (x.fu ?? 0) - 1) : x.fu }))

  const pre = st.pre ?? (st.idx > 0 ? PRE.length : 0)
  const step: Step | null = pre < PRE.length ? PRE[pre] : st.post !== undefined ? POST[Math.min(st.post, POST.length - 1)] : null
  const setAnswers = (answers: AnswerSet) => setSt((x) => ({ ...x, answers }))
  const nextStep = (answers = st.answers) => {
    window.scrollTo({ top: 0 })
    if (st.post !== undefined) return st.post + 1 >= POST.length ? done(answers) : setSt({ ...st, answers, post: st.post + 1 })
    // issues answered with a slider count as answered statements
    const carried = [...(st.carried ?? []).filter((id) => !ISSUE_IDS.includes(id)), ...ISSUE_IDS.filter((id) => answers.statements[id] !== undefined)]
    setSt({ ...st, answers, pre: pre + 1, carried })
  }
  const prevStep = () => {
    window.scrollTo({ top: 0 })
    if (st.post !== undefined) return setSt({ ...st, post: st.post > 0 ? st.post - 1 : undefined })
    setSt({ ...st, pre: Math.max(0, pre - 1) })
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (asking || !item || step) return
      if (e.key === 'Backspace') return back()
      const n = Number(e.key)
      if (Number.isNaN(n)) return
      if (item.type === 'statement') {
        if (n >= 1 && n <= 5) answerStatement(item.s.id, ANSWERS[n - 1].value)
        if (n === 0) answerStatement(item.s.id, null)
      } else if (item.type === 'ladder') {
        const o = AXIS_BY_ID[item.axisId].ladder.options[n - 1]
        if (o) answerLadder(item.axisId, o.value)
      } else if (item.type === 'basis') {
        const o = AXIS_BY_ID['2b'].basisQuestion!.options[n - 1]
        if (o) answerBasis(o.statement)
      } else if (item.type === 'party') {
        const o = AXIS_BY_ID['2c'].partyQuestion!.options[n - 1]
        if (o) answerParty(o.answers)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const [style, setStyleS] = useState<'buttons' | 'slider'>(() => (store.get<string>('tui.answerStyle') === 'slider' ? 'slider' : 'buttons'))
  const setStyle = (x: 'buttons' | 'slider') => { setStyleS(x); store.set('tui.answerStyle', x) }
  const NAMES: Record<Mode, string> = { short: 'short', medium: 'medium', long: 'long' }
  if (asking === 'taken' && taken) return (
    <div className="page runner">
      <TakenBanner compact name={taken.name}
        onView={() => nav(taken.url ?? `/s/${taken.code}`, { state: { fromTest: true } })}
        onRetake={() => { linked.del('tui.lastAxes'); setSt(EMPTY); setAsking(carry ? 'carry' : null) }} />
    </div>
  )
  if (asking === 'resume') return (
    <ResumePrompt title="Carry on where you left off?"
      detail={`You have an unfinished ${NAMES[mode]} axes test (question ${st.idx + 1} of ${items.length}). Resume it, or start again from the first question.`}
      onResume={() => setAsking(null)}
      onFresh={() => { setSt(EMPTY); setAsking(taken ? 'taken' : carry ? 'carry' : null) }} />
  )
  if (asking === 'carry' && carry) return (
    <ResumePrompt title="Skip what you've already answered?"
      detail={`You finished the ${NAMES[carry.mode]} test, and ${carry.n} of its answers are also in this one. Keep them and only answer the new statements, or answer everything again.`}
      resumeLabel={`Keep my ${carry.n} answers`} freshLabel="Answer everything"
      onResume={() => { setSt({ ...EMPTY, pre: PRE.length, answers: { statements: { ...carry.statements }, ladder: {}, pos: carry.pos, faith: carry.faith, regions: carry.regions }, carried: Object.keys(carry.statements) }); setAsking(null) }}
      onFresh={() => { setSt(EMPTY); setAsking(null) }} />
  )
  if (step) {
    const at = st.post === undefined ? pre + 1 : st.post + 1, of = st.post === undefined ? PRE.length : POST.length
    const shell = { a: st.answers, onChange: setAnswers, onNext: () => nextStep(), onBack: at > 1 || st.post !== undefined ? prevStep : undefined, kicker: `${st.post === undefined ? 'Before the statements' : 'After the statements'} · ${at} of ${of}`, last: st.post !== undefined && at === of }
    return (
      <div className="page runner side-step" key={step}>
        {inGrand && <GrandBar stage="axes" />}
        {step === 'faith' ? <FaithStep {...shell} /> : step === 'region' ? <RegionStep {...shell} /> : (
          <SideStep {...shell} set={step} onSkip={() => {
            let a = st.answers
            for (const t of TOPICS.filter((x) => x.set === step && sideOf(a, x) !== undefined)) a = clearSide(a, t)
            nextStep(a)
          }} />
        )}
      </div>
    )
  }
  if (!item) return null
  const ax = 'axisId' in item ? AXIS_BY_ID[item.axisId] : AXIS_BY_ID['2b']
  const isFu = st.idx >= items.length
  const pct = isFu ? 100 : Math.round((st.idx / items.length) * 100)
  return (
    <div className="page runner">
      {inGrand && <GrandBar stage="axes" />}
      <div className="runner-top">
        <span className="stage">{!isFu && <AxisIcon id={item.type === 'party' ? '2c' : ax.id} size={24} />} {isFu ? 'Follow-up' : item.type === 'party' ? AXIS_BY_ID['2c'].name : ax.name}</span>
        <span className="count">{isFu ? `${(st.fu ?? 0) + 1} of up to ${fuMax}` : `${st.idx + 1} / ${items.length}`}</span>
      </div>
      <div className="progress"><div style={{ width: `${pct}%` }} /></div>
      {isFu && (st.fu ?? 0) === 0 && (
        <div className="extras-banner">
          <span>A few more statements. Your answers so far fit several ideologies almost equally, so these help tell them apart.</span>
          <button className="link" onClick={() => finish(st.answers)}>Skip to my result →</button>
        </div>
      )}

      {item.type === 'statement' && (
        <>
          <h2 className="question statement"><Gloss text={item.s.text} /></h2>
          <Explain id={item.s.id} />
          <div className="ans-style"><button className={style === 'buttons' ? 'on' : ''} onClick={() => setStyle('buttons')}>Buttons</button><button className={style === 'slider' ? 'on' : ''} onClick={() => setStyle('slider')}>Slider</button></div>
          {style === 'slider'
            ? <AnswerSlider s={item.s} axis={AXIS_BY_ID[item.s.id.split('.')[0]] ?? ax} value={st.answers.statements[item.s.id]} onAnswer={(v) => answerStatement(item.s.id, v)} />
            : (
            <div className="options likert">
            {ANSWERS.map((a, i) => (
              <button key={a.value} className={`opt v${a.value} ${st.answers.statements[item.s.id] === a.value ? 'sel' : ''}`} onClick={() => answerStatement(item.s.id, a.value)}>
                <kbd>{i + 1}</kbd> {a.label}
              </button>
            ))}
            <button className="opt dk" onClick={() => answerStatement(item.s.id, null)}><kbd>0</kbd> Don't know</button>
            </div>
            )}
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
        <button className="link" onClick={() => (st.idx === 0 ? setSt({ ...st, pre: PRE.length - 1 }) : back())}>← Back</button>
        {st.idx > 0 && <button className="link" onClick={() => setSt(EMPTY)}>Start over</button>}
        {st.idx > 5 && <button className="link" onClick={() => done(st.answers)}>{isFu ? 'Skip to my result' : 'See results now'}</button>}
      </div>
      <p className="hint">Keys: 1–5 to answer{item.type === 'statement' ? ', 0 for don’t know' : ''}, Backspace to go back. Your progress is saved in this browser.</p>
    </div>
  )
}
