import { describe, expect, it } from 'vitest'
import { DIMS, ITEMS, TYPES } from '../data/foreign'
import { decodeF, encodeF, foreignScores, foreignTypes, type FAnswers } from './foreign'

const dot = (w: Partial<Record<string, number>>, v: number[]) => DIMS.reduce((s, d, i) => s + (w[d.id] ?? 0) * v[i], 0)

describe('foreign policy test', () => {
  it('someone answering as each type gets that type first', () => {
    for (const t of TYPES) {
      const a: FAnswers = {}
      for (const it of ITEMS) {
        if (it.kind === 'statement') { const d = dot(it.w, t.v); a[it.id] = Math.max(-2, Math.min(2, Math.round(d / 2))) }
        else {
          const da = dot(it.a.w, t.v), db = dot(it.b.w, t.v), dn = dot(it.neither, t.v) * 2
          const best = Math.max(da * 2, db * 2, dn)
          a[it.id] = best === dn && dn > 0 ? 'n' : da >= db ? 2 : -2
        }
      }
      const top = foreignTypes(foreignScores(a))
      expect(top[0].type.id, `${t.name} got ${top.map((x) => x.type.name + ' ' + x.sim).join(', ')}`).toBe(t.id)
    }
  })
  it('encodes answers in the URL', () => {
    const a: FAnswers = { d1: 2, d5: -1, c3: 'n', c17: -2 }
    expect(decodeF(encodeF(a))).toEqual(a)
  })
})
