import { describe, expect, it } from 'vitest'
import { IDEOLOGIES, profileOf, similarity } from './scoring'
import { encodeAnswers, packAnswers, unpackAnswers } from './codec'
import { nextFollowup } from './followup'
import type { AnswerSet } from './types'

describe('share links and follow-ups', () => {
  it('packs and unpacks answers exactly', () => {
    const a: AnswerSet = { statements: { '1.1': 2, '1.4': -2, '3.5': 0, '26.6': 1 }, ladder: { '20': 'change' } }
    const b = unpackAnswers(packAnswers(a))
    expect(encodeAnswers(b)).toBe(encodeAnswers(a))
  })
  it('an ideology matches itself 100% statement by statement', () => {
    const i = IDEOLOGIES[0]
    const st = Object.fromEntries(Object.entries(i.answers).filter(([, v]) => v != null)) as Record<string, number>
    expect(similarity(profileOf({ statements: st, ladder: {} }), profileOf({ statements: st, ladder: {} }))).toBe(100)
  })
  it('follow-ups only ask unanswered statements and stop at the limit', () => {
    const a: AnswerSet = { statements: { '3.5': 2, '6.6': 2 }, ladder: {} }
    const f = nextFollowup(a, [], 0, 6)
    if (f) expect(a.statements[f.s.id]).toBeUndefined()
    expect(nextFollowup(a, [], 6, 6)).toBeNull()
  })
})
