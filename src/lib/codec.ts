import type { AnswerSet } from './types'
import { AXES } from './scoring'
import { POS_IDS } from './stances'
import { FAITH_IDS } from './faith'
import { REGION_IDS } from './regions'

/** All statement ids in a fixed order, so answers fit in a short URL. */
export const ALL_STATEMENTS = AXES.flatMap((a) => a.statements.map((s) => s.id))
const LADDER_AXES = AXES.map((a) => a.id)

// statement answers: '0'..'4' = -2..2, '_' = not answered / don't know.
// Answers given on the slider can be any percentage (0..100 = -2..2); then the statements part starts with '~'
// and each answer takes two characters (0..100, or '__' for blank). Old links keep the one-character form.
const exact = (v: number) => Math.abs(v * 2 - Math.round(v * 2)) > 1e-9 || !Number.isInteger(v)
export const pctOf = (v: number) => Math.round((v + 2) * 25)
export const valOf = (pct: number) => pct / 25 - 2
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
// Religion, regions and sides go at the end, after '!': '<faith><regions>!<one letter per side>'. '_' = not given.
function encodeExtras(a: AnswerSet): string {
  const f = a.faith ? B64[FAITH_IDS.indexOf(a.faith)] ?? '_' : '_'
  const r = (a.regions ?? []).map((x) => B64[REGION_IDS.indexOf(x)]).join('')
  const p = POS_IDS.map((id) => { const v = a.pos?.[id]; return v === undefined ? '_' : B64[Math.round((v + 2) * 5)] }).join('').replace(/_+$/, '')
  return f === '_' && !r && !p ? '' : `!${f}${r}!${p}`
}
function decodeExtras(s: string): Pick<AnswerSet, 'pos' | 'faith' | 'regions'> {
  const [, meta = '', p = ''] = s.split('!')
  const pos: Record<string, number> = {}
  ;[...p].forEach((c, i) => { const n = B64.indexOf(c); if (c !== '_' && POS_IDS[i] && n >= 0 && n <= 20) pos[POS_IDS[i]] = n / 5 - 2 })
  const regions = [...meta.slice(1)].map((c) => REGION_IDS[B64.indexOf(c)]).filter(Boolean)
  const faith = FAITH_IDS[B64.indexOf(meta[0] ?? '_')]
  return { ...(Object.keys(pos).length ? { pos } : {}), ...(faith ? { faith } : {}), ...(regions.length ? { regions } : {}) }
}

export function encodeAnswers(a: AnswerSet): string { return encodeMain(a) + encodeExtras(a) }
function encodeMain(a: AnswerSet): string {
  const anyExact = ALL_STATEMENTS.some((id) => a.statements[id] !== undefined && exact(a.statements[id]))
  const st = anyExact
    ? '~' + ALL_STATEMENTS.map((id) => { const v = a.statements[id]; if (v === undefined) return '..'; const n = pctOf(v); return B64[Math.floor(n / 64)] + B64[n % 64] }).join('').replace(/(\.\.)+$/, '')
    : ALL_STATEMENTS.map((id) => (a.statements[id] === undefined ? '_' : String(a.statements[id] + 2))).join('').replace(/_+$/, '')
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
  const i = s.indexOf('!')
  return i < 0 ? decodeMain(s) : { ...decodeMain(s.slice(0, i)), ...decodeExtras(s.slice(i)) }
}
function decodeMain(s: string): AnswerSet {
  const cut = s.startsWith('~') ? s.lastIndexOf('.') : s.indexOf('.')
  const st = cut < 0 ? s : s.slice(0, cut), ld = cut < 0 ? '' : s.slice(cut + 1)
  const statements: Record<string, number> = {}
  if (st.startsWith('~')) {
    const body = st.slice(1)
    for (let i = 0; i * 2 < body.length; i++) {
      const pair = body.slice(i * 2, i * 2 + 2)
      if (pair === '..' || !ALL_STATEMENTS[i]) continue
      statements[ALL_STATEMENTS[i]] = valOf(B64.indexOf(pair[0]) * 64 + B64.indexOf(pair[1]))
    }
  } else {
    ;[...st].forEach((c, i) => {
      if (c !== '_' && ALL_STATEMENTS[i]) statements[ALL_STATEMENTS[i]] = Number(c) - 2
    })
  }
  const ladder: Record<string, number | string> = {}
  ;[...ld].forEach((c, i) => {
    if (c === '_' || !LADDER_AXES[i]) return
    const ax = AXES.find((x) => x.id === LADDER_AXES[i])!
    const o = ax.ladder.options[Number(c)]
    if (o) ladder[ax.id] = o.value
  })
  return { statements, ladder }
}

// Packed answers for share links and QR codes: two statements per character (6 states each: -2..2 or blank).
const ALPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const DIG = '01234_'
export function packAnswers(a: AnswerSet): string { return packMain(a) + encodeExtras(a) }
function packMain(a: AnswerSet): string {
  const enc = encodeMain(a)
  if (enc.startsWith('~')) { const i = enc.lastIndexOf('.'); return `${enc.slice(0, i)}*${enc.slice(i + 1)}` }
  const [st, ld = ''] = enc.split('.')
  let out = ''
  for (let i = 0; i < st.length; i += 2) out += ALPH[DIG.indexOf(st[i]) * 6 + DIG.indexOf(st[i + 1] ?? '_')]
  return `${out}*${ld}`
}
export function unpackAnswers(s: string): AnswerSet {
  const i = s.indexOf('!')
  return i < 0 ? unpackMain(s) : { ...unpackMain(s.slice(0, i)), ...decodeExtras(s.slice(i)) }
}
function unpackMain(s: string): AnswerSet {
  const [packed = '', ld = ''] = s.split('*')
  if (packed.startsWith('~')) return decodeMain(`${packed}.${ld}`)
  let st = ''
  for (const c of packed) { const v = ALPH.indexOf(c); st += DIG[Math.floor(v / 6)] + DIG[v % 6] }
  return decodeMain(`${st}.${ld}`)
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
