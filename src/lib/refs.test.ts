import { describe, expect, it } from 'vitest'
import { COUNTRIES, FIGURES, PARTIES, closest, refProfile } from './refs'
import { closestIdeologies, ideologyProfile } from './scoring'

const country = (iso: string) => COUNTRIES.find((c) => c.iso === iso)!
const top = (iso: string, k = 5) => closestIdeologies(refProfile(country(iso)), k).map((x) => x.ideology.name)

describe('reference profiles', () => {
  it('has every UN member plus Taiwan, Palestine and Kosovo', () => {
    expect(COUNTRIES.length).toBe(196)
  })
  it('every answer string is complete', () => {
    for (const r of [...COUNTRIES, ...PARTIES, ...FIGURES]) expect(r.a.length, r.name).toBe(221)
  })
  it('regime names of well-known states', () => {
    expect(refProfile(country('SA')).regime).toBe('Absolute monarchy')
    expect(refProfile(country('CN')).regime).toBe('One-party democracy')
    expect(refProfile(country('CU')).regime).toBe('One-party democracy')
    expect(refProfile(country('SE')).regime).toBe('Representative democracy (with monarch)')
    expect(refProfile(country('DE')).regime).toBe('Representative democracy')
    expect(refProfile(country('IR')).regime).toMatch(/Hierocracy|Theocratic/)
    expect(refProfile(country('ML')).regime).toMatch(/junta|Military/)
  })
  it('closest ideologies make sense', () => {
    expect(top('CN')).toContain('Marxism-Leninism')
    expect(top('IR')).toContain('Velayat-e faqih (Iran)')
    expect(top('KP')).toContain('Juche')
    expect(top('SA')).toContain('Absolute monarchy')
    expect(refProfile(country('RU')).regime).toBe('Caesarism (elected strongman)')
    expect(refProfile(country('US')).regime).toBe('Representative democracy')
  })
  it('each figure lands near its own ideology', () => {
    let hits = 0
    for (const f of FIGURES) {
      const names = closestIdeologies(refProfile(f), 5).map((x) => x.ideology.id)
      if (names.includes(f.base)) hits++
    }
    expect(hits / FIGURES.length).toBeGreaterThan(0.9)
  })
  it('a Marxist-Leninist is closest to Marxist-Leninist figures', () => {
    const names = closest(ideologyProfile('I051'), FIGURES, 5).map((x) => x.ref.id)
    expect(names.some((n) => ['lenin', 'stalin', 'kollontai', 'zetkin'].includes(n))).toBe(true)
  })
})
