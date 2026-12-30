import AxisExplorer from '../components/AxisExplorer'
import FamilyStrips from '../components/FamilyStrips'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PERSPECTIVE } from '../lib/content'
import { IDEOLOGIES, IDEOLOGY_BY_ID, closestIdeologies, ideologyProfile } from '../lib/scoring'
import { GROUPS, groupScore } from '../lib/groups'
import { COUNTRIES, FIGURES, PARTIES, closest, refProfile } from '../lib/refs'
import { ENTITY_BY_KEY } from '../lib/entities'
import { linked } from '../lib/codec'
import { TakenBanner, describe } from '../components/ui'
import EntityImage from '../components/EntityImage'
import Icon from '../components/Icons'
import { MatchRing, Reveal } from '../components/Motion'
import { spectrumStyle } from '../lib/spectrum'
import type { Profile } from '../lib/types'

const pctOf = (p: Profile, id: string) => {
  const g = GROUPS.find((x) => x.id === id)!
  const s = groupScore(p, g)
  const pct = s == null ? 50 : Math.round(((s + 2) / 4) * 100)
  return { g, side: pct >= 50 ? 0 : 1, pct: pct >= 50 ? pct : 100 - pct }
}

// ------------------------------------------------------------------ hero: a fanned deck of example result cards
const EXAMPLES = ['I051', 'I034', 'I006', 'I083', 'I015', 'I097', 'I042', 'I113']

function ResultCard({ id }: { id: string }) {
  const i = IDEOLOGY_BY_ID[id]
  const p = ideologyProfile(id)
  const sp = spectrumStyle(i.spectrum)
  const fig = closest(p, FIGURES, 1)[0]
  const figE = fig ? ENTITY_BY_KEY[`f:${fig.ref.id}`] : null
  const cty = closest(p, COUNTRIES, 2)
  return (
    <div className="rcard" style={{ ['--sp' as string]: sp.c }}>
      <div className="rc-top"><b>testur<span>ideology</span></b><small>Example result</small></div>
      <span className="rc-kicker">{i.spectrum}</span>
      <h3>{i.name}</h3>
      <div className="rc-grid">
        <div className="rc-fig">
          {figE && <EntityImage e={figE} size={88} />}
          <b className="rc-pct">{fig?.sim ?? 0}%</b>
          <small>Closest figure</small>
          <span>{figE?.name}</span>
        </div>
        <ul className="rc-bars">
          {GROUPS.map((g) => {
            const x = pctOf(p, g.id)
            return <li key={g.id}><span>{x.g.poles[x.side]}</span><i><em style={{ width: `${x.pct}%`, background: x.g.colours[x.side] }} /></i><small>{x.pct}%</small></li>
          })}
        </ul>
      </div>
      <div className="rc-foot">
        <span>Countries</span>
        {cty.map((c) => <span key={c.ref.id} className="rc-c"><EntityImage e={ENTITY_BY_KEY[`c:${c.ref.id}`]} size={20} /> {c.ref.name} {c.sim}%</span>)}
      </div>
    </div>
  )
}

function Deck() {
  const [turn, setTurn] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setTurn((n) => n + 1), 3600)
    return () => clearInterval(t)
  }, [paused])
  const n = EXAMPLES.length
  return (
    <div className="deck" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-label="Example results">
      <span className="eyebrow"><i />Example results</span>
      <div className="deck-cards">
        {EXAMPLES.map((id, k) => {
          const pos = (k - (turn % n) + n) % n // 0 = front
          const cls = pos === 0 ? 'front' : pos === 1 ? 'right' : pos === n - 1 ? 'left' : 'away'
          return <div key={id} className={`deck-slot ${cls}`} onClick={() => setTurn(turn + ((pos === 1) ? 1 : pos === n - 1 ? -1 : 0) + n)}><ResultCard id={id} /></div>
        })}
      </div>
      <div className="deck-dots">{EXAMPLES.map((id, k) => <button key={id} aria-label={`Show example ${k + 1}`} className={k === turn % n ? 'on' : ''} onClick={() => setTurn(turn + ((k - turn % n) + n) % n)} />)}</div>
    </div>
  )
}

