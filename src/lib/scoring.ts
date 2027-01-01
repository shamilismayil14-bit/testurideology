import type { AnswerSet, Axis, AxisScore, FacetScore, Ideology, Profile } from './types'
import axesData from '../data/axes.json'
import ideologiesData from '../data/ideologies.json'
import spectrumData from '../data/spectrum.json'
import { TOPIC_BY_ID, knownOf } from './stances'
import { fitsFaith } from './faith'

export const AXES = axesData as Axis[]
const SPECTRUM = spectrumData as Record<string, string>
export const IDEOLOGIES = (ideologiesData as Omit<Ideology, 'spectrum'>[]).map((i) => ({ ...i, spectrum: SPECTRUM[i.id] ?? '' })) as Ideology[]
export const SPECTRA = ['Radical left', 'Left', 'Centre-left', 'Centre', 'Centre-right', 'Right', 'Far right', 'Third Position', 'Libertarian', 'Anarchist']
/** "Socialism · Radical left" */
export const familyLabel = (i: Ideology) => (i.spectrum ? `${i.family} · ${i.spectrum}` : i.family)
export const AXIS_BY_ID: Record<string, Axis> = Object.fromEntries(AXES.map((a) => [a.id, a]))
export const IDEOLOGY_BY_ID: Record<string, Ideology> = Object.fromEntries(IDEOLOGIES.map((i) => [i.id, i]))
export const IDEOLOGY_BY_SLUG: Record<string, Ideology> = Object.fromEntries(IDEOLOGIES.map((i) => [i.slug, i]))

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
const round2 = (x: number) => Math.round(x * 100) / 100

/** Percentage toward the first pole: (score + 2) / 4 * 100 (plan 5a). */
export const pctFirstPole = (score: number) => Math.round(((score + 2) / 4) * 100)

function confidence(n: number, values: number[], ladder: boolean): AxisScore['confidence'] {
  if (ladder) return 'low'
  if (n === 0) return 'none'
  if (n === 1) return 'low'
  const m = mean(values)!
  const sd = Math.sqrt(values.reduce((a, v) => a + (v - m) ** 2, 0) / values.length)
  if (n >= 4 && sd <= 1.25) return 'high'
  return 'medium'
}

/** Score one axis exactly as plan 5a: statement score = answer x direction; facet = mean; axis = mean of facets. */
export function scoreAxis(axis: Axis, a: AnswerSet): AxisScore {
  const lad = a.ladder[axis.id]
  if (axis.kind === 'two-pole') {
    if (typeof lad === 'number') return { axisId: axis.id, score: lad, position: null, facets: [], n: 1, confidence: 'low' }
    const byFacet = new Map<string, number[]>()
    const all: number[] = []
    for (const s of axis.statements) {
      if (s.reportOnly) continue
      const v = a.statements[s.id]
      if (v === undefined || v === null) continue
      const sc = v * (s.dir ?? 1)
      all.push(sc)
      if (!byFacet.has(s.facet)) byFacet.set(s.facet, [])
      byFacet.get(s.facet)!.push(sc)
    }
    const facetNames = [...new Set(axis.statements.filter((s) => !s.reportOnly).map((s) => s.facet))]
    const facets: FacetScore[] = facetNames.map((f) => {
      const xs = byFacet.get(f) ?? []
      return { name: f, score: xs.length ? round2(mean(xs)!) : null, n: xs.length }
    })
    const fm = facets.filter((f) => f.score !== null).map((f) => mean(byFacet.get(f.name)!)!)
    const score = fm.length ? round2(mean(fm)!) : null
    return { axisId: axis.id, score, position: null, facets, n: all.length, confidence: confidence(all.length, all, false) }
  }
  // position axis: the position whose statements are agreed with most
  if (typeof lad === 'string') return { axisId: axis.id, score: null, position: lad, facets: [], n: 1, confidence: 'low' }
  const positions = axis.positions ?? []
  const facets: FacetScore[] = positions.map((p) => {
    const xs = axis.statements.filter((s) => s.position === p).map((s) => a.statements[s.id]).filter((v) => v !== undefined && v !== null) as number[]
    return { name: p, score: xs.length ? round2(mean(xs)!) : null, n: xs.length }
  })
  const answered = facets.filter((f) => f.score !== null)
  const n = answered.reduce((t, f) => t + f.n, 0)
  let position: string | null = null
  if (answered.length) {
    const best = Math.max(...answered.map((f) => f.score!))
    position = answered.find((f) => f.score === best)!.name
  }
  return { axisId: axis.id, score: null, position, facets, n, confidence: n >= 4 ? 'high' : n >= 2 ? 'medium' : n ? 'low' : 'none' }
}

