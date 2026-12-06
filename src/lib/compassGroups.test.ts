import { expect, it } from 'vitest'
import { COMPASS_GROUPS } from '../data/compassGroups'
import { IDEOLOGIES } from './scoring'
import { placedGroups } from './compassPlace'
it('every ideology is in exactly one compass group', () => {
  const all = COMPASS_GROUPS.flatMap((g) => g.members)
  expect(new Set(all).size).toBe(all.length)
  expect(IDEOLOGIES.filter((i) => !all.includes(i.id)).map((i) => i.name)).toEqual([])
  expect(all.filter((id) => !IDEOLOGIES.some((i) => i.id === id))).toEqual([])
})
it('groups are reasonably tight', () => {
  for (const g of placedGroups()) expect(g.spread, g.name).toBeLessThan(4)
})
