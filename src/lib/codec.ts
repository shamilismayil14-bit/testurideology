import type { AnswerSet } from './types'
import { AXES } from './scoring'

/** All statement ids in a fixed order, so answers fit in a short URL. */
export const ALL_STATEMENTS = AXES.flatMap((a) => a.statements.map((s) => s.id))
const LADDER_AXES = AXES.map((a) => a.id)

// statement answers: '0'..'4' = -2..2, '_' = not answered / don't know
export function encodeAnswers(a: AnswerSet): string {
  const st = ALL_STATEMENTS.map((id) => (a.statements[id] === undefined ? '_' : String(a.statements[id] + 2))).join('').replace(/_+$/, '')
  const ld = LADDER_AXES.map((id) => {
    const v = a.ladder[id]
    if (v === undefined) return '_'
    const ax = AXES.find((x) => x.id === id)!
    const idx = ax.ladder.options.findIndex((o) => o.value === v)
    return idx < 0 ? '_' : String(idx)
  }).join('').replace(/_+$/, '')
  return `${st}.${ld}`
}

export function decodeAnswers(s: string): AnswerSet {
  const [st = '', ld = ''] = s.split('.')
  const statements: Record<string, number> = {}
  ;[...st].forEach((c, i) => {
    if (c !== '_' && ALL_STATEMENTS[i]) statements[ALL_STATEMENTS[i]] = Number(c) - 2
  })
  const ladder: Record<string, number | string> = {}
  ;[...ld].forEach((c, i) => {
    if (c === '_' || !LADDER_AXES[i]) return
    const ax = AXES.find((x) => x.id === LADDER_AXES[i])!
    const o = ax.ladder.options[Number(c)]
    if (o) ladder[ax.id] = o.value
  })
  return { statements, ladder }
}

export const store = {
  get<T>(k: string): T | null {
    try {
      const v = localStorage.getItem(k)
      return v ? (JSON.parse(v) as T) : null
    } catch {
      return null
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v))
    } catch {
      /* storage unavailable */
    }
  },
  del(k: string) {
    try {
      localStorage.removeItem(k)
    } catch {
      /* ignore */
    }
  },
}

/** Your finished results, kept in this browser until you retake the test (like 12axes). */
export interface SavedSorter { id: string; mods?: string[]; name?: string; url?: string }
export interface SavedAxes { code: string; mode?: string; name?: string; url?: string }
export const linked = {
  get<T>(k: string): T | null {
    const v = store.get<{ v: T; at: number }>(k)
    if (v && typeof v === 'object' && 'at' in v) return v.v
    return (v as T | null) ?? null
  },
  set(k: string, v: unknown) { store.set(k, { v, at: Date.now() }) },
  del(k: string) { store.del(k) },
  sorter(): SavedSorter | null { return linked.get<SavedSorter>('tui.lastSorter') },
  axes(): SavedAxes | null {
    const a = linked.get<SavedAxes | string>('tui.lastAxes')
    return typeof a === 'string' ? { code: a, url: `/s/${a}` } : a
  },
}
