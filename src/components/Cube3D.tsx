import { useEffect, useRef, useState } from 'react'

export type P3 = [number, number, number] // x economy (+right), y authority (+up), z social (+conservative); each -1..1

const QUAD = { al: '#F6B3B5', ar: '#8FD3F2', ll: '#C9E5C1', lr: '#F3F0A0' }
const quadCol = (x: number, y: number) => (y > 0 ? (x < 0 ? QUAD.al : QUAD.ar) : x < 0 ? QUAD.ll : QUAD.lr)
const socCol = (z: number) => (z < 0 ? '#5FDB7E' : '#3B49B8')

type Rot = { yaw: number; pitch: number }

/** A cube you can turn by dragging: economy left–right, authority down–up, social progressive–conservative. */
export type CubePoint = { id: string; p: P3; label: string; title?: string; colour: string; strong?: boolean }
export default function Cube3D({ you, size = 460, points = [] }: { you: P3; size?: number; points?: CubePoint[] }) {
  const [rot, setRot] = useState<Rot>({ yaw: -0.55, pitch: 0.32 })
  const spin = useRef(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [grab, setGrab] = useState(false)
  useEffect(() => {
    let raf = 0, t0 = performance.now()
    const tick = (t: number) => { const dt = t - t0; t0 = t; if (spin.current) setRot((r) => ({ ...r, yaw: r.yaw + dt * 0.00015 })); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  const down = (e: React.PointerEvent<SVGSVGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); spin.current = false; last.current = { x: e.clientX, y: e.clientY }; setGrab(true) }
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!last.current) return
    const dx = e.clientX - last.current.x, dy = e.clientY - last.current.y // read before updating the start point
    last.current = { x: e.clientX, y: e.clientY }
    setRot((r) => ({ yaw: r.yaw + dx * 0.012, pitch: Math.max(-1.45, Math.min(1.45, r.pitch + dy * 0.012)) }))
  }
  const up = () => { last.current = null; setGrab(false) }

  const S = size, R = S * 0.26
  const cy = Math.cos(rot.yaw), sy = Math.sin(rot.yaw), cp = Math.cos(rot.pitch), sp = Math.sin(rot.pitch)
  const turn = ([x, y, z]: P3): P3 => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp] }
  const proj = (p: P3) => { const [x, y, z] = turn(p); const f = 3.4 / (3.4 - z); return { X: S / 2 + x * R * f, Y: S / 2 - y * R * f, d: z } }
  const poly = (ps: P3[]) => ps.map((p) => { const q = proj(p); return `${q.X.toFixed(1)},${q.Y.toFixed(1)}` }).join(' ')

  // the six faces, each split into four coloured tiles; only faces turned away from the viewer are filled
  const faces: { n: P3; tiles: { pts: P3[]; col: string }[] }[] = []
  for (const s of [-1, 1]) {
    const tiles = (fix: 0 | 1 | 2) => [[-1, 0], [0, 1]].flatMap(([a0, a1]) => [[-1, 0], [0, 1]].map(([b0, b1]) => {
      const mk = (a: number, b: number): P3 => (fix === 0 ? [s, a, b] : fix === 1 ? [a, s, b] : [a, b, s])
      const pts = [mk(a0, b0), mk(a1, b0), mk(a1, b1), mk(a0, b1)]
      const mx = (a0 + a1) / 2, my = (b0 + b1) / 2
      const col = fix === 2 ? quadCol(mx, my) : fix === 1 ? socCol(my) : socCol(my)
      return { pts, col }
    }))
    faces.push({ n: [s, 0, 0], tiles: tiles(0) }, { n: [0, s, 0], tiles: tiles(1) }, { n: [0, 0, s], tiles: tiles(2) })
  }
  const back = faces.filter((f) => turn(f.n)[2] < 0)
  const corners: P3[] = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z] as P3)))
  const edges = corners.flatMap((a, i) => corners.slice(i + 1).filter((b) => a.filter((v, j) => v !== b[j]).length === 1).map((b) => [a, b] as [P3, P3]))
  const axes: [P3, P3, string, string][] = [[[-1.22, 0, 0], [1.22, 0, 0], 'Left', 'Right'], [[0, -1.22, 0], [0, 1.22, 0], 'Liberty', 'Authority'], [[0, 0, -1.22], [0, 0, 1.22], 'Progressive', 'Conservative']]
  const line = (a: P3, b: P3, cls: string, k: string) => { const A = proj(a), B = proj(b); return <line key={k} x1={A.X} y1={A.Y} x2={B.X} y2={B.Y} className={cls} /> }
  const Y = proj(you), floor = proj([you[0], -1, you[2]])
  return (
    <svg className={'cube3d' + (grab ? ' grab' : '')} viewBox={`0 0 ${S} ${S}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      role="img" aria-label="Your position in a cube of economy, authority and social values. Drag to turn it.">
      {back.flatMap((f, i) => f.tiles.map((t, j) => <polygon key={`${i}${j}`} points={poly(t.pts)} fill={t.col} opacity={f.n[2] !== 0 ? 0.55 : 0.3} />))}
      {edges.map(([a, b], k) => line(a, b, 'c3-edge', 'e' + k))}
      {axes.map(([a, b], k) => line(a, b, 'c3-axis', 'a' + k))}
      {points.map((pt) => ({ pt, q: proj(pt.p) })).sort((a, b) => a.q.d - b.q.d).map(({ pt, q }) => (
        <g key={pt.id} className={'c3-pt' + (pt.strong ? ' strong' : '')}>
          <circle cx={q.X} cy={q.Y} r={pt.strong ? 11 : 6.5} fill={pt.colour}><title>{pt.title ?? pt.label}</title></circle>
          {pt.strong && <text x={q.X} y={q.Y + 4} className="num">{pt.label}</text>}
        </g>
      ))}
      <line x1={Y.X} y1={Y.Y} x2={floor.X} y2={floor.Y} className="c3-drop" />
      <ellipse cx={floor.X} cy={floor.Y} rx={9} ry={4} className="c3-shadow" />
      <circle cx={Y.X} cy={Y.Y} r={20} className="c3-halo" />
      <circle cx={Y.X} cy={Y.Y} r={11} className="c3-you" />
      {axes.flatMap(([a, b, la, lb], k) => ([[a, la], [b, lb]] as [P3, string][]).map(([p, l], j) => {
        const P = proj(p); const w = l.length * 7.6 + 18
        return <g key={`${k}${j}`} className="c3-label"><rect x={P.X - w / 2} y={P.Y - 13} width={w} height={26} rx={9} /><text x={P.X} y={P.Y + 5}>{l}</text></g>
      }))}
    </svg>
  )
}
