import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { decodeAnswers } from '../lib/codec'
import { AXIS_BY_ID, TWO_POLE_AXES, profileOf } from '../lib/scoring'
import { ENTITIES, KIND_LABEL, type Entity, type Kind } from '../lib/entities'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
import EntityImage from '../components/EntityImage'

const PRESETS: { name: string; x: string; y: string }[] = [
  { name: 'Political compass', x: '3', y: '14' },
  { name: 'Economy × Society', x: '3', y: '4' },
  { name: 'Economy × Nation', x: '3', y: '8' },
  { name: 'Society × Religion', x: '4', y: '6' },
  { name: 'Who rules × Freedom', x: '2a', y: '14' },
  { name: 'Reform × Revolution vs Class', x: '15', y: '18' },
]

const SHAPE: Record<Kind, string> = { ideology: 'circle', figure: 'diamond', country: 'square', party: 'triangle' }

function Mark({ kind, x, y, r, fill, stroke }: { kind: Kind; x: number; y: number; r: number; fill: string; stroke: string }) {
  const s = { fill, stroke, strokeWidth: 1.2 }
  if (SHAPE[kind] === 'square') return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={1.5} {...s} />
  if (SHAPE[kind] === 'diamond') return <path d={`M${x} ${y - r * 1.3}L${x + r * 1.3} ${y}L${x} ${y + r * 1.3}L${x - r * 1.3} ${y}Z`} {...s} />
  if (SHAPE[kind] === 'triangle') return <path d={`M${x} ${y - r * 1.3}L${x + r * 1.2} ${y + r}L${x - r * 1.2} ${y + r}Z`} {...s} />
  return <circle cx={x} cy={y} r={r} {...s} />
}

