import { useEffect, useMemo, useRef, useState } from 'react'
import { ideologyCoords, type P3 } from '../lib/cube'
import { spectrumStyle } from '../lib/spectrum'

/** A draggable 3D cube: x economy, y authority (up), z society. Dots are ideologies; the red dot is you. */
export default function Cube({ you, size = 420, highlight }: { you: P3; size?: number; highlight?: string }) {
  const [rot, setRot] = useState({ yaw: -0.6, pitch: 0.35 })
  const spin = useRef(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    let raf = 0, last = performance.now()
    const tick = (t: number) => { if (spin.current) setRot((r) => ({ ...r, yaw: r.yaw + (t - last) * 0.00012 })); last = t; raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  const drag = (e: React.PointerEvent) => {
    spin.current = false
    let x0 = e.clientX, y0 = e.clientY
    const move = (m: PointerEvent) => { setRot((r) => ({ yaw: r.yaw + (m.clientX - x0) * 0.01, pitch: Math.max(-1.3, Math.min(1.3, r.pitch + (m.clientY - y0) * 0.01)) })); x0 = m.clientX; y0 = m.clientY }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }
  const S = size, R = S * 0.27
  const proj = (p: P3) => {
    // x right, y up, z toward the viewer; rotate around y (yaw) then x (pitch)
    const [x, y, z] = p
    const cy = Math.cos(rot.yaw), sy = Math.sin(rot.yaw), cp = Math.cos(rot.pitch), sp = Math.sin(rot.pitch)
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp
    const f = 3.2 / (3.2 - z2)
    return { X: S / 2 + x1 * R * f, Y: S / 2 - y2 * R * f, d: z2, f }
  }
  const ideas = useMemo(() => ideologyCoords(), [])
  const corners: P3[] = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z] as P3)))
  const edges = corners.flatMap((a, i) => corners.slice(i + 1).filter((b) => a.filter((v, j) => v !== b[j]).length === 1).map((b) => [a, b]))
  const thirds: [P3, P3][] = []
  for (const t of [-1 / 3, 1 / 3]) {
    thirds.push([[t, -1, -1], [t, 1, -1]], [[-1, t, -1], [1, t, -1]], [[-1, -1, t], [-1, 1, t]], [[-1, t, -1], [-1, t, 1]], [[t, -1, -1], [t, -1, 1]], [[-1, -1, t], [1, -1, t]])
  }
  const axes: [P3, P3, string, string][] = [[[-1.15, 0, 0], [1.15, 0, 0], 'Left', 'Right'], [[0, -1.15, 0], [0, 1.15, 0], 'Libertarian', 'Authoritarian'], [[0, 0, -1.15], [0, 0, 1.15], 'Progressive', 'Traditional']]
  const L = (a: P3, b: P3, cls: string, k: string | number) => { const A = proj(a), B = proj(b); return <line key={k} x1={A.X} y1={A.Y} x2={B.X} y2={B.Y} className={cls} /> }
  const dots = [...ideas.map((x) => ({ ...proj(x.c), id: x.i.id, name: x.i.name, col: spectrumStyle(x.i.spectrum).c })), { ...proj(you), id: 'you', name: 'You', col: '' }].sort((a, b) => a.d - b.d)
  return (
    <svg className="cube" viewBox={`0 0 ${S} ${S}`} onPointerDown={drag} role="img" aria-label="Cube of ideologies by economy, authority and society">
      {thirds.map(([a, b], k) => L(a, b, 'cb-grid', 'g' + k))}
      {edges.map(([a, b], k) => L(a, b, 'cb-edge', 'e' + k))}
      {axes.map(([a, b], k) => L(a, b, 'cb-axis', 'a' + k))}
      {dots.map((d) => d.id === 'you'
        ? <g key="you" className="cb-you"><circle cx={d.X} cy={d.Y} r={11 * d.f} /><circle cx={d.X} cy={d.Y} r={18 * d.f} className="halo" /></g>
        : <circle key={d.id} cx={d.X} cy={d.Y} r={(d.id === highlight ? 7 : 3.6) * d.f} fill={d.col} opacity={d.id === highlight ? 1 : 0.55} className={d.id === highlight ? 'cb-hl' : ''}><title>{d.name}</title></circle>)}
      {axes.flatMap(([a, b, la, lb], k) => [[a, la], [b, lb]].map(([p, l], j) => { const P = proj(p as P3); return <g key={`${k}${j}`} className="cb-label"><rect x={P.X - (l as string).length * 3.6 - 8} y={P.Y - 12} width={(l as string).length * 7.2 + 16} height={24} rx={8} /><text x={P.X} y={P.Y + 4.5}>{l as string}</text></g> }))}
    </svg>
  )
}
