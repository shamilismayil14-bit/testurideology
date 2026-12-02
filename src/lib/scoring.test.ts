import { describe, expect, it } from 'vitest'
import figures from '../../test-fixtures/figures.json'
import { AXES, IDEOLOGIES, IDEOLOGY_BY_ID, closestIdeologies, ideologyProfile, pctFirstPole, profileOf, scoreAxis } from './scoring'

describe('plan 5a: answer scale and scoring', () => {
  it('worked example: -2,-1,+1,0,-1 (direction +1) = -0.6 = 35% / 65%', () => {
    const axis = { ...AXES[0], statements: ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, text: id, facet: 'F', dir: 1 })) }
    const s = scoreAxis(axis, { statements: { a: -2, b: -1, c: 1, d: 0, e: -1 }, ladder: {} })
    expect(s.score).toBe(-0.6)
    expect(pctFirstPole(s.score!)).toBe(35)
  })
  it("don't know is excluded, not counted as 0", () => {
    const axis = { ...AXES[0], statements: ['a', 'b'].map((id) => ({ id, text: id, facet: 'F', dir: 1 })) }
    expect(scoreAxis(axis, { statements: { a: 2 }, ladder: {} }).score).toBe(2)
  })
})

describe('plan 5c: regime check values (ideology workbook v9)', () => {
  const by = (name: string) => IDEOLOGIES.find((i) => i.name === name)!.id
  const cases: [string, string][] = [
    ['National conservatism', 'Illiberal democracy'],
    ['Radical right populism', 'Illiberal democracy'],
    ['Identitarianism', 'Illiberal democracy'],
    ['Marxism-Leninism', 'One-party democracy'],
    ['Juche', 'One-party democracy'],
    ['Orthodox Marxism', 'Representative democracy'],
    ['Italian fascism', 'Leader principle'],
  ]
  for (const [n, r] of cases) it(`${n} -> ${r}`, () => expect(ideologyProfile(by(n)).regime).toBe(r))
})

describe('historical figures land on their expected ideology and regime', () => {
  for (const f of figures) {
    it(f.name, () => {
      const p = profileOf({ statements: f.answers as Record<string, number>, ladder: {} })
      expect(p.regime).toBe(f.expectedRegime)
      const top = closestIdeologies(p, 5).map((x) => x.ideology.id)
      expect(f.expectedIdeologies.some((e) => top.includes(e)), `${f.name}: top5 ${top.map((t) => IDEOLOGY_BY_ID[t].name)}`).toBe(true)
    })
  }
})

describe('social democrat who favours common ownership of land still lands on social democracy', () => {
  it('works', () => {
    const sd = IDEOLOGIES.find((i) => i.name === 'Social democracy')!
    const p = profileOf({ statements: { ...sd.answers, '3.6': 2 }, ladder: {} })
    const top = closestIdeologies(p, 3).map((x) => x.ideology.name)
    expect(top).toContain('Social democracy')
  })
})