export default function MapPage() {
  const [q] = useSearchParams()
  const you = q.get('you')
  const youP = useMemo(() => (you ? profileOf(decodeAnswers(you)) : null), [you])
  const [x, setX] = useState('3')
  const [y, setY] = useState('14')
  const [kinds, setKinds] = useState<Record<Kind, boolean>>({ ideology: true, figure: true, country: false, party: false })
  const [fams, setFams] = useState<Record<string, boolean>>(Object.fromEntries(FAMILY_ORDER.map((f) => [f, true])))
  const [sel, setSel] = useState<Entity | null>(null)
  const [hover, setHover] = useState<Entity | null>(null)
  const [find, setFind] = useState('')

  const W = 720, H = 720, PAD = 60
  const sx = (v: number) => PAD + ((v + 2) / 4) * (W - 2 * PAD)
  const sy = (v: number) => PAD + ((2 - v) / 4) * (H - 2 * PAD) // +2 (first pole) at top
  const ax = AXIS_BY_ID[x], ay = AXIS_BY_ID[y]
  // x: first pole on the right? keep economy intuitive: left = planning (−2), right = free market (+2)
  const pts = useMemo(() => ENTITIES.filter((e) => kinds[e.kind] && (fams[e.family] ?? true)).map((e) => {
    const p = e.profile()
    return { e, vx: p.axes[x]?.score, vy: p.axes[y]?.score }
  }).filter((d) => d.vx != null && d.vy != null) as { e: Entity; vx: number; vy: number }[], [kinds, fams, x, y])
  const match = find.length > 1 ? pts.filter((d) => d.e.name.toLowerCase().includes(find.toLowerCase())) : []
  const youPt = youP && youP.axes[x]?.score != null && youP.axes[y]?.score != null ? { vx: youP.axes[x].score!, vy: youP.axes[y].score! } : null
  const shown = sel ?? hover
  const jitter = (k: string) => { let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) | 0; return ((h % 1000) / 1000) * 6 - 3 }

  return (
    <div className="page map-page">
      <h1>Map</h1>
      <p className="lede">Pick any two axes and see where ideologies, historical figures, countries and parties sit. Click a point to see what it is.</p>
      <div className="filters">
        {PRESETS.map((pr) => (
          <button key={pr.name} className={x === pr.x && y === pr.y ? 'fbtn on' : 'fbtn'} onClick={() => { setX(pr.x); setY(pr.y) }}>{pr.name}</button>
        ))}
      </div>
      <div className="filters map-controls">
        <label>Across <select value={x} onChange={(e) => setX(e.target.value)}>{TWO_POLE_AXES.map((id) => <option key={id} value={id}>{AXIS_BY_ID[id].name}</option>)}</select></label>
        <label>Up/down <select value={y} onChange={(e) => setY(e.target.value)}>{TWO_POLE_AXES.map((id) => <option key={id} value={id}>{AXIS_BY_ID[id].name}</option>)}</select></label>
        <input placeholder="Find…" value={find} onChange={(e) => setFind(e.target.value)} aria-label="Find on map" />
      </div>
      <div className="filters">
        {(Object.keys(kinds) as Kind[]).map((k) => (
          <label key={k} className={kinds[k] ? 'fbtn on' : 'fbtn'}>
            <input type="checkbox" checked={kinds[k]} onChange={() => setKinds({ ...kinds, [k]: !kinds[k] })} hidden />
            <svg width="14" height="14" viewBox="0 0 14 14"><Mark kind={k} x={7} y={7} r={4.5} fill="currentColor" stroke="none" /></svg> {KIND_LABEL[k]}
          </label>
        ))}
      </div>
      <div className="filters">
        {FAMILY_ORDER.map((f) => (
          <button key={f} className={fams[f] ? 'fbtn on' : 'fbtn'} style={fams[f] ? { background: FAMILIES[f].colour, color: FAMILIES[f].ink, borderColor: FAMILIES[f].colour } : undefined}
            onClick={() => setFams({ ...fams, [f]: !fams[f] })}>{f}</button>
        ))}
      </div>

      <div className="map-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} className="map-svg" onClick={() => setSel(null)}>
          {/* quadrants */}
          <rect x={PAD} y={PAD} width={(W - 2 * PAD) / 2} height={(H - 2 * PAD) / 2} className="q q1" />
          <rect x={W / 2} y={PAD} width={(W - 2 * PAD) / 2} height={(H - 2 * PAD) / 2} className="q q2" />
          <rect x={PAD} y={H / 2} width={(W - 2 * PAD) / 2} height={(H - 2 * PAD) / 2} className="q q3" />
          <rect x={W / 2} y={H / 2} width={(W - 2 * PAD) / 2} height={(H - 2 * PAD) / 2} className="q q4" />
          {[-1, 1].map((v) => <line key={'gx' + v} x1={sx(v)} x2={sx(v)} y1={PAD} y2={H - PAD} className="gridline" />)}
          {[-1, 1].map((v) => <line key={'gy' + v} y1={sy(v)} y2={sy(v)} x1={PAD} x2={W - PAD} className="gridline" />)}
          <line x1={W / 2} x2={W / 2} y1={PAD} y2={H - PAD} className="axisline" />
          <line y1={H / 2} y2={H / 2} x1={PAD} x2={W - PAD} className="axisline" />
          <text x={W - PAD} y={H / 2 - 8} textAnchor="end" className="pole">{ax.poles![0]} →</text>
          <text x={PAD} y={H / 2 - 8} className="pole">← {ax.poles![1]}</text>
          <text x={W / 2 + 8} y={PAD + 16} className="pole">↑ {ay.poles![0]}</text>
          <text x={W / 2 + 8} y={H - PAD - 8} className="pole">↓ {ay.poles![1]}</text>
          {pts.map(({ e, vx, vy }) => {
            const hl = match.length ? match.some((m) => m.e.key === e.key) : true
            return (
              <g key={e.key} className="pt" opacity={hl ? 1 : 0.15}
                onMouseEnter={() => setHover(e)} onMouseLeave={() => setHover(null)}
                onClick={(ev) => { ev.stopPropagation(); setSel(e) }}>
                <Mark kind={e.kind} x={sx(vx) + jitter(e.key)} y={sy(vy) + jitter(e.key + 'y')} r={e.kind === 'ideology' ? 5 : 4.2}
                  fill={e.colour.toUpperCase() === '#FFFFFF' ? '#f4f4f4' : e.colour} stroke={e.colour.toUpperCase() === '#FFFFFF' ? '#777' : 'rgba(0,0,0,.45)'} />
              </g>
            )
          })}
          {match.slice(0, 12).map(({ e, vx, vy }) => <text key={'l' + e.key} x={sx(vx) + 8} y={sy(vy) - 6} className="ptlabel">{e.name}</text>)}
          {shown && (() => {
            const d = pts.find((p) => p.e.key === shown.key)
            return d ? <text x={sx(d.vx) + 8} y={sy(d.vy) - 8} className="ptlabel strong">{shown.name}</text> : null
          })()}
          {youPt && (
            <g>
              <circle cx={sx(youPt.vx)} cy={sy(youPt.vy)} r={11} className="you" />
              <text x={sx(youPt.vx) + 14} y={sy(youPt.vy) + 5} className="ptlabel strong">You</text>
            </g>
          )}
        </svg>
        <aside className="map-side">
          {shown ? (
            <div className="map-card">
              <EntityImage e={shown} size={56} />
              <h3>{shown.name}</h3>
              <p className="small">{KIND_LABEL[shown.kind].replace(/s$/, '')} · {shown.sub}</p>
              <Link className="btn" to={shown.url}>Open</Link>
            </div>
          ) : (
            <p className="small">Hover or tap a point. Shapes: ● ideology, ◆ figure, ■ country, ▲ party. Colours follow the ideology family.</p>
          )}
        </aside>
      </div>
    </div>
  )
}
