import { describe, expect, it } from 'vitest'
import { FLOWS, replay } from './flow'
import { IDEOLOGY_BY_ID } from './scoring'

describe('flows: build-time checks (plan section 4)', () => {
  const reachable = new Set<string>()
  const starts = [...Object.values(FLOWS.roots), ...Object.values(FLOWS.entries).flatMap((e) => Object.values(e))]
  const walk = (id: string) => {
    if (reachable.has(id)) return
    reachable.add(id)
    for (const o of FLOWS.nodes[id].options) if (o.next) walk(o.next)
  }
  starts.forEach(walk)

  it('every option has exactly one target', () => {
    for (const n of Object.values(FLOWS.nodes))
      for (const o of n.options) expect([o.next, o.result, o.family].filter(Boolean).length, `${n.id} / ${o.label}`).toBe(1)
  })
  it('no node is unreachable', () => {
    expect(Object.keys(FLOWS.nodes).filter((id) => !reachable.has(id))).toEqual([])
  })
  it('every result is a known ideology', () => {
    for (const n of Object.values(FLOWS.nodes)) for (const o of n.options) if ('result' in o) expect(IDEOLOGY_BY_ID[o.result!], o.resultName).toBeTruthy()
  })
  it('every family result leads to a family tree', () => {
    for (const n of Object.values(FLOWS.nodes))
      for (const o of n.options) if (o.family) expect(o.family.start ? FLOWS.entries[o.family.family][o.family.start] : FLOWS.roots[o.family.family]).toBeTruthy()
  })
  it('a Trotskyist path ends with modifiers', () => {
    // Socialism; state exists; no nation/religion; laws of history; programme; vanguard yes; not in one country; degenerated; independent parties
    let s = replay([1, 1, 0], 'medium')
    expect(s.family).toBe('Socialism')
    const path = [1, 1, 1, 0, 0, 0]
    s = replay([1, 1, 0, ...path], 'medium')
    expect(s.ideologyName).toBe('Orthodox Trotskyism')
    s = replay([1, 1, 0, ...path, 0, 1, 1, 1, 1, 1, 1], 'medium')
    expect(s.done).toBe(true)
    expect(s.modifiers).toEqual(['eco-socialist'])
  })
})
