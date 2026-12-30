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

import { decodeAnswers as dA, encodeAnswers as eA, packAnswers as pA, unpackAnswers as uA } from './codec'
it('exact slider answers survive links and packing', () => {
  const a = { statements: { '1.1': 0.56, '3.2': -1.92, '4.1': 2, '6.1': -2 }, ladder: {} }
  const back = dA(eA(a))
  expect(back.statements['1.1']).toBeCloseTo(0.56, 5)
  expect(back.statements['3.2']).toBeCloseTo(-1.92, 5)
  expect(back.statements['4.1']).toBe(2)
  expect(Object.keys(back.statements).length).toBe(4)
  const p = uA(pA(a))
  expect(p.statements['1.1']).toBeCloseTo(0.56, 5)
  expect(eA({ statements: { '1.1': 1 }, ladder: {} }).startsWith('~')).toBe(false)
})

import { closestIdeologies, IDEOLOGY_BY_ID as BY } from './scoring'
import { FIGURES, refProfile } from './refs'
import { REGIONS, regionsOf } from './regions'
import { ENTITIES } from './entities'
import { TOPICS, knownOf, setSide, sideOf } from './stances'
it('religion, regions and sides survive links and packing', () => {
  const a: AnswerSet = { statements: { '1.1': 1 }, ladder: { '20': 'change' }, pos: { pal: 1.6, gun: -2, cld: 0 }, faith: 'muslim', regions: ['cc', 'me'] }
  for (const b of [dA(eA(a)), uA(pA(a)), dA(eA({ ...a, statements: { '1.1': 0.56 } }))]) {
    expect(b.pos!.pal).toBeCloseTo(1.6, 5); expect(b.pos!.gun).toBe(-2); expect(b.pos!.cld).toBe(0)
    expect(b.faith).toBe('muslim'); expect(b.regions).toEqual(['cc', 'me']); expect(b.ladder['20']).toBe('change')
  }
  expect(eA({ statements: { '1.1': 1 }, ladder: {} })).not.toContain('!')
})
it('an issue slider answers its statement, the right way round', () => {
  const t = TOPICS.find((x) => x.id === 'tra')!
  const a = setSide({ statements: {}, ladder: {} }, t, 2)
  expect(a.statements['4.3']).toBe(-2); expect(sideOf(a, t)).toBe(2)
})
it('sides move matches: taking the Soviet side brings Stalin closer and Reagan further', () => {
  const st = Object.fromEntries(Object.entries(BY.I051.answers).filter(([, v]) => v != null)) as Record<string, number>
  const f = (id: string) => refProfile(FIGURES.find((x) => x.id === id)!)
  const base = profileOf({ statements: st, ladder: {} }), sided = profileOf({ statements: st, ladder: {}, pos: { cld: 2, rus: 2, kor: 2 } })
  expect(similarity(sided, f('stalin'))!).toBeGreaterThanOrEqual(similarity(base, f('stalin'))!)
  expect(similarity(sided, f('reagan'))!).toBeLessThanOrEqual(similarity(base, f('reagan'))!)
})
it('another religion\'s politics is left out', () => {
  const st = Object.fromEntries(Object.entries(BY.I115.answers).filter(([, v]) => v != null)) as Record<string, number>
  expect(closestIdeologies(profileOf({ statements: st, ladder: {} }), 1)[0].ideology.id).toBe('I115')
  expect(closestIdeologies(profileOf({ statements: st, ladder: {}, faith: 'muslim' }), 5).map((x) => x.ideology.id)).not.toContain('I115')
})
it('every entry has sides data, and every country and figure a region', () => {
  expect(ENTITIES.filter((e) => !knownOf(e.key, 1)).map((e) => e.key)).toEqual([])
  expect(ENTITIES.filter((e) => e.kind !== 'ideology' && !regionsOf(e.key)[0]).map((e) => e.key)).toEqual([])
  expect(REGIONS.length).toBe(16)
})
