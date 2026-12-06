import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CATEGORIES, C_ANSWERS, QUESTIONS, compassScore, quadrant, socialWord } from '../data/compass'
import Cube3D from '../components/Cube3D'
import { store } from '../lib/codec'
import { Reveal } from '../components/Motion'

// answers in a URL: one character per question, '0'..'3' = strongly agree … strongly disagree, '_' = skipped
const enc = (a: Record<string, number>) => QUESTIONS.map((q) => { const i = C_ANSWERS.findIndex(([v]) => v === a[q.id]); return i < 0 ? '_' : String(i) }).join('')
const dec = (s: string) => Object.fromEntries([...s].map((c, i) => [QUESTIONS[i]?.id, C_ANSWERS[Number(c)]?.[0]]).filter(([k, v]) => k && v != null)) as Record<string, number>

const KEY = 'tui.compass3'

export default function CompassTest() {
  const nav = useNavigate()
  const [st, setSt] = useState<{ a: Record<string, number>; idx: number }>(() => store.get(KEY) ?? { a: {}, idx: 0 })
  useEffect(() => { store.set(KEY, st) }, [st])
  const q = QUESTIONS[st.idx]
  const cat = CATEGORIES.find((c) => c.id === q?.axis)
  const answer = (v: number | null) => {
    const a = { ...st.a }
    if (v == null) delete a[q.id]; else a[q.id] = v
    if (st.idx + 1 >= QUESTIONS.length) { store.del(KEY); nav(`/result/compass?a=${enc(a)}`); return }
    setSt({ a, idx: st.idx + 1 })
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') setSt((x) => ({ ...x, idx: Math.max(0, x.idx - 1) }))
      const n = Number(e.key); if (n >= 1 && n <= 4) answer(C_ANSWERS[n - 1][0]); if (e.key === '0') answer(null)
    }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  })
  if (!q || !cat) return null
  const ci = CATEGORIES.indexOf(cat)
  return (
    <div className="page runner">
      <div className="runner-top"><span className="stage">{ci + 1}. {cat.name}</span><span className="count">{st.idx + 1} / {QUESTIONS.length}</span></div>
      <div className="progress"><div style={{ width: `${(st.idx / QUESTIONS.length) * 100}%` }} /></div>
      <div className="cmp-cats">{CATEGORIES.map((c, k) => <i key={c.id} className={k < ci ? 'done' : k === ci ? 'on' : ''} title={c.name} />)}</div>
      <h2 className="question statement">{q.text}</h2>
      <div className="options likert four">
        {C_ANSWERS.map(([v, label], i) => (
          <button key={v} className={`opt v${v} ${st.a[q.id] === v ? 'sel' : ''}`} onClick={() => answer(v)}><kbd>{i + 1}</kbd> {label}</button>
        ))}
      </div>
      <div className="runner-foot">
        <button className="link" disabled={st.idx === 0} onClick={() => setSt({ ...st, idx: st.idx - 1 })}>← Back</button>
        <button className="link" onClick={() => answer(null)}>Skip</button>
        {st.idx > 0 && <button className="link" onClick={() => setSt({ a: {}, idx: 0 })}>Start over</button>}
      </div>
      <p className="hint">Keys: 1–4 to answer, 0 to skip, Backspace to go back. There is no neutral answer: lean one way or the other.</p>
    </div>
  )
}

export function CompassResult() {
  const [params] = useSearchParams()
  const a = useMemo(() => dec(params.get('a') ?? ''), [params])
  const { econ, auth, social } = compassScore(a)
  const [view, setView] = useState<'2d' | '3d'>(() => (store.get<string>('tui.compassView') === '3d' ? '3d' : '2d'))
  const pick = (v: '2d' | '3d') => { setView(v); store.set('tui.compassView', v) }
  const n = Object.keys(a).length
  const x = ((econ + 10) / 20) * 100, y = ((10 - auth) / 20) * 100, z = ((social + 10) / 20) * 100
  const sign = (v: number, neg: string, pos: string) => (v > 0 ? pos : v < 0 ? neg : 'Centre')
  return (
    <div className="wrap compass-res">
      <h1 className="display sm">Your <em>compass</em></h1>
      <p className="lede">Three scales: economic left and right, liberty and authority, and progressive and conservative.</p>
      <div className="seg">{([['2d', 'Grid and bar'], ['3d', '3D cube']] as const).map(([k, l]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => pick(k)}>{l}</button>)}</div>
      <div className="cr-grid">
        {view === '2d' ? (
          <Reveal className="cr-frame">
            <div className="cr-2d">
              <span className="cr-ax at">Authority</span><span className="cr-ax ab">Liberty</span><span className="cr-ax al">Left</span><span className="cr-ax ar">Right</span>
              <div className="cr-box">
                {Array.from({ length: 4 }).map((_, k) => <i key={k} className={`q q${k}`} />)}
                <b className="cr-lines" />
                <span className="cr-you" style={{ left: `${x}%`, top: `${y}%` }} />
              </div>
            </div>
            <div className="cr-bar">
              <b>Progressive</b>
              <div className="cr-bar-track" style={{ ["--z" as string]: `${z}%` }}><span style={{ top: `${z}%` }} /></div>
              <b>Conservative</b>
            </div>
          </Reveal>
        ) : (
          <div className="cr-frame cube"><Cube3D you={[econ / 10, auth / 10, social / 10]} /><small className="muted">Drag the cube to turn it.</small></div>
        )}
        <div className="cr-side">
          <div className="cr-q">{quadrant(econ, auth)}</div>
          <p className="cr-soc">{socialWord(social)}</p>
          <div className="cr-score"><small>Economic</small><b>{sign(econ, 'Left', 'Right')} {Math.abs(econ).toFixed(1)}</b><i className="e"><em style={{ left: `${x}%` }} /></i><span><span>Left</span><span>Right</span></span></div>
          <div className="cr-score"><small>Authority</small><b>{sign(auth, 'Liberty', 'Authority')} {Math.abs(auth).toFixed(1)}</b><i className="a"><em style={{ left: `${100 - y}%` }} /></i><span><span>Liberty</span><span>Authority</span></span></div>
          <div className="cr-score"><small>Social</small><b>{sign(social, 'Progressive', 'Conservative')} {Math.abs(social).toFixed(1)}</b><i className="s"><em style={{ left: `${z}%` }} /></i><span><span>Progressive</span><span>Conservative</span></span></div>
          <p className="small muted">{n} of {QUESTIONS.length} answered</p>
          <div className="row"><Link className="btn-dark" to="/test/axes/medium">Take the 28-axis test</Link><Link className="btn-ghost" to="/test/compass">Retake</Link></div>
        </div>
      </div>
    </div>
  )
}
