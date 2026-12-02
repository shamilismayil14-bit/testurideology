import { IDEOLOGIES, TWO_POLE_AXES, ideologyProfile } from './scoring'
import type { Profile } from './types'

/** Two principal components of the ideologies' two-pole axis scores, for the similarity map. */
function vec(p: Profile) {
  return TWO_POLE_AXES.map((id) => p.axes[id]?.score ?? 0)
}
const X = IDEOLOGIES.map((i) => vec(ideologyProfile(i.id)))
const d = TWO_POLE_AXES.length
const mu = Array.from({ length: d }, (_, j) => X.reduce((s, r) => s + r[j], 0) / X.length)
const C = X.map((r) => r.map((v, j) => v - mu[j]))
const cov = Array.from({ length: d }, (_, a) => Array.from({ length: d }, (_, b) => C.reduce((s, r) => s + r[a] * r[b], 0) / C.length))

function power(M: number[][]) {
  let v = Array.from({ length: d }, (_, i) => 1 / Math.sqrt(d) + i * 1e-3)
  for (let it = 0; it < 300; it++) {
    const w = M.map((row) => row.reduce((s, x, j) => s + x * v[j], 0))
    const n = Math.hypot(...w) || 1
    v = w.map((x) => x / n)
  }
  const lambda = v.reduce((s, x, i) => s + x * M[i].reduce((t, y, j) => t + y * v[j], 0), 0)
  return { v, lambda }
}
const pc1 = power(cov)
const cov2 = cov.map((row, a) => row.map((x, b) => x - pc1.lambda * pc1.v[a] * pc1.v[b]))
const pc2 = power(cov2)

export function project(p: Profile): [number, number] {
  const c = vec(p).map((v, j) => v - mu[j])
  return [c.reduce((s, x, j) => s + x * pc1.v[j], 0), c.reduce((s, x, j) => s + x * pc2.v[j], 0)]
}
export const MAP_POINTS = IDEOLOGIES.map((i) => ({ ideology: i, xy: project(ideologyProfile(i.id)) }))
