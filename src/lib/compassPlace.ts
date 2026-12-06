import { compassScore, type CScore } from '../data/compass'
import { IDEOLOGIES, ideologyProfile } from './scoring'

/** Compass statements that have a matching statement in the axes test.
 *  [axes statement id, +1 if agreeing with one means agreeing with the other, -1 if the opposite].
 *  Ideologies have answered every axes statement, so this places them on the compass without new data.
 *  Statements with no close match are left out of the ideologies' scores. */
export const MATCH: Record<string, [string, 1 | -1]> = {
  // economy
  e1: ['18.2', 1], e2: ['3.8', 1], e5: ['3.1', 1], e6: ['3.6', 1], e7: ['19.6', -1], e8: ['3.2', 1], e9: ['3.11', 1],
  e10: ['3.12', 1], e11: ['3.12', 1], e14: ['10.1', 1], e15: ['18.3', 1], e17: ['17.3', 1], e18: ['3.5', -1], e19: ['3.10', 1],
  e21: ['7.4', 1], e22: ['23.5', 1], e23: ['23.2', 1],
  // authority
  a2: ['19.7', 1], a3: ['14.2', 1], a4: ['5.1', 1], a5: ['5.1', 1], a6: ['14.8', -1], a7: ['25.2', -1], a8: ['25.4', -1],
  a9: ['6.4', 1], a11: ['1.5', 1], a12: ['1.8', 1], a13: ['14.5', 1], a14: ['14.3', 1], a17: ['2c.R2', 1], a18: ['8.7', 1],
  a19: ['8.6', 1], a21: ['13.3', 1], a22: ['14.1', 1],
  // social
  s2: ['16.3', 1], s4: ['4.5', -1], s7: ['4.6', 1], s10: ['4.2', 1], s11: ['4.3', -1], s12: ['4.9', 1], s13: ['25.1', 1],
  s14: ['5.4', 1], s16: ['4.7', 1], s17: ['5.11', 1],
}

/** An ideology's compass score, from its axes-test answers. */
export function ideologyCompass(id: string): CScore {
  const ans = ideologyProfile(id).answers ?? {}
  const a: Record<string, number> = {}
  for (const [q, [st, sign]] of Object.entries(MATCH)) { const v = ans[st]; if (v != null) a[q] = v * sign }
  return compassScore(a)
}

let cache: { id: string; s: CScore }[] | null = null
export const allIdeologyCompass = () => (cache ??= IDEOLOGIES.map((i) => ({ id: i.id, s: ideologyCompass(i.id) })))

import { COMPASS_GROUPS, type CGroup } from '../data/compassGroups'
export type PlacedGroup = CGroup & { s: CScore; spread: number }
let gcache: PlacedGroup[] | null = null
/** Each group at the average position of its members, with how widely they spread (for the circle size). */
export function placedGroups(): PlacedGroup[] {
  if (gcache) return gcache
  const pos = Object.fromEntries(allIdeologyCompass().map((x) => [x.id, x.s]))
  gcache = COMPASS_GROUPS.map((g) => {
    const ps = g.members.map((m) => pos[m])
    const avg = (k: keyof CScore) => Math.round((ps.reduce((t, p) => t + p[k], 0) / ps.length) * 10) / 10
    const s = { econ: avg('econ'), auth: avg('auth'), social: avg('social') }
    const spread = Math.sqrt(ps.reduce((t, p) => t + (p.econ - s.econ) ** 2 + (p.auth - s.auth) ** 2, 0) / ps.length)
    return { ...g, s, spread }
  })
  return gcache
}
/** Groups closest to a compass score, using all three axes. */
export function closestGroups(me: CScore, n = 3) {
  return placedGroups().map((g) => ({ g, d: Math.sqrt((g.s.econ - me.econ) ** 2 + (g.s.auth - me.auth) ** 2 + (g.s.social - me.social) ** 2) }))
    .sort((a, b) => a.d - b.d).slice(0, n)
}
