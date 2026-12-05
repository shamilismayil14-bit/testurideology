import { expect, test } from 'vitest'
import { IDEOLOGIES, ideologyProfile } from './scoring'
import { FIGURES, refProfile } from './refs'
import { takeIdeologyTest } from './selftest'

test('nearly every ideology gets itself when it takes the ideology test', () => {
  const ok = IDEOLOGIES.filter((i) => takeIdeologyTest(ideologyProfile(i.id)).id === i.id).length
  expect(ok / IDEOLOGIES.length).toBeGreaterThanOrEqual(0.9)
})

test('figures land where expected', () => {
  const r = (id: string) => takeIdeologyTest(refProfile(FIGURES.find((f) => f.id === id)!)).id
  expect(r('lenin')).toBe('I051')
  expect(r('hitler')).toBe('I098')
  expect(r('pendleton')).toBe('I051')
})
