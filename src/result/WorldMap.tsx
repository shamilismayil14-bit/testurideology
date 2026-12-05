import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { geoCentroid, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import world from 'world-atlas/countries-110m.json'
import NUM from '../data/isoNumeric.json'
import { COUNTRIES, closest } from '../lib/refs'
import { ENTITY_BY_KEY } from '../lib/entities'
import EntityImage from '../components/EntityImage'
import type { Profile } from '../lib/types'

type F = Feature<Geometry, { name: string }> & { id?: string }
const FEATURES = (feature(world as never, (world as never as { objects: { countries: never } }).objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>).features as F[]

const REGIONS: [string, (lon: number, lat: number, iso: string) => boolean][] = [
  ['World', () => true],
  ['Europe', (lon, lat, iso) => lat > 34 && lon > -25 && lon < 45 && !['TR', 'CY'].includes(iso) || ['RU', 'GE', 'AM', 'AZ'].includes(iso)],
  ['North America', (lon, lat) => lon < -50 && lat > 7],
  ['South America', (lon, lat) => lon < -30 && lat <= 13 && lat > -60],
  ['Middle East', (lon, lat, iso) => lon >= 25 && lon <= 63 && lat >= 12 && lat <= 42 && !['RU', 'GE', 'AM', 'AZ'].includes(iso) || ['TR', 'CY', 'EG'].includes(iso)],
  ['Africa', (lon, lat, iso) => lat < 37 && lat > -36 && lon > -20 && lon < 52 && !['SA', 'YE', 'OM', 'AE', 'QA', 'KW', 'IQ', 'SY', 'JO', 'IL', 'PS', 'LB', 'TR', 'CY', 'IR'].includes(iso)],
  ['Asia', (lon, lat, iso) => lon > 60 && lat > -11 && !['AU', 'NZ', 'PG'].includes(iso) || ['AF', 'PK', 'KZ', 'UZ', 'TM', 'KG', 'TJ'].includes(iso)],
  ['Oceania', (lon, lat, iso) => lon > 110 && lat < -10 || ['PG', 'FJ', 'NZ', 'SB', 'VU', 'NC'].includes(iso)],
]

const SHADES = ['#F3DADD', '#E4A9B1', '#CE7682', '#AE4352', '#8B0D1A']

export default function WorldMap({ p }: { p: Profile }) {
  const [region, setRegion] = useState('World')
  const [hover, setHover] = useState<{ name: string; sim: number } | null>(null)
  const sims = useMemo(() => {
    const m: Record<string, number> = {}
    for (const x of closest(p, COUNTRIES, COUNTRIES.length)) m[(x.ref as { iso: string }).iso] = x.sim
    return m
  }, [p])
  const isoOf = (f: F) => (NUM as Record<string, string>)[String(f.id ?? '').padStart(3, '0')] ?? (f.properties.name === 'Kosovo' ? 'XK' : '')
  const test = REGIONS.find((r) => r[0] === region)![1]
  const inRegion = (f: F) => { const [lon, lat] = geoCentroid(f); return test(lon, lat, isoOf(f)) }
  const shown = FEATURES.filter((f) => f.properties.name !== 'Antarctica')
  const focus = shown.filter(inRegion)
  const W = 900, H = 460
  const proj = geoNaturalEarth1().fitSize([W, H], { type: 'FeatureCollection', features: focus } as never)
  const path = geoPath(proj)
  const vals = Object.values(sims), lo = Math.min(...vals), hi = Math.max(...vals)
  const shade = (s: number | undefined) => (s == null ? '#EDEAE3' : SHADES[Math.min(4, Math.floor(((s - lo) / (hi - lo + 1e-9)) * 5))])
  const ranked = COUNTRIES.filter((c) => region === 'World' || focus.some((f) => isoOf(f) === c.iso)).map((c) => ({ c, s: sims[c.iso] ?? 0 })).sort((a, b) => b.s - a.s).slice(0, 5)
  const best = ranked[0]
  return (
    <div className="wm">
      <div className="chipbar">{REGIONS.map(([r]) => <button key={r} className={'chip' + (r === region ? ' on red' : '')} onClick={() => setRegion(r)}>{r}</button>)}</div>
      {best && <p className="muted">{region === 'World' ? 'Worldwide' : `In ${region}`}, the country closest to you is <b className="red">{best.c.name}</b>, with {best.s}% compatibility.</p>}
      <div className="wm-svg">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of compatibility by country">
          {shown.map((f, k) => {
            const iso = isoOf(f)
            const s = sims[iso]
            return <path key={k} d={path(f) ?? ''} fill={shade(s)} opacity={inRegion(f) ? 1 : 0.25} stroke="var(--surface)" strokeWidth={0.6}
              onMouseEnter={() => setHover({ name: f.properties.name, sim: s ?? -1 })} onMouseLeave={() => setHover(null)} />
          })}
        </svg>
        {hover && <span className="wm-tip">{hover.name}{hover.sim >= 0 ? ` · ${hover.sim}%` : ' · not scored'}</span>}
      </div>
      <div className="wm-legend">Less {SHADES.map((c) => <i key={c} style={{ background: c }} />)} Most compatible</div>
      <div className="wm-list">
        {ranked.map(({ c, s }, k) => {
          const e = ENTITY_BY_KEY[`c:${c.id}`]
          return <Link key={c.id} to={e.url} className={'wm-row' + (k === 0 ? ' first' : '')}><small>{String(k + 1).padStart(2, '0')}</small><EntityImage e={e} size={42} /><div><b>{c.name}</b><i><em className="grow" style={{ width: `${s}%` }} /></i></div><strong>{s}%</strong></Link>
        })}
      </div>
    </div>
  )
}
