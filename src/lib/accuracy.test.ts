import { expect, test } from 'vitest'
import { AXES, IDEOLOGIES, closestIdeologies, profileOf } from './scoring'
import { nextFollowup, FOLLOWUPS } from './followup'

// Each ideology takes a test with its own answers: how often does it come out first?
function accuracy(mode: 'short' | 'medium' | 'long') {
  let hit = 0
  for (const i of IDEOLOGIES) {
    const ids = AXES.flatMap((a) => (mode === 'long' ? a.statements.map((s) => s.id) : mode === 'medium' ? a.medium ?? [] : a.short ?? []))
    const st: Record<string, number> = {}
    for (const id of ids) if (i.answers[id] != null) st[id] = i.answers[id]
    const a = { statements: st, ladder: {} }
    for (let n = 0; n < FOLLOWUPS[mode]; n++) {
      const f = nextFollowup(a, [], n, FOLLOWUPS[mode])
      if (!f || i.answers[f.s.id] == null) break
      a.statements[f.s.id] = i.answers[f.s.id]
    }
    if (closestIdeologies(profileOf(a), 1)[0].ideology.id === i.id) hit++
  }
  return hit / IDEOLOGIES.length
}

test('every ideology can be told apart by the tests', () => {
  expect(accuracy('short')).toBeGreaterThanOrEqual(0.95)
  expect(accuracy('medium')).toBeGreaterThanOrEqual(0.98)
  expect(accuracy('long')).toBe(1)
})

test('no two ideologies have identical answers', () => {
  const keys = IDEOLOGIES.map((i) => JSON.stringify(Object.entries(i.answers).sort()))
  expect(new Set(keys).size).toBe(IDEOLOGIES.length)
})