const BASIS_KEYS: [string, string][] = [
  ['2b.R1', 'Birth'], ['2b.R2', 'Property'], ['2b.R3', 'Wealth'], ['2b.R4', 'Expertise'], ['2b.R5', 'Force'], ['2b.R6', 'God'], ['2b.R7', 'Nation'],
]
export function basisOf(a: AnswerSet): string {
  const vals = BASIS_KEYS.map(([k, n]) => [a.statements[k], n] as [number | undefined, string]).filter(([v]) => typeof v === 'number') as [number, string][]
  if (!vals.length) return ''
  const max = Math.max(...vals.map(([v]) => v))
  if (max <= 0) return 'None'
  return vals.find(([v]) => v === max)![1]
}
export function partyOf(a: AnswerSet): string {
  const m = a.statements['2c.R1'], o = a.statements['2c.R2']
  if (m === undefined && o === undefined) return ''
  const M = m ?? 0, O = o ?? 0
  if (M <= 0 && O <= 0) return 'No parties'
  return O > M ? 'One-party' : 'Multi-party'
}

/** Regime name, plan 5c. */
export function regimeName(ax: Record<string, AxisScore>, basis: string, party: string): string {
  const B = ax['2a']?.score, S = ax['2b']?.score, A = ax['2c']?.score
  if (B == null || S == null || A == null) return ''
  const breadth = B >= 1.5 ? 'all' : B >= 0.5 ? 'many' : B >= -1.25 ? 'few' : 'one'
  const elected = S >= 0.5
  const b = basis || 'None'
  let r: string
  if (breadth === 'all') r = party === 'No parties' ? 'Direct democracy / no rulers' : 'Council or direct democracy'
  else if (breadth === 'many') {
    if (elected) {
      const P = ax['26']?.score, F = ax['14']?.score
      if (A < 0) r = 'Illiberal democracy'
      else if (party === 'One-party') r = 'One-party democracy'
      else if (P != null && F != null && P < 0 && F < 0) r = 'Illiberal democracy'
      else r = 'Representative democracy'
    } else r = b === 'Property' && party === 'No parties' ? 'Market anarchy (private law)' : 'Limited franchise'
  } else if (breadth === 'few') {
    if (elected) r = 'Elected elite rule'
    else r = ({ Birth: 'Aristocracy', God: 'Hierocracy', Force: 'Military junta', Expertise: 'Technocracy', Wealth: 'Plutocracy / corporatocracy', Property: 'Limited franchise', Nation: 'Leader principle' } as Record<string, string>)[b] ?? 'Oligarchy'
  } else {
    if (elected) r = 'Caesarism (elected strongman)'
    else r = ({ Birth: 'Absolute monarchy', God: 'Theocratic supreme leader', Force: 'Military dictatorship', Nation: 'Leader principle', Wealth: 'CEO-monarchy', Expertise: 'Enlightened despotism' } as Record<string, string>)[b] ?? 'Autocracy'
  }
  const H = ax['22']?.score
  if (H != null && H >= 1 && (breadth === 'many' || breadth === 'all')) r += ' (with monarch)'
  return r
}

export function profileOf(a: AnswerSet): Profile {
  const axes: Record<string, AxisScore> = {}
  for (const ax of AXES) axes[ax.id] = scoreAxis(ax, a)
  const basis = basisOf(a), party = partyOf(a)
  return { axes, basis, party, regime: regimeName(axes, basis, party), answers: a.statements, pos: a.pos, faith: a.faith, regions: a.regions }
}

