import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { decodeAnswers } from '../lib/codec'
import { AXIS_BY_ID, IDEOLOGIES, IDEOLOGY_BY_SLUG, TWO_POLE_AXES, ideologyProfile, profileOf, similarity } from '../lib/scoring'
import { Spider } from '../components/ui'
import type { Profile } from '../lib/types'

const SPIDER_AXES = ['3', '4', '5', '6', '8', '9', '13', '14', '15', '17', '18', '19', '23', '26']

export default function Compare() {
  const [q, setQ] = useSearchParams()
  const you = q.get('you')
  const slugs = (q.get('i') ?? '').split(',').filter((s) => IDEOLOGY_BY_SLUG[s]).slice(0, 3)
  const youP = useMemo(() => (you ? profileOf(decodeAnswers(you)) : null), [you])
  const series: { name: string; colour: string; p: Profile }[] = [
    ...(youP ? [{ name: 'You', colour: '#14b8a6', p: youP }] : []),
    ...slugs.map((s) => ({ name: IDEOLOGY_BY_SLUG[s].name, colour: IDEOLOGY_BY_SLUG[s].colour, p: ideologyProfile(IDEOLOGY_BY_SLUG[s].id) })),
  ]
  const setSlugs = (list: string[]) => {
    const n = new URLSearchParams(q)
    n.set('i', list.join(','))
    setQ(n, { replace: true })
  }
  const stroke = (c: string) => (c.toUpperCase() === '#FFFFFF' ? '#8a8f99' : c)
  return (
    <div className="page">
      <h1>Compare</h1>
      <p className="lede">Pick up to three ideologies{youP ? ' to set beside your result' : ''}. Outer edge = the first pole of each axis.</p>
      <div className="filters">
        {[0, 1, 2].map((k) => (
          <select key={k} value={slugs[k] ?? ''} onChange={(e) => { const l = [...slugs]; l[k] = e.target.value; setSlugs(l.filter(Boolean)) }} aria-label={`Ideology ${k + 1}`}>
            <option value="">— choose —</option>
            {IDEOLOGIES.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
          </select>
        ))}
      </div>
      {series.length > 0 && (
        <>
          <Spider axes={SPIDER_AXES.map((a) => AXIS_BY_ID[a].name)} series={series.map((s) => ({ name: s.name, colour: stroke(s.colour), values: SPIDER_AXES.map((a) => s.p.axes[a].score) }))} />
          <div className="legend">{series.map((s) => <span key={s.name}><i style={{ background: stroke(s.colour) }} />{s.name}</span>)}</div>
          <table className="cmp">
            <thead><tr><th>Axis</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
            <tbody>
              {TWO_POLE_AXES.map((id) => (
                <tr key={id}>
                  <td>{AXIS_BY_ID[id].name} <span className="muted">({AXIS_BY_ID[id].poles![0]} +2 / {AXIS_BY_ID[id].poles![1]} −2)</span></td>
                  {series.map((s) => <td key={s.name}>{s.p.axes[id].score ?? '—'}</td>)}
                </tr>
              ))}
              <tr><td>Regime</td>{series.map((s) => <td key={s.name}>{s.p.regime || '—'}</td>)}</tr>
              {series.length > 1 && <tr><td>Match with {series[0].name}</td>{series.map((s, k) => <td key={s.name}>{k === 0 ? '—' : `${similarity(series[0].p, s.p) ?? '—'}%`}</td>)}</tr>}
            </tbody>
          </table>
        </>
      )}
    </div>
  )
}
