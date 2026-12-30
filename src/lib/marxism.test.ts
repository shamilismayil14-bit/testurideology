import { expect, it } from 'vitest'
import { FIGURES, refProfile } from './refs'
import { IDEOLOGIES, closestIdeologies, similarity } from './scoring'

const P = (id: string) => refProfile(FIGURES.find((f) => f.id === id)!)
it('Marx, Engels and Lenin are closer to Stalin than to Trotsky, and closest to Marxism-Leninism', () => {
  for (const id of ['marx', 'engels', 'lenin']) {
    expect(similarity(P(id), P('stalin'))!, id).toBeGreaterThan(similarity(P(id), P('trotsky'))!)
    expect(closestIdeologies(P(id), 1)[0].ideology.name, id).toBe('Marxism-Leninism')
  }
})
it('classical Marxism is not an ideology of its own', () => {
  expect(IDEOLOGIES.some((i) => /classical marxism/i.test(i.name))).toBe(false)
})
