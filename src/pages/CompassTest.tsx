import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CATEGORIES, C_ANSWERS, QUESTIONS, compassScore, quadrant, socialWord } from '../data/compass'
import Cube3D from '../components/Cube3D'
import { closestGroups, placedGroups } from '../lib/compassPlace'
import { IDEOLOGY_BY_ID } from '../lib/scoring'
import { spectrumStyle } from '../lib/spectrum'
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
  const [showG, setShowG] = useState(true)
  const [hover, setHover] = useState<string | null>(null)
  const groups = useMemo(() => placedGroups().map((g) => {
    const count: Record<string, number> = {}
    for (const m of g.members) { const sp = IDEOLOGY_BY_ID[m].spectrum; count[sp] = (count[sp] ?? 0) + 1 }
    const sp = Object.entries(count).sort((p, q) => q[1] - p[1])[0][0]
    return { ...g, colour: spectrumStyle(sp).c }
  }), [])
  const near = closestGroups({ econ, auth, social }, 3)
  const nearIds = new Set(near.map((x) => x.g.id))
  const pos = (v: number) => ((v + 10) / 20) * 100
  const x = ((econ + 10) / 20) * 100, y = ((10 - auth) / 20) * 100, z = ((social + 10) / 20) * 100
  const sign = (v: number, neg: string, pos: string) => (v > 0 ? pos : v < 0 ? neg : 'Centre')
  return (
    <div className="wrap compass-res">
      <h1 className="display sm">Your <em>compass</em></h1>
      <p className="lede">Three scales: economic left and right, liberty and authority, and progressive and conservative.</p>
      <div className="cr-controls">
        <div className="seg">{([['2d', 'Grid and bar'], ['3d', '3D cube']] as const).map(([k, l]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => pick(k)}>{l}</button>)}</div>
        <label className="cr-toggle"><input type="checkbox" checked={showG} onChange={(e) => setShowG(e.target.checked)} /> Show ideology groups</label>
      </div>
      <div className="cr-grid">
        {view === '2d' ? (
          <Reveal className="cr-frame">
            <div className="cr-2d">
              <span className="cr-ax at">Authority</span><span className="cr-ax ab">Liberty</span><span className="cr-ax al">Left</span><span className="cr-ax ar">Right</span>
              <div className="cr-box">
                {Array.from({ length: 4 }).map((_, k) => <i key={k} className={`q q${k}`} />)}
                <b className="cr-lines" />
                {showG && groups.map((g) => (
                  <span key={g.id} className={'cr-g' + (nearIds.has(g.id) ? ' near' : '') + (hover === g.id ? ' hov' : '')} style={{ left: `${pos(g.s.econ)}%`, top: `${100 - pos(g.s.auth)}%`, background: g.colour, width: nearIds.has(g.id) ? 24 : 10 + Math.sqrt(g.members.length) * 3, height: nearIds.has(g.id) ? 24 : 10 + Math.sqrt(g.members.length) * 3 }}
                    onMouseEnter={() => setHover(g.id)} onMouseLeave={() => setHover(null)} onClick={() => setHover(hover === g.id ? null : g.id)}>
                    {nearIds.has(g.id) && <b>{near.findIndex((x) => x.g.id === g.id) + 1}</b>}
                    {hover === g.id && <em className={pos(g.s.econ) < 30 ? 'r' : pos(g.s.econ) > 70 ? 'l' : ''}>{g.name}</em>}
                  </span>
                ))}
                <span className="cr-you" style={{ left: `${x}%`, top: `${y}%` }}><em>You</em></span>
              </div>
            </div>
            <div className="cr-bar">
              <b>Progressive</b>
              <div className="cr-bar-track" style={{ ["--z" as string]: `${z}%` }}>
                {showG && groups.filter((g) => nearIds.has(g.id) || hover === g.id).map((g) => <i key={g.id} className="cr-bar-g" style={{ top: `${pos(g.s.social)}%`, background: g.colour }} title={g.name} />)}
                <span style={{ top: `${z}%` }} /></div>
              <b>Conservative</b>
            </div>
          </Reveal>
        ) : (
          <div className="cr-frame cube"><Cube3D you={[econ / 10, auth / 10, social / 10]} points={showG ? groups.map((g) => ({ id: g.id, p: [g.s.econ / 10, g.s.auth / 10, g.s.social / 10], label: nearIds.has(g.id) ? String(near.findIndex((x) => x.g.id === g.id) + 1) : g.name, title: g.name, colour: g.colour, strong: nearIds.has(g.id) })) : []} /><small className="muted">Drag the cube to turn it.</small></div>
        )}
        <div className="cr-side">
          <div className="cr-q">{quadrant(econ, auth)}</div>
          <p className="cr-soc">{socialWord(social)}</p>
          <div className="cr-score"><small>Economic</small><b>{sign(econ, 'Left', 'Right')} {Math.abs(econ).toFixed(1)}</b><i className="e"><em style={{ left: `${x}%` }} /></i><span><span>Left</span><span>Right</span></span></div>
          <div className="cr-score"><small>Authority</small><b>{sign(auth, 'Liberty', 'Authority')} {Math.abs(auth).toFixed(1)}</b><i className="a"><em style={{ left: `${100 - y}%` }} /></i><span><span>Liberty</span><span>Authority</span></span></div>
          <div className="cr-score"><small>Social</small><b>{sign(social, 'Progressive', 'Conservative')} {Math.abs(social).toFixed(1)}</b><i className="s"><em style={{ left: `${z}%` }} /></i><span><span>Progressive</span><span>Conservative</span></span></div>
          <div className="cr-near">
            <small>Closest ideology groups</small>
            {near.map(({ g, d }, k) => (
              <div key={g.id} className="cr-near-g" onMouseEnter={() => setHover(g.id)} onMouseLeave={() => setHover(null)}>
                <b><i style={{ background: groups.find((x) => x.id === g.id)!.colour }} />{k + 1}. {g.name}<span>{Math.max(0, Math.round(100 - d * 4))}%</span></b>
                <div className="tags">{g.members.map((m) => <Link key={m} className="tagw" to={`/library/${IDEOLOGY_BY_ID[m].slug}`}>{IDEOLOGY_BY_ID[m].name}</Link>)}</div>
              </div>
            ))}
          </div>
          <p className="small muted">{n} of {QUESTIONS.length} answered. Ideologies are placed from their answers to the matching statements in the 28-axis test.</p>
          <div className="row"><Link className="btn-dark" to="/test/axes/medium">Take the 28-axis test</Link><Link className="btn-ghost" to="/test/compass">Retake</Link></div>
        </div>
      </div>
    </div>
  )
}
