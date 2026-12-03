import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { decodeAnswers } from '../lib/codec'
import { decodeScores } from '../lib/scorecode'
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
  const ys = q.get('ys')
  const youP = useMemo(() => (ys ? decodeScores(ys) : you ? profileOf(decodeAnswers(you)) : null), [you, ys])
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

  // spread points that share (almost) the same spot on a small sunflower spiral, so each stays visible
  const placed = useMemo(() => {
    const cells = new Map<string, number>()
    return pts.map((d) => {
      const key = `${Math.round(d.vx * 8)}:${Math.round(d.vy * 8)}`
      const k = cells.get(key) ?? 0
      cells.set(key, k + 1)
      const r = 6.5 * Math.sqrt(k), a = k * 2.399963
      return { ...d, px: sx(d.vx) + r * Math.cos(a), py: sy(d.vy) + r * Math.sin(a) }
    })
  }, [pts])

  // zoom and pan
  const [vb, setVb] = useState({ x: 0, y: 0, w: W, h: H })
  const zoom = W / vb.w
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ x: number; y: number; vb: typeof vb } | null>(null)
  const toSvg = (cx: number, cy: number) => {
    const r = svgRef.current!.getBoundingClientRect()
    return { x: vb.x + ((cx - r.left) / r.width) * vb.w, y: vb.y + ((cy - r.top) / r.height) * vb.h }
  }
  const zoomAt = (f: number, cx?: number, cy?: number) => setVb((v) => {
    const w = Math.max(W / 12, Math.min(W, v.w / f)), h = w * (H / W)
    const c = cx != null && cy != null ? toSvg(cx, cy) : { x: v.x + v.w / 2, y: v.y + v.h / 2 }
    const nx = c.x - ((c.x - v.x) / v.w) * w, ny = c.y - ((c.y - v.y) / v.h) * h
    return { x: Math.max(0, Math.min(W - w, nx)), y: Math.max(0, Math.min(H - h, ny)), w, h }
  })
  const fs = 12 / zoom
  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const h = (e: WheelEvent) => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX, e.clientY) }
    el.addEventListener('wheel', h, { passive: false })
    return () => { el.removeEventListener('wheel', h) }
  })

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
        <div className="map-zoom">
          <button className="btn" onClick={() => zoomAt(1.6)} aria-label="Zoom in">＋</button>
          <button className="btn" onClick={() => zoomAt(1 / 1.6)} aria-label="Zoom out">－</button>
          <button className="btn" onClick={() => setVb({ x: 0, y: 0, w: W, h: H })}>Reset</button>
          <span className="small">Scroll or use the buttons to zoom, drag to move. Names appear when you zoom in.</span>
        </div>
        <svg ref={svgRef} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="map-svg" onClick={() => setSel(null)}
          onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, vb } }}
          onPointerMove={(e) => {
            if (!drag.current || !svgRef.current) return
            const r = svgRef.current.getBoundingClientRect(), d = drag.current
            const nx = d.vb.x - ((e.clientX - d.x) / r.width) * d.vb.w, ny = d.vb.y - ((e.clientY - d.y) / r.height) * d.vb.h
            setVb({ ...d.vb, x: Math.max(0, Math.min(W - d.vb.w, nx)), y: Math.max(0, Math.min(H - d.vb.h, ny)) })
          }}
          onPointerUp={() => { drag.current = null }} onPointerLeave={() => { drag.current = null }}>
          {/* quadrants */}
          <rect x={PAD} y={PAD} width={(W - 2 * PAD) / 2} height={(H - 2 * PAD) / 2} className="q q1" />
          <rect x={W / 2} y={PAD} width={(W - 2 * PAD) / 2} height={(H - 2 * PAD) / 2} className="q q2" />
          <rect x={PAD} y={H / 2} width={(W - 2 * PAD) / 2} height={(H - 2 * PAD) / 2} className="q q3" />
          <rect x={W / 2} y={H / 2} width={(W - 2 * PAD) / 2} height={(H - 2 * PAD) / 2} className="q q4" />
          {[-1, 1].map((v) => <line key={'gx' + v} x1={sx(v)} x2={sx(v)} y1={PAD} y2={H - PAD} className="gridline" />)}
          {[-1, 1].map((v) => <line key={'gy' + v} y1={sy(v)} y2={sy(v)} x1={PAD} x2={W - PAD} className="gridline" />)}
          <line x1={W / 2} x2={W / 2} y1={PAD} y2={H - PAD} className="axisline" />
          <line y1={H / 2} y2={H / 2} x1={PAD} x2={W - PAD} className="axisline" />
          <text x={W - PAD} y={H / 2 - 8} textAnchor="end" className="pole" style={{ fontSize: fs * 1.08 }}>{ax.poles![0]} →</text>
          <text x={PAD} y={H / 2 - 8} className="pole" style={{ fontSize: fs * 1.08 }}>← {ax.poles![1]}</text>
          <text x={W / 2 + 8} y={PAD + 16} className="pole" style={{ fontSize: fs * 1.08 }}>↑ {ay.poles![0]}</text>
          <text x={W / 2 + 8} y={H - PAD - 8} className="pole" style={{ fontSize: fs * 1.08 }}>↓ {ay.poles![1]}</text>
          {placed.map(({ e, px, py }) => {
            const hl = match.length ? match.some((m) => m.e.key === e.key) : true
            return (
              <g key={e.key} className="pt" opacity={hl ? 1 : 0.15}
                onMouseEnter={() => setHover(e)} onMouseLeave={() => setHover(null)}
                onClick={(ev) => { ev.stopPropagation(); setSel(e) }}>
                <Mark kind={e.kind} x={px} y={py} r={(e.kind === 'ideology' ? 3.4 : 2.9) / Math.sqrt(zoom) + 1.2}
                  fill={e.colour.toUpperCase() === '#FFFFFF' ? '#f4f4f4' : e.colour} stroke={e.colour.toUpperCase() === '#FFFFFF' ? '#777' : 'rgba(0,0,0,.45)'} />
                {zoom >= 2.5 && <text x={px + 5 / zoom + 3} y={py + fs * 0.35} className="ptlabel small" style={{ fontSize: fs }}>{e.name}</text>}
              </g>
            )
          })}
          {zoom < 2.5 && placed.filter((d) => match.some((m) => m.e.key === d.e.key)).slice(0, 12).map(({ e, px, py }) => <text key={'l' + e.key} x={px + 6} y={py - 5} className="ptlabel" style={{ fontSize: fs }}>{e.name}</text>)}
          {shown && (() => {
            const d = placed.find((p) => p.e.key === shown.key)
            return d ? <text x={d.px + 6} y={d.py - 7} className="ptlabel strong" style={{ fontSize: fs * 1.1 }}>{shown.name}</text> : null
          })()}
          {youPt && (
            <g>
              <circle cx={sx(youPt.vx)} cy={sy(youPt.vy)} r={11 / Math.sqrt(zoom)} className="you" />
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
