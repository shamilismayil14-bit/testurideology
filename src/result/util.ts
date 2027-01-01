import { AXES, IDEOLOGIES, ideologyProfile } from '../lib/scoring'
import { GROUPS, groupScore, type Group } from '../lib/groups'
import { matchPct } from '../lib/scoring'
import type { Profile } from '../lib/types'

export const GROUP_NAME: Record<string, string> = {
  federal: 'Structure', democracy: 'Representation', security: 'Power', militaristic: 'Military', nationalist: 'Nation',
  economy: 'Economy', morality: 'Morality', religion: 'Religion', egalitarian: 'Equality', revolution: 'Change',
  technology: 'Technology', ecology: 'Ecology',
}

/** % toward the first pole (0..100) or null */
export const pct1 = (p: Profile, g: Group) => { const s = groupScore(p, g); return s == null ? null : Math.round(((s + 2) / 4) * 100) }
export function lean(p: Profile, g: Group) {
  const a = pct1(p, g)
  if (a == null) return null
  const side: 0 | 1 = a >= 50 ? 0 : 1
  return { side, pct: side === 0 ? a : 100 - a, a }
}

/** Axis groups used for "close politically / socially / economically / on foreign policy". */
export const DIMENSIONS: { id: string; label: string; axes: string[] }[] = [
  { id: 'pol', label: 'Politically', axes: ['1', '2a', '2b', '2c', '22', '24', '26', '14', '15', '25'] },
  { id: 'soc', label: 'Socially', axes: ['4', '5', '6', '11', '17', '19', '20'] },
  { id: 'eco', label: 'Economically', axes: ['3', '10', '18', '21', '7', '12'] },
  { id: 'for', label: 'On the world', axes: ['8', '9', '13', '16', '23'] },
]

/** Match on a subset of axes, statement by statement, on the same scale as the overall match. */
export function subSim(p: Profile, q: Profile, axes: string[]): number | null {
  let s = 0, n = 0
  for (const ax of AXES) {
    if (!axes.includes(ax.id)) continue
    for (const st of ax.statements) {
      const x = p.answers?.[st.id], y = q.answers?.[st.id]
      if (x == null || y == null) continue
      s += (x - y) ** 2; n++
    }
  }
  if (!n) return null
  return matchPct(s / n, !p.known || !q.known)
}

/** Group scores (0..100 toward first pole) for every ideology, computed once. */
let IDEO_GROUPS: Record<string, number[]> | null = null
export function ideologyGroups() {
  if (!IDEO_GROUPS) {
    IDEO_GROUPS = {}
    for (const g of GROUPS) IDEO_GROUPS[g.id] = IDEOLOGIES.map((i) => pct1(ideologyProfile(i.id), g)).filter((x): x is number => x != null).sort((a, b) => a - b)
  }
  return IDEO_GROUPS
}
export const median = (xs: number[]) => xs[Math.floor(xs.length / 2)]

/** Year of birth (or of the start of the dates) from "1870–1924", "c. 1100–1150", "259–210 BC". */
export function startYear(years: string): number | null {
  const m = years.match(/(\d{1,4})/)
  if (!m) return null
  const y = Number(m[1])
  return /BC|a\.C|BCE/.test(years) ? -y : y
}

/** The 28 axes under the 12 themes they are summed into. */
export const THEME_AXES: Record<string, string[]> = {
  federal: ['1'], democracy: ['2a', '2b', '2c', '22', '24'], security: ['14', '26', '25', '5'], militaristic: ['13'],
  nationalist: ['8', '9', '16', '23'], economy: ['3', '10', '18', '21'], morality: ['4', '11', '20'], religion: ['6'],
  egalitarian: ['19', '17'], revolution: ['15'], technology: ['12'], ecology: ['7'],
}

/** Place on the compass in % from the left and from the top. */
export function compassPoint(p: Profile) {
  const at = (id: string) => lean(p, GROUPS.find((g) => g.id === id)!)?.a
  return { x: 100 - (at('economy') ?? 50), y: 100 - ((at('security') ?? 50) + (100 - (at('democracy') ?? 50))) / 2 }
}
