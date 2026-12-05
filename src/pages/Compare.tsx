import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { unpackAnswers, decodeAnswers } from '../lib/codec'
import { decodeScores } from '../lib/scorecode'
import { AXES, AXIS_BY_ID, TWO_POLE_AXES, pctFirstPole, profileOf, similarity } from '../lib/scoring'
import { Spider } from '../components/ui'
import EntityImage from '../components/EntityImage'
import { ENTITIES, ENTITY_BY_KEY, KIND_LABEL, type Kind } from '../lib/entities'
import type { Profile } from '../lib/types'

const SPIDER_AXES = ['3', '4', '5', '6', '8', '9', '13', '14', '15', '17', '18', '19', '23', '26']
const MAX = 12
// distinct colours for many series (order matters: first ones most distinct)
const SERIES = ['#14b8a6', '#e6194b', '#3cb44b', '#4363d8', '#f58231', '#911eb4', '#f032e6', '#9a6324', '#000075', '#808000', '#469990', '#e6a700', '#800000']

export default function Compare() {
  const [q, setQ] = useSearchParams()
  const you = q.get('you')
  const keys = useMemo(() => {
    const raw = (q.get('e') ?? '').split(',').filter(Boolean)
    // old links: ?i=slug,slug
    const old = (q.get('i') ?? '').split(',').filter(Boolean).map((s) => `i:${s}`)
    return [...raw, ...old].filter((k) => ENTITY_BY_KEY[k]).slice(0, MAX)
  }, [q])
  const ys = q.get('ys'), ys2 = q.get('ys2'), n2 = q.get('n2') || 'Friend'
  const youP = useMemo(() => (ys ? decodeScores(ys) : you ? profileOf(decodeAnswers(you)) : null), [you, ys])
  // a friend's result link: the score code, optionally followed by '*' and the packed answers
  const friendP = useMemo(() => {
    if (!ys2) return null
    const [c, packed] = ys2.split('*')
    if (packed) { try { return profileOf(unpackAnswers(packed)) } catch { /* fall back to the scores */ } }
    return decodeScores(c)
  }, [ys2])
  const series: { key: string; name: string; colour: string; p: Profile }[] = [
    ...(youP ? [{ key: 'you', name: 'You', colour: SERIES[0], p: youP }] : []),
    ...(friendP ? [{ key: 'friend', name: n2, colour: SERIES[SERIES.length - 1], p: friendP }] : []),
    ...keys.map((k, i) => ({ key: k, name: ENTITY_BY_KEY[k].name, colour: SERIES[(i + 1) % SERIES.length], p: ENTITY_BY_KEY[k].profile() })),
  ]
  const setKeys = (list: string[]) => {
    const n = new URLSearchParams(q)
    n.delete('i')
    n.set('e', list.join(','))
    setQ(n, { replace: true })
  }

  const [text, setText] = useState('')
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const hits = text.length < 1 ? [] : ENTITIES.filter((e) => (kind === 'all' || e.kind === kind) && !keys.includes(e.key) && (e.name + ' ' + (e.short ?? '')).toLowerCase().includes(text.toLowerCase())).slice(0, 12)
  const add = (k: string) => { if (keys.length < MAX) setKeys([...keys, k]); setText('') }

  return (
    <div className="page">
      <h1>Compare</h1>
      <p className="lede">Put up to {MAX} side by side: ideologies, figures, countries and parties{youP ? ', next to your result' : ''}.</p>

      <div className="picker">
        <div className="filters">
          {(['all', 'ideology', 'figure', 'country', 'party'] as const).map((k) => (
            <button key={k} className={kind === k ? 'fbtn on' : 'fbtn'} onClick={() => setKind(k)}>{k === 'all' ? 'All' : KIND_LABEL[k]}</button>
          ))}
        </div>
        <input placeholder={keys.length >= MAX ? `Maximum ${MAX}` : 'Type a name: Lenin, Sweden, Labour, anarcho-communism…'} value={text} disabled={keys.length >= MAX}
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) add(hits[0].key) }} aria-label="Add to comparison" />
        {hits.length > 0 && (
          <ul className="suggest">
            {hits.map((e) => (
              <li key={e.key}><button onClick={() => add(e.key)}><EntityImage e={e} size={28} /><span><b>{e.name}</b><small>{KIND_LABEL[e.kind]} · {e.sub}</small></span></button></li>
            ))}
          </ul>
        )}
      </div>

      <div className="chosen">
        {youP && <span className="chosen-item" style={{ borderColor: SERIES[0] }}><i style={{ background: SERIES[0] }} /> You</span>}
        {keys.map((k, i) => {
          const e = ENTITY_BY_KEY[k]
          return (
            <span key={k} className="chosen-item" style={{ borderColor: SERIES[(i + 1) % SERIES.length] }}>
              <i style={{ background: SERIES[(i + 1) % SERIES.length] }} />
              <EntityImage e={e} size={24} /> <Link to={e.url}>{e.name}</Link>
              <button aria-label={`Remove ${e.name}`} onClick={() => setKeys(keys.filter((x) => x !== k))}>×</button>
            </span>
          )
        })}
        {keys.length > 0 && <button className="link" onClick={() => setKeys([])}>Clear all</button>}
      </div>

      {series.length > 0 && (
        <>
          <Spider axes={SPIDER_AXES.map((a) => AXIS_BY_ID[a].name)} series={series.map((s) => ({ name: s.name, colour: s.colour, values: SPIDER_AXES.map((a) => s.p.axes[a].score) }))} />
          <p className="small">Outer edge = the first pole of each axis (e.g. Free market, Progressive, Secularism).</p>
          <div className="cmp-wrap">
            <table className="cmp">
              <thead><tr><th>Axis</th>{series.map((s) => <th key={s.key}><i className="dot" style={{ background: s.colour }} />{s.name}</th>)}</tr></thead>
              <tbody>
                {series.length > 1 && (
                  <tr className="cmp-match"><td>Match with {series[0].name}</td>{series.map((s, k) => <td key={s.key}>{k === 0 ? '—' : `${similarity(series[0].p, s.p) ?? '—'}%`}</td>)}</tr>
                )}
                <tr><td>Regime</td>{series.map((s) => <td key={s.key}>{s.p.regime || '—'}</td>)}</tr>
                {TWO_POLE_AXES.map((id) => (
                  <tr key={id}>
                    <td>{AXIS_BY_ID[id].name}<span className="muted"> {AXIS_BY_ID[id].poles![0]} ↔ {AXIS_BY_ID[id].poles![1]}</span></td>
                    {series.map((s) => {
                      const v = s.p.axes[id].score
                      if (v == null) return <td key={s.key}>—</td>
                      const pa = pctFirstPole(v)
                      return <td key={s.key}><span className="cmp-bar"><span style={{ width: `${pa}%`, background: s.colour }} /></span>{pa >= 50 ? `${pa}% ${AXIS_BY_ID[id].poles![0]}` : `${100 - pa}% ${AXIS_BY_ID[id].poles![1]}`}</td>
                    })}
                  </tr>
                ))}
                {AXES.filter((a) => a.kind === 'position').map((a) => (
                  <tr key={a.id}><td>{a.name}</td>{series.map((s) => <td key={s.key}>{s.p.axes[a.id].position ?? '—'}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
