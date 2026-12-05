import { DIMS, ITEMS, TYPES, type Dim } from '../data/foreign'

/** An answer: -2..+2 (for conflicts, + = the first side), 'n' = neither side, or missing = don't know. */
export type FAnswer = number | 'n'
export type FAnswers = Record<string, FAnswer>

/** Each dimension, -2..+2 toward its first pole: weighted average of the answers that touch it. */
export function foreignScores(a: FAnswers): Record<Dim, number | null> {
  const num: Record<string, number> = {}, den: Record<string, number> = {}
  const add = (w: Partial<Record<Dim, number>>, k: number) => {
    for (const [d, x] of Object.entries(w)) { num[d] = (num[d] ?? 0) + k * x!; den[d] = (den[d] ?? 0) + Math.abs(x!) }
  }
  for (const it of ITEMS) {
    const v = a[it.id]
    if (v === undefined) continue
    if (it.kind === 'statement') { if (v !== 'n') add(it.w, v); continue }
    if (v === 'n') { add(it.neither, 2); continue }
    // a side counts its own weights (full when chosen, half when leaning); the weights are toward each side's case
    if (v > 0) add(it.a.w, v)
    else if (v < 0) add(it.b.w, -v)
  }
  const out = {} as Record<Dim, number | null>
  for (const d of DIMS) out[d.id] = den[d.id] ? Math.max(-2, Math.min(2, num[d.id] / den[d.id])) : null
  return out
}

/** Match with each result type, 0..100 = 100 x (1 - RMS distance / 4) over the dimensions answered. */
export function foreignTypes(s: Record<Dim, number | null>) {
  return TYPES.map((t) => {
    let n = 0, sq = 0
    DIMS.forEach((d, i) => { const x = s[d.id]; if (x == null) return; n++; sq += (x - t.v[i]) ** 2 })
    return { type: t, sim: n ? Math.round(100 * (1 - Math.sqrt(sq / n) / 4)) : 0 }
  }).sort((a, b) => b.sim - a.sim)
}

// URL form: one character per item: '0'..'4' = -2..+2, 'n' = neither, '_' = don't know
export const encodeF = (a: FAnswers) => ITEMS.map((it) => { const v = a[it.id]; return v === undefined ? '_' : v === 'n' ? 'n' : String(v + 2) }).join('').replace(/_+$/, '')
export function decodeF(s: string): FAnswers {
  const out: FAnswers = {}
  ;[...s].forEach((c, i) => { const it = ITEMS[i]; if (!it || c === '_') return; out[it.id] = c === 'n' ? 'n' : Number(c) - 2 })
  return out
}
