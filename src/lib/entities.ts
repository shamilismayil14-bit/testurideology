import type { Profile } from './types'
import { IDEOLOGIES, IDEOLOGY_BY_ID, ideologyProfile } from './scoring'
import { COUNTRIES, FIGURES, PARTIES, refProfile } from './refs'

export type Kind = 'ideology' | 'figure' | 'country' | 'party'
export const KIND_LABEL: Record<Kind, string> = { ideology: 'Ideologies', figure: 'Figures', country: 'Countries', party: 'Parties' }
export const KIND_ONE: Record<Kind, string> = { ideology: 'Ideology', figure: 'Figure', country: 'Country', party: 'Party' }

export interface Entity {
  key: string            // 'i:slug' | 'f:id' | 'c:id' | 'p:id'
  kind: Kind
  name: string
  sub: string            // short description line
  colour: string         // display colour (ideology colour / base ideology colour)
  ideologyId?: string    // for flag of ideology / base ideology
  iso?: string           // country flag
  short?: string         // party abbreviation
  family: string
  url: string
  profile: () => Profile
}

const baseOf = (blend: string) => blend.split(',')[0].split(':')[0]

export const ENTITIES: Entity[] = [
  ...IDEOLOGIES.map((i): Entity => ({
    key: `i:${i.slug}`, kind: 'ideology', name: i.name, sub: i.family, colour: i.colour, ideologyId: i.id, family: i.family,
    url: `/library/${i.slug}`, profile: () => ideologyProfile(i.id),
  })),
  ...FIGURES.map((f): Entity => ({
    key: `f:${f.id}`, kind: 'figure', name: f.name, sub: `${f.role} · ${f.years}${f.modern ? ' · modern' : ''}`, colour: IDEOLOGY_BY_ID[f.base]?.colour ?? '#666',
    ideologyId: f.base, family: IDEOLOGY_BY_ID[f.base]?.family ?? '', url: `/figures/${f.id}`, profile: () => refProfile(f),
  })),
  ...COUNTRIES.map((c): Entity => ({
    key: `c:${c.id}`, kind: 'country', name: c.name, sub: c.note, colour: IDEOLOGY_BY_ID[baseOf(c.base)]?.colour ?? '#666', iso: c.iso,
    ideologyId: baseOf(c.base), family: IDEOLOGY_BY_ID[baseOf(c.base)]?.family ?? '', url: `/countries/${c.id}`, profile: () => refProfile(c),
  })),
  ...PARTIES.map((p): Entity => ({
    key: `p:${p.id}`, kind: 'party', name: p.name, sub: `${p.country}${p.historical ? ' · historical' : ''}${p.note ? ' · ' + p.note : ''}`,
    colour: IDEOLOGY_BY_ID[baseOf(p.base)]?.colour ?? '#666', iso: p.iso, short: p.short, ideologyId: baseOf(p.base),
    family: IDEOLOGY_BY_ID[baseOf(p.base)]?.family ?? '', url: `/parties/${p.id}`, profile: () => refProfile(p),
  })),
]
export const ENTITY_BY_KEY: Record<string, Entity> = Object.fromEntries(ENTITIES.map((e) => [e.key, e]))
export const byKind = (k: Kind) => ENTITIES.filter((e) => e.kind === k)
