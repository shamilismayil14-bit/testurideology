import Explain, { Gloss } from '../components/Explain'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { DIMS, ITEMS, TYPES } from '../data/foreign'
import { decodeF, encodeF, foreignScores, foreignTypes, type FAnswers } from '../lib/foreign'
import { linked, store } from '../lib/codec'
import { ANSWERS } from '../lib/content'
import { ResumePrompt, TakenBanner } from '../components/ui'
import { grand } from '../lib/grand'
import GrandBar from '../components/GrandBar'

const KEY = 'tui.foreign'
interface Saved { a: FAnswers; idx: number }

export default function ForeignTest() {
  const saved = useMemo(() => store.get<Saved>(KEY), [])
  const [st, setSt] = useState<Saved>(() => saved ?? { a: {}, idx: 0 })
  const inGrand = grand.on('foreign')
  const taken = inGrand ? null : linked.get<{ name: string; url: string }>('tui.lastForeign')
  const [asking, setAsking] = useState<'resume' | 'taken' | null>(() => (saved && saved.idx > 0 ? 'resume' : taken ? 'taken' : null))
  const nav = useNavigate()
  useEffect(() => { store.set(KEY, st) }, [st])
  const item = ITEMS[st.idx]

  const answer = (v: number | 'n' | null) => {
    const a = { ...st.a }
    if (v === null) delete a[item.id]
    else a[item.id] = v
    if (st.idx + 1 >= ITEMS.length) {
      store.del(KEY)
      const top = foreignTypes(foreignScores(a))[0]
      const url = `/result/foreign?a=${encodeF(a)}`
      linked.set('tui.lastForeign', { name: top.type.name, url })
      if (inGrand) return nav(grand.done({ f: encodeF(a) }))
      return nav(url)
    }
    setSt({ a, idx: st.idx + 1 })
  }
  const back = () => setSt((x) => ({ ...x, idx: Math.max(0, x.idx - 1) }))

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (asking || !item) return
      if (e.key === 'Backspace') return back()
      const n = Number(e.key)
      if (Number.isNaN(n)) return
      if (item.kind === 'statement') { if (n >= 1 && n <= 5) answer(ANSWERS[n - 1].value); if (n === 0) answer(null) }
      else { const opts = [2, 1, 'n', -1, -2] as const; if (n >= 1 && n <= 5) answer(opts[n - 1]); if (n === 0) answer(null) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (asking === 'taken' && taken) return (
    <div className="page runner">
      <TakenBanner compact name={taken.name} onView={() => nav(taken.url)}
        onRetake={() => { linked.del('tui.lastForeign'); setSt({ a: {}, idx: 0 }); setAsking(null) }} />
    </div>
  )
  if (asking === 'resume') return (
    <ResumePrompt title="Carry on where you left off?" detail={`You have an unfinished foreign policy test (question ${st.idx + 1} of ${ITEMS.length}).`}
      onResume={() => setAsking(null)} onFresh={() => { setSt({ a: {}, idx: 0 }); setAsking(null) }} />
  )
  if (!item) return null
  const pct = Math.round((st.idx / ITEMS.length) * 100)
  const cur = st.a[item.id]
  return (
    <div className="page runner">
      {inGrand && <GrandBar stage="foreign" />}
      <div className="runner-top">
        <span className="stage">{item.kind === 'statement' ? 'Foreign policy' : `Conflict · ${item.years}`}</span>
        <span className="count">{st.idx + 1} / {ITEMS.length}</span>
      </div>
      <div className="progress"><div style={{ width: `${pct}%` }} /></div>
      {item.kind === 'statement' ? (
        <>
          <h2 className="question statement"><Gloss text={item.text} /></h2>
          <Explain key={item.id} id={item.id} />
          <div className="options likert">
            {ANSWERS.map((o, i) => (
              <button key={o.value} className={`opt v${o.value} ${cur === o.value ? 'sel' : ''}`} onClick={() => answer(o.value)}><kbd>{i + 1}</kbd> {o.label}</button>
            ))}
            <button className="opt dk" onClick={() => answer(null)}><kbd>0</kbd> Don't know</button>
          </div>
        </>
      ) : (
        <>
          <h2 className="question">{item.name}: which side do you support?</h2>
          <p className="fp-about">{item.about}</p>
          <div className="fp-sides">
            <div><b>{item.a.name}</b><p>{item.a.case}</p></div>
            <div><b>{item.b.name}</b><p>{item.b.case}</p></div>
          </div>
          <div className="options">
            {([[2, `Support ${item.a.name}`], [1, `Lean to ${item.a.name}`], ['n', 'Neither side'], [-1, `Lean to ${item.b.name}`], [-2, `Support ${item.b.name}`]] as const).map(([v, label], i) => (
              <button key={String(v)} className={`opt ${cur === v ? 'sel' : ''}`} onClick={() => answer(v)}><kbd>{i + 1}</kbd> {label}</button>
            ))}
            <button className="opt dk" onClick={() => answer(null)}><kbd>0</kbd> Don't know</button>
          </div>
        </>
      )}
      <div className="runner-foot">
        <button className="link" disabled={st.idx === 0} onClick={back}>← Back</button>
        {st.idx > 0 && <button className="link" onClick={() => setSt({ a: {}, idx: 0 })}>Start over</button>}
      </div>
      <p className="hint">Each side's case is given in its own terms. Keys: 1–5 to answer, 0 for don't know, Backspace to go back.</p>
    </div>
  )
}

export function ForeignResult() {
  const [q] = useSearchParams()
  const a = useMemo(() => decodeF(q.get('a') ?? ''), [q])
  const s = useMemo(() => foreignScores(a), [a])
  const types = useMemo(() => foreignTypes(s), [s])
  const top = types[0]
  return (
    <div className="page">
      <div className="ehero fp-hero" style={{ ['--eh-fam' as string]: '#1E3A8A', ['--eh-ink' as string]: '#fff' } as React.CSSProperties}>
        <div className="eh-main">
          <div className="eh-pills"><span className="eh-pill strong">Foreign policy</span><span className="eh-pill">{top.sim}% match</span></div>
          <h1>{top.type.name}</h1>
          <div className="eh-desc"><p>{top.type.desc}</p></div>
          <div className="row"><Link className="eh-btn" to="/test/foreign">Retake</Link></div>
        </div>
      </div>
      <section>
        <h2>Your six dimensions</h2>
        {DIMS.map((d) => {
          const x = s[d.id]
          if (x == null) return <div key={d.id} className="axr muted"><div className="axr-l"><span>{d.poles[0]}</span></div><div className="axr-bar empty"><span>not answered</span></div><div className="axr-r"><span>{d.poles[1]}</span></div></div>
          const pa = Math.round(((x + 2) / 4) * 100)
          return (
            <div key={d.id} className="axr-wrap" style={{ ['--ac' as string]: d.colours[0], ['--ac2' as string]: d.colours[1] }}>
              <div className="axr" title={d.about}>
                <div className={`axr-l ${pa >= 50 ? 'win' : ''}`}><span>{d.poles[0]}</span></div>
                <div className="axr-bar"><i style={{ width: `${pa}%` }}>{pa >= 14 ? `${pa}%` : ''}</i><i style={{ width: `${100 - pa}%` }}>{100 - pa >= 14 ? `${100 - pa}%` : ''}</i></div>
                <div className={`axr-r ${pa < 50 ? 'win' : ''}`}><span>{d.poles[1]}</span></div>
              </div>
            </div>
          )
        })}
      </section>
      <section>
        <h2>All foreign policy types</h2>
        <div className="fp-types">
          {types.map(({ type, sim }) => (
            <div key={type.id} className={type.id === top.type.id ? 'fp-type top' : 'fp-type'}>
              <div className="fp-type-head"><b>{type.name}</b><span>{sim}%</span></div>
              <p>{type.desc}</p>
            </div>
          ))}
        </div>
        <p className="small">There are {TYPES.length} types. Your match with each is worked out like the ideology matches: 100 × (1 − the average distance on the six dimensions ÷ 4).</p>
      </section>
    </div>
  )
}