// ------------------------------------------------------------------ "what a result looks like", from a real figure's answers
function ExampleResult() {
  const f = FIGURES.find((x) => x.id === 'sankara')!
  const p = refProfile(f)
  const top = closestIdeologies(p, 1)[0]
  const sp = spectrumStyle(top.ideology.spectrum)
  const cty = closest(p, COUNTRIES, 1)[0]
  const fig = closest(p, FIGURES.filter((x) => x.id !== f.id), 1)[0]
  const cE = ENTITY_BY_KEY[`c:${cty.ref.id}`], fE = ENTITY_BY_KEY[`f:${fig.ref.id}`]
  const fr = FIGURES.find((x) => x.id === fig.ref.id)!
  const cr = COUNTRIES.find((x) => x.id === cty.ref.id)!
  return (
    <Reveal as="section" className="ex">
      <h2 className="big">What a result looks like</h2>
      <div className="ex-grid">
        <div className="ex-main" style={{ ['--sp' as string]: sp.c, ['--spbg' as string]: sp.bg }}>
          <div className="ex-head">
            <div><span className="pill">{top.ideology.spectrum}</span><h3>{top.ideology.name}</h3></div>
            <MatchRing pct={top.sim} colour={sp.c} />
          </div>
          <div className="ex-body">
            <p>{describe(top.ideology.id)}</p>
            {['democracy', 'economy', 'morality'].map((id) => {
              const x = pctOf(p, id)
              return (
                <div key={id} className="ex-bar">
                  <div><b>{x.g.poles[0]} / {x.g.poles[1]}</b><span className="pill soft">{x.g.poles[x.side]}</span></div>
                  <div className="ex-track"><span>{x.g.poles[0]} {x.side === 0 ? x.pct : 100 - x.pct}%</span><i><em className="grow" style={{ width: `${x.side === 0 ? x.pct : 100 - x.pct}%` }} /></i><span>{x.side === 1 ? x.pct : 100 - x.pct}% {x.g.poles[1]}</span></div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="ex-side">
          <Link to={cE.url} className="ex-card"><EntityImage e={cE} size={96} /><div><span className="pill soft">Closest country</span> <span className="pill">{cty.sim}% match</span><h4>{cE.name}</h4><p>{cr.note ? `Government: ${cr.note}.` : cE.sub}</p></div></Link>
          <Link to={fE.url} className="ex-card"><EntityImage e={fE} size={96} /><div><span className="pill soft">Closest figure</span> <span className="pill">{fig.sim}% match</span><h4>{fE.name}</h4><p>{fr.role}{fr.years ? ` · ${fr.years}` : ''}</p></div></Link>
        </div>
      </div>
      <div className="ex-foot"><small>Example built from Thomas Sankara's answers on the site's statements.</small><Link className="btn-dark" to="/test/axes/medium">Show me my result <Icon name="arrow" size={18} /></Link></div>
    </Reveal>
  )
}

const FAQ: [string, string][] = [
  ['Is the test reliable?', 'Every ideology, country, party and figure is scored on the same 221 statements, and your result is the one whose answers are closest to yours. In a self-check where each ideology takes the test with its own answers, the right one comes first 99 % of the time on the short test with follow-ups.'],
  ['How long does it take?', 'The ideology test takes about two minutes. The axes tests take about 5, 15 or 40 minutes depending on the depth. The grand test, which runs all three tests in a row, takes 50 to 60 minutes.'],
  ['Can I stop and come back?', 'Yes. Your answers are saved in this browser after every question, and an unfinished test asks whether you want to carry on.'],
  ['Is there a right answer?', 'No. Answer what you actually think. "Don\'t know" and "neutral" are fine and do not count against you.'],
  ['How is my result worked out?', 'For every axis we compare your answer on each statement with an ideology\'s answer on the same statement. Opposite camps come out near 0 %, near-twins near 100 %. The Methodology page has the full formula.'],
  ['Does the site collect my data?', 'No. There is no account and nothing is sent to a server. Your answers stay in your browser; a share link carries your result only if you choose to share it.'],
  ['Can I compare myself with others?', 'Yes. Compare puts you next to up to 12 ideologies, countries, parties or figures, and the Map shows everyone on two axes you choose.'],
]

const LENGTHS: [string, number, string][] = [['short', 26, '5 minutes'], ['medium', 81, '15 minutes'], ['long', 221, '40 minutes']]
function StartPicker() {
  const [m, setM] = useState('medium')
  return (
    <div className="picker">
      <small id="picker-l">How many statements?</small>
      <div className="picker-row">
        <div className="picker-opts" role="radiogroup" aria-labelledby="picker-l">
          {LENGTHS.map(([id, n, t]) => <button key={id} role="radio" aria-checked={m === id} className={m === id ? 'on' : ''} onClick={() => setM(id)}><b>{n}</b><span>{t}</span></button>)}
        </div>
        <Link className="btn-go" to={`/test/axes/${m}`}>Start the test <Icon name="arrow" size={18} /></Link>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ page
export default function Home() {
  const nav = useNavigate()
  const sorter = linked.sorter(), axes = linked.axes()
  const saved = axes ?? sorter
  return (
    <div className="home2">
      {saved && (
        <div className="wrap">
          <TakenBanner which="" name={[sorter?.name, axes?.name].filter(Boolean).join(' · ') || undefined}
            onView={() => nav(saved.url ?? '/tests', { state: { fromTest: true } })} onRetake={() => nav('/tests')} />
        </div>
      )}

      <section className="band home-band">
        <div className="wrap hero2">
          <div className="hero-copy">
            <h1 className="display">Where do you <em>really</em> stand in politics?</h1>
            <p className="lede">Agree or disagree with plain statements. See where you sit on 28 axes, and which of {IDEOLOGIES.length} ideologies, {COUNTRIES.length} countries, {PARTIES.length} parties and {FIGURES.length} figures think most like you.</p>
            <StartPicker />
            <p className="hero-alt">Short on time? The <Link to="/test/ideology">ideology test</Link> takes two minutes. Or <Link to="/tests">see all the tests</Link>.</p>
          </div>
          <Deck />
        </div>
      </section>

      <ExampleResult />

      <Reveal as="section" className="wrap plain-how">
        <div className="split-head">
          <h2 className="big">How the test finds your matches</h2>
          <p>Every answer moves one axis toward one of its poles, and each axis is scored on its own, so mixed views stay visible. Your answers are then compared, statement by statement, with those of every ideology, country, party and figure on the site.</p>
        </div>
        <div className="also">
          {[['Your ideal government', 'A cabinet of figures, each picked for the area where they agree with you most.'], ['Compatibility map', 'The world shaded by how close each country is to you.'],
            ['Where you disagree', 'The statements that divide you from your closest figure.'], ['Your timeline', 'The two figures closest to you in every era.']].map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}
        </div>
      </Reveal>

      <Reveal as="section" className="wrap axes2">
        <div className="split-head">
          <h2 className="big">The 28 axes</h2>
          <p>Each axis runs between two poles, and you get a percentage toward one of them. Pick an axis to see what it measures.</p>
        </div>
        <AxisExplorer />
      </Reveal>

      <Reveal as="section" className="wrap spectrum2">
        <div className="split-head">
          <h2 className="big">Six families, eight places on the spectrum</h2>
          <p>A family says where an ideology comes from; its place on the spectrum says where it stands. Marxism-Leninism and democratic socialism share a family, but not a place.</p>
        </div>
        <FamilyStrips />
      </Reveal>

      <Reveal as="section" className="wrap faq">
        <div><h2 className="big">Questions people ask</h2><p>Everything people usually want to know before they start.</p></div>
        <div className="faq-list">
          {FAQ.map(([q, a]) => (
            <details key={q}><summary>{q}<Icon name="plus" size={18} /></summary><p>{a}</p></details>
          ))}
          <details><summary>Whose point of view is the site written from?<Icon name="plus" size={18} /></summary><p>{PERSPECTIVE}</p></details>
        </div>
      </Reveal>
    </div>
  )
}

