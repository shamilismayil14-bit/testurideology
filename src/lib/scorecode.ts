import type { AxisScore, Profile } from './types'
import { AXES, regimeName } from './scoring'

// A short code for a result (scores only, no answers): one character per axis, then basis and party.
// Short enough for a QR code that a phone can read.
const ALPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const BASIS = ['', 'None', 'Birth', 'Property', 'Wealth', 'Expertise', 'Force', 'God', 'Nation']
const PARTY = ['', 'Multi-party', 'One-party', 'No parties']

export function encodeScores(p: Profile): string {
  let s = ''
  for (const a of AXES) {
    const x = p.axes[a.id]
    if (a.kind === 'position') s += x?.position ? ALPH[a.positions!.indexOf(x.position)] : '~'
    else s += x?.score == null ? '~' : ALPH[Math.round((x.score + 2) * 10)]
  }
  return s + ALPH[Math.max(0, BASIS.indexOf(p.basis))] + ALPH[Math.max(0, PARTY.indexOf(p.party))]
}

export function decodeScores(code: string): Profile | null {
  if (code.length !== AXES.length + 2) return null
  const axes: Record<string, AxisScore> = {}
  AXES.forEach((a, i) => {
    const c = code[i]
    const base: AxisScore = { axisId: a.id, score: null, position: null, facets: [], n: c === '~' ? 0 : 1, confidence: c === '~' ? 'none' : 'high' }
    if (c !== '~') {
      const v = ALPH.indexOf(c)
      if (a.kind === 'position') base.position = a.positions![v] ?? null
      else base.score = Math.round((v / 10 - 2) * 10) / 10
    }
    axes[a.id] = base
  })
  const basis = BASIS[ALPH.indexOf(code[AXES.length])] ?? ''
  const party = PARTY[ALPH.indexOf(code[AXES.length + 1])] ?? ''
  return { axes, basis, party, regime: regimeName(axes, basis, party) }
}
