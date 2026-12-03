import { describe, expect, it } from 'vitest'
import { SORTER, isResult, pathTo, replay, SKIP, extrasFor } from './flow'
import { IDEOLOGIES, IDEOLOGY_BY_ID } from './scoring'

describe('sorter: build checks', () => {
  const seen = new Set<string>()
  const results = new Set<string>()
  const walk = (id: string) => {
    if (seen.has(id)) return
    seen.add(id)
    for (const o of SORTER.nodes[id].options) (isResult(o.to) ? results.add(o.to) : walk(o.to))
  }
  walk(SORTER.root)

  it('every target exists', () => {
    for (const [id, n] of Object.entries(SORTER.nodes))
      for (const o of n.options) expect(isResult(o.to) ? IDEOLOGY_BY_ID[o.to] : SORTER.nodes[o.to], `${id} → ${o.to}`).toBeTruthy()
  })
  it('no question is unreachable', () => {
    expect(Object.keys(SORTER.nodes).filter((id) => !seen.has(id))).toEqual([])
  })
  it('every ideology can be reached', () => {
    expect(IDEOLOGIES.filter((i) => !results.has(i.id)).map((i) => i.name)).toEqual([])
  })
  it('every question has an explanation', () => {
    for (const [id, n] of Object.entries(SORTER.nodes)) expect(n.help.length, id).toBeGreaterThan(10)
  })
})

describe('sorter: paths', () => {
  const answers = (id: string) => pathTo(id)!.map((s) => s.choice)
  it('a feudal monarchist whose politics rest on faith reaches feudal monarchy', () => {
    // religion is the foundation → Christianity → king by God's grace → full power → feudal
    const s = replay([0, 0, 0, 0, 0])
    expect(s.ideologyId).toBe('I020')
  })
  it('a feudal monarchist without religion also reaches it', () => {
    const s = replay(answers('I020'))
    expect(s.ideologyId).toBe('I020')
  })
  it('a social democrat who rejects private ownership still lands on social democracy', () => {
    // no religion → no private ownership → state yes → elections → capitalism not fully replaced
    expect(replay([2, 2, 0, 0, 1]).ideologyId).toBe('I015')
  })
  it('a socialist feminist who is not a Marxist feminist gets "socialist feminist"', () => {
    const base = answers('I042')
    const xs = extrasFor('I042')
    const women = xs.findIndex((x) => x.id === 'women')
    const yes = xs[women].options.findIndex((o) => o.label === 'Yes')
    const choices = [...base, ...xs.map((_, i) => (i === women ? yes : xs[i].options.length - 1))]
    const s = replay(choices)
    expect(s.done).toBe(true)
    expect(s.modifiers).toEqual(['socialist feminist'])
  })
  it('extras can be skipped', () => {
    const s = replay([...answers('I063'), SKIP])
    expect(s.done).toBe(true)
    expect(s.ideologyId).toBe('I063')
  })
  it('no path is longer than 10 questions', () => {
    for (const i of IDEOLOGIES) expect(pathTo(i.id)!.length, i.name).toBeLessThanOrEqual(10)
  })
})
