import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Profile } from '../lib/types'
import { COUNTRIES, FIGURES, PARTIES, PARTY_COUNTRIES, HAS_FLAG, closest, flagUrl } from '../lib/refs'
import { IDEOLOGY_BY_ID } from '../lib/scoring'
import { store } from '../lib/codec'
import { Flag } from './ui'

function Row({ img, title, sub, sim, to }: { img: React.ReactNode; title: string; sub?: string; sim: number; to: string }) {
  return (
    <li><Link to={to} className="match">
      {img}
      <span className="match-text"><b>{title}</b>{sub && <small>{sub}</small>}</span>
      <span className="match-sim">{sim}%</span>
    </Link></li>
  )
}

const CountryFlag = ({ iso }: { iso: string }) =>
  HAS_FLAG(iso) ? <img className="cflag" src={flagUrl(iso)} alt="" loading="lazy" /> : <span className="cflag cflag-none" />

export default function Matches({ p, mode }: { p: Profile; mode: string }) {
  const figs = useMemo(() => closest(p, FIGURES, 3), [p])
  const ctry = useMemo(() => closest(p, COUNTRIES, 3), [p])
  const modern = useMemo(() => PARTIES.filter((x) => !x.historical), [])
  const world = useMemo(() => closest(p, modern, 3), [p, modern])
  const hist = useMemo(() => closest(p, PARTIES.filter((x) => x.historical), 3), [p])
  const [iso, setIso] = useState<string>(() => store.get<string>('tui.partyCountry') ?? world[0]?.ref.iso ?? 'GB')
  const local = useMemo(() => closest(p, modern.filter((x) => x.iso === iso), 3), [p, modern, iso])
  const pick = (v: string) => { setIso(v); store.set('tui.partyCountry', v) }

  return (
    <section className="matches">
      <h2>Who you match</h2>
      {mode === 'short' && <p className="small">From the short test these matches are rough. The medium and long tests make them more precise.</p>}
      <div className="match-grid">
        <div className="match-card">
          <h3>Historical figures</h3>
          <ul>
            {figs.map(({ ref, sim }) => (
              <Row key={ref.id} to={`/figures/${ref.id}`} sim={sim} title={ref.name} sub={`${ref.role} · ${ref.years}`}
                img={<span className="avatar" style={{ background: IDEOLOGY_BY_ID[ref.base]?.colour }}><Flag id={ref.base} h={18} /><i>{ref.name.split(' ').filter((w) => /^[A-ZÀ-Ž]/.test(w)).slice(0, 2).map((w) => w[0]).join('')}</i></span>} />
            ))}
          </ul>
        </div>
        <div className="match-card">
          <h3>Countries today</h3>
          <ul>
            {ctry.map(({ ref, sim }) => <Row key={ref.id} to={`/countries/${ref.id}`} sim={sim} title={ref.name} sub={ref.note || undefined} img={<CountryFlag iso={ref.iso} />} />)}
          </ul>
          <p className="small">Scored on each country's constitution and laws, not on how its government behaves or on its people.</p>
        </div>
        <div className="match-card">
          <h3>
            Parties in{' '}
            <select value={iso} onChange={(e) => pick(e.target.value)} aria-label="Country for parties">
              {PARTY_COUNTRIES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
            </select>
          </h3>
          <ul>
            {local.map(({ ref, sim }) => <Row key={ref.id} to={`/parties/${ref.id}`} sim={sim} title={ref.name} sub={ref.note || ref.short} img={<CountryFlag iso={ref.iso} />} />)}
          </ul>
        </div>
        <div className="match-card">
          <h3>Parties worldwide</h3>
          <ul>
            {world.map(({ ref, sim }) => <Row key={ref.id} to={`/parties/${ref.id}`} sim={sim} title={ref.name} sub={ref.country} img={<CountryFlag iso={ref.iso} />} />)}
          </ul>
          <h3 className="sub">Historical parties</h3>
          <ul>
            {hist.map(({ ref, sim }) => <Row key={ref.id} to={`/parties/${ref.id}`} sim={sim} title={ref.name} sub={ref.country} img={<CountryFlag iso={ref.iso} />} />)}
          </ul>
        </div>
      </div>
    </section>
  )
}
