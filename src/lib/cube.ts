import type { Ideology, Profile } from './types'
import { GROUPS, groupScore } from './groups'
import { IDEOLOGIES, ideologyProfile } from './scoring'
import { FIGURES, refProfile, type Figure } from './refs'

/** Three simple dimensions for the cube and the 3x3 map, each -1..1:
 *  x economy (-1 planning, left … +1 free market, right), y authority (-1 libertarian … +1 authoritarian),
 *  z society (-1 progressive … +1 traditional). Built from the 12 theme scores. */
export type P3 = [number, number, number]
const G = (id: string) => GROUPS.find((g) => g.id === id)!
export function coords(p: Profile): P3 {
  const eco = groupScore(p, G('economy')) ?? 0
  const sec = groupScore(p, G('security')) ?? 0
  const dem = groupScore(p, G('democracy')) ?? 0
  const mor = groupScore(p, G('morality')) ?? 0
  return [-eco / 2, (sec - dem) / 4, -mor / 2]
}

let ic: { i: Ideology; c: P3 }[] | null = null
export const ideologyCoords = () => (ic ??= IDEOLOGIES.map((i) => ({ i, c: coords(ideologyProfile(i.id)) })))
let fc: { f: Figure; c: P3 }[] | null = null
export const figureCoords = () => (fc ??= FIGURES.map((f) => ({ f, c: coords(refProfile(f)) })))

const d2 = (a: P3, b: P3) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
/** Closest ideology in the cube; `flat` ignores the social dimension (as on the 3x3 map). */
export function nearest(c: P3, flat = false) {
  const m = flat ? (a: P3, b: P3) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 : d2
  return ideologyCoords().reduce((best, x) => (m(x.c, c) < m(best.c, c) ? x : best))
}

export const ROWS = ['Authoritarian', 'Centre', 'Libertarian'] as const
export const COLS = ['Left', 'Centre', 'Right'] as const
// rows split the ideologies into thirds by authority; columns use fixed economic cut-offs
let yCut: [number, number] | null = null
const yCuts = () => { if (!yCut) { const ys = ideologyCoords().map((x) => x.c[1]).sort((a, b) => a - b); yCut = [ys[Math.floor(ys.length / 3)], ys[Math.floor((2 * ys.length) / 3)]] } return yCut }
/** Row (authority) and column (economy) of a point on the 3x3 map. */
export const cell = (c: P3): [number, number] => { const [lo, hi] = yCuts(); return [c[1] > hi ? 0 : c[1] < lo ? 2 : 1, c[0] < -0.3 ? 0 : c[0] > 0.3 ? 2 : 1] }
export function grid() {
  const cells = ROWS.map((_, r) => COLS.map((__, k) => ({ r, k, ideas: [] as { i: Ideology; c: P3 }[], figs: [] as { f: Figure; c: P3 }[] })))
  for (const x of ideologyCoords()) { const [r, k] = cell(x.c); cells[r][k].ideas.push(x) }
  for (const x of figureCoords()) { const [r, k] = cell(x.c); cells[r][k].figs.push(x) }
  // most typical first: closest to the middle of what is in the cell
  for (const row of cells) for (const c of row) {
    const mid = (xs: { c: P3 }[]): P3 => [0, 1, 2].map((j) => xs.reduce((s, x) => s + x.c[j], 0) / Math.max(1, xs.length)) as P3
    const m = mid(c.ideas)
    c.ideas.sort((a, b) => d2(a.c, m) - d2(b.c, m))
    c.figs.sort((a, b) => d2(a.c, m) - d2(b.c, m))
  }
  return cells
}
