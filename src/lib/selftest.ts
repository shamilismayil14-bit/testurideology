import { ideologyProfile, similarity } from './scoring'
import type { Profile } from './types'
import { SORTER, isResult } from './flow'
import FOREIGN_REFS from '../data/foreignRefs.json'
import { decodeF, foreignScores, foreignTypes, type FAnswers } from './foreign'

/** Every ideology the ideology test can reach from a node. */
const reach = new Map<string, string[]>()
function reachable(to: string): string[] {
  if (isResult(to)) return [to]
  if (!reach.has(to)) {
    reach.set(to, [])
    reach.set(to, [...new Set(SORTER.nodes[to].options.flatMap((o) => reachable(o.to)))])
  }
  return reach.get(to)!
}

const sims = new Map<Profile, Map<string, number>>()
function simTo(p: Profile, id: string): number {
  if (!sims.has(p)) sims.set(p, new Map())
  const m = sims.get(p)!
  if (!m.has(id)) m.set(id, similarity(p, ideologyProfile(id)) ?? 0)
  return m.get(id)!
}
/** How well an option fits: the average match with the closest few ideologies behind it. */
function fit(p: Profile, to: string, k = 2): number {
  const s = reachable(to).map((id) => simTo(p, id)).sort((a, b) => b - a).slice(0, k)
  return s.reduce((a, b) => a + b, 0) / s.length
}

export interface SelfTestStep { q: string; answer: string }

/**
 * Run a profile through the ideology test: at every question it picks the answer whose closest few ideologies answer
 * the statements most like it does. That is how someone with these views would most likely answer.
 */
export function takeIdeologyTest(p: Profile): { id: string; steps: SelfTestStep[] } {
  let node = SORTER.root
  const steps: SelfTestStep[] = []
  for (let guard = 0; guard < 40; guard++) {
    const n = SORTER.nodes[node]
    let best = n.options[0], bestSim = -1
    for (const o of n.options) {
      const s = fit(p, o.to)
      if (s > bestSim) { bestSim = s; best = o }
    }
    steps.push({ q: n.q, answer: best.label })
    if (isResult(best.to)) return { id: best.to, steps }
    node = best.to
  }
  return { id: '', steps }
}

const FR = FOREIGN_REFS as Record<string, string>
/** Foreign policy answers set by hand for an entry ('i:slug', 'f:id', 'c:id', 'p:id'), if there are any yet. */
export function foreignOf(key: string): { answers: FAnswers; top: ReturnType<typeof foreignTypes>[number] } | null {
  const enc = FR[key]
  if (!enc) return null
  const answers = decodeF(enc)
  return { answers, top: foreignTypes(foreignScores(answers))[0] }
}
