import refsData from '../data/refs.json'
import type { Profile } from './types'
import { exactSimilarity, profileOf } from './scoring'
import { knownOf } from './stances'

interface RefBase { id: string; name: string; a: string }
export interface Country extends RefBase { iso: string; base: string; note: string }
export interface Party extends RefBase { iso: string; country: string; short: string; base: string; historical: boolean; note: string }
export interface Figure extends RefBase { years: string; country: string; role: string; base: string; src: string; modern?: boolean; party?: string }

const R = refsData as unknown as { statements: string[]; countries: Country[]; parties: Party[]; figures: Figure[] }
export const COUNTRIES = R.countries
export const PARTIES = R.parties
export const FIGURES = R.figures

/** Decode the one-character-per-statement answer string. */
export function decodeRef(a: string): Record<string, number> {
  const out: Record<string, number> = {}
  R.statements.forEach((id, i) => {
    const c = a[i]
    if (c !== '_') out[id] = Number(c) - 2
  })
  return out
}

const cache = new Map<string, Profile>()
export function refProfile(r: RefBase): Profile {
  if (!cache.has(r.id)) cache.set(r.id, { ...profileOf({ statements: decodeRef(r.a), ladder: {} }), known: knownOf(`${'years' in r ? 'f' : 'historical' in r ? 'p' : 'c'}:${r.id}`, 1) })
  return cache.get(r.id)!
}

export function closest<T extends RefBase>(p: Profile, list: T[], k = 3): { ref: T; sim: number }[] {
  return list
    .map((ref) => ({ ref, sim: exactSimilarity(p, refProfile(ref)) ?? 0 }))
    .sort((a, b) => b.sim - a.sim)
    .slice(0, k)
    .map((x) => ({ ...x, sim: Math.round(x.sim) }))
}

/** Countries that have scored parties, for the party selector. */
export const PARTY_COUNTRIES = [...new Map(PARTIES.filter((p) => !p.historical).map((p) => [p.iso, p.country])).entries()]
  .sort((a, b) => a[1].localeCompare(b[1]))

/** Flag image for an ISO code (modern countries). Historical states get no flag. */
export const flagUrl = (iso: string) => `${import.meta.env.BASE_URL}flags/${iso.toLowerCase()}.svg`
export const HAS_FLAG = (iso: string) => !['SU', 'DD', 'OT'].includes(iso)

/** "Communist Party (Nepal)": short party names need their country to mean anything. */
export const partyName = (x: { name: string; country?: string }) => (x.country && x.name.split(' ').length <= 2 ? `${x.name} (${x.country})` : x.name)
