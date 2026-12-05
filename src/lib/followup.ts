import type { AnswerSet, Statement } from './types'
import { AXES, IDEOLOGIES, closestIdeologies, profileOf } from './scoring'

/** How many follow-up questions each test may add at the end. */
export const FOLLOWUPS = { short: 6, medium: 5, long: 0 } as const

const STATEMENT = new Map<string, { s: Statement; axisId: string }>(
  AXES.flatMap((a) => a.statements.map((s) => [s.id, { s, axisId: a.id }] as const)),
)

/**
 * After the main questions: if your closest ideologies are close together, pick the statement you have not
 * answered on which they disagree most (for example whether one party should lead, or whether laws should
 * follow religious law). Returns null when the leader is clear or there is nothing left to ask.
 */
export function nextFollowup(a: AnswerSet, skipped: string[], asked: number, max: number) {
  if (asked >= max) return null
  const p = profileOf(a)
  const top = closestIdeologies(p, 6)
  if (top.length < 2 || top[0].sim - top[1].sim >= 13) return null
  // the contenders: everyone within 13 points of the leader (at most 5)
  const rivals = top.filter((t) => top[0].sim - t.sim < 13).slice(0, 5)
  if (rivals.length < 2) return null
  const skip = new Set(skipped)
  let best: { id: string; spread: number } | null = null
  for (const [id] of STATEMENT) {
    if (a.statements[id] !== undefined || skip.has(id)) continue
    const vals = rivals.map((r) => r.ideology.answers[id]).filter((v): v is number => v != null)
    if (vals.length < 2) continue
    // disagreement among the contenders, counting the two leaders double
    const lead = [rivals[0], rivals[1]].map((r) => r.ideology.answers[id])
    const spread = Math.max(...vals) - Math.min(...vals) + (lead[0] != null && lead[1] != null ? Math.abs(lead[0] - lead[1]) : 0)
    if (!best || spread > best.spread) best = { id, spread }
  }
  if (!best || best.spread < 2) return null
  const hit = STATEMENT.get(best.id)!
  return { type: 'statement' as const, axisId: hit.axisId, s: hit.s, followup: true as const, rivals: rivals.map((r) => r.ideology.id) }
}

export const _forTests = { IDEOLOGIES }
