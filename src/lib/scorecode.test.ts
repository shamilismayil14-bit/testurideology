import { expect, it } from 'vitest'
import { encodeScores, decodeScores } from './scorecode'
import { ideologyProfile } from './scoring'
it('score code round-trips (to 0.1) and keeps the regime', () => {
  for (const id of ['I051', 'I098', 'I006', 'I124']) {
    const p = ideologyProfile(id)
    const q = decodeScores(encodeScores(p))!
    expect(q.regime).toBe(p.regime)
    for (const k of Object.keys(p.axes)) if (p.axes[k].score != null) expect(Math.abs(q.axes[k].score! - p.axes[k].score!)).toBeLessThanOrEqual(0.0501)
  }
  expect(encodeScores(ideologyProfile('I051')).length).toBeLessThan(40)
})
