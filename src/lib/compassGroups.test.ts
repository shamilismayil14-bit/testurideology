import { expect, it } from 'vitest'
import { COMPASS_GROUPS, LEFT_OUT } from '../data/compassGroups'
import { IDEOLOGIES } from './scoring'
it('every ideology is in exactly one compass group or deliberately left out', () => {
  const all = [...COMPASS_GROUPS.flatMap((g) => g.members), ...LEFT_OUT]
  expect(new Set(all).size).toBe(all.length)
  expect(IDEOLOGIES.filter((i) => !all.includes(i.id)).map((i) => i.name)).toEqual([])
  expect(all.filter((id) => !IDEOLOGIES.some((i) => i.id === id))).toEqual([])
})