const ideologyProfiles = new Map<string, Profile>()
export function ideologyProfile(id: string): Profile {
  if (!ideologyProfiles.has(id)) ideologyProfiles.set(id, { ...profileOf({ statements: IDEOLOGY_BY_ID[id].answers, ladder: {} }), known: knownOf(`i:${IDEOLOGY_BY_ID[id].slug}`, 0.5) })
  return ideologyProfiles.get(id)!
}

export const TWO_POLE_AXES = AXES.filter((a) => a.kind === 'two-pole').map((a) => a.id)
const WEIGHT: Record<AxisScore['confidence'], number> = { high: 1, medium: 0.75, low: 0.5, none: 0 }

/** Similarity 0..100 = 100 x (1 - RMS distance / 4).
 *  Statement by statement where both sides' answers are known: on each axis, the average squared difference
 *  between your answer and theirs on the statements you both answered. Each axis then counts once, so an axis
 *  with many statements does not outweigh the others. Where there are no shared statements on an axis (a
 *  shared link holds only scores, or the short test's single-choice questions), the axis scores are compared. */
/** Average answer gap (on the -2..+2 scale) that counts as a 0 % match. */
export const SPREAD = 2.5

/** Average squared distance to a percentage. Entries on the site are compared by distance, which keeps them well apart.
 *  A person is compared by squared distance: nobody answers 221 statements exactly like a theory, so small differences cost
 *  little and big ones a lot. The order of matches is the same either way. */
const matchExact = (ms: number, person: boolean) => Math.max(0, 100 * (1 - (person ? ms / SPREAD ** 2 : Math.sqrt(ms) / SPREAD)))
export const matchPct = (ms: number, person: boolean) => Math.round(matchExact(ms, person))

export const similarity = (p: Profile, q: Profile): number | null => { const s = exactSimilarity(p, q); return s == null ? null : Math.round(s) }
/** Unrounded, for putting matches in order. */
export function exactSimilarity(p: Profile, q: Profile): number | null {
  let sw = 0, s = 0
  for (const ax of AXES) {
    let n = 0, d = 0
    if (p.answers && q.answers) {
      for (const st of ax.statements) {
        const x = p.answers[st.id], y = q.answers[st.id]
        if (x == null || y == null) continue
        n++; d += (x - y) ** 2
      }
    }
    if (n) { sw += 1; s += d / n; continue }
    if (ax.kind !== 'two-pole') continue
    const x = p.axes[ax.id], y = q.axes[ax.id]
    if (x?.score == null || y?.score == null) continue
    const w = WEIGHT[x.confidence]
    sw += w; s += w * (x.score - y.score) ** 2
  }
  // sides a person took in conflicts and issues work like extra, lighter axes. A side we only estimate counts half,
  // and ideologies move half as much as people, parties and countries, because they are mostly about the axes.
  const mine = p.pos ? p : q.pos ? q : null, other = mine === p ? q : p
  const known = other.known ?? (other.pos ? { v: other.pos, est: {} as Record<string, true>, weight: 1 } : undefined)
  if (mine && known) {
    for (const [id, x] of Object.entries(mine.pos!)) {
      const y = known.v[id]
      if (y === undefined || !TOPIC_BY_ID[id]) continue
      const w = TOPIC_BY_ID[id].weight * known.weight * (known.est[id] ? 0.5 : 1)
      sw += w; s += w * (x - y) ** 2
    }
  }
  if (!sw) return null
  // 2.5 points apart on average (about where opposite camps sit) counts as 0 %, so matches spread out instead of bunching at 50-90 %
  return matchExact(s / sw, !p.known || !q.known)
}

export function closestIdeologies(p: Profile, k = 5, exclude?: string) {
  // someone who gave their religion is not matched with the politics of another one
  return IDEOLOGIES.filter((i) => i.id !== exclude && fitsFaith(i.id, p.faith))
    .map((i) => ({ ideology: i, sim: exactSimilarity(p, ideologyProfile(i.id)) ?? 0 }))
    .sort((a, b) => b.sim - a.sim)
    .slice(0, k)
    .map((x) => ({ ...x, sim: Math.round(x.sim) }))
}
