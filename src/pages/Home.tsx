import Cube from '../components/Cube'
import IdeoGrid from '../components/IdeoGrid'
import { nearest, type P3 } from '../lib/cube'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
import { AXIS_BY_ID } from '../lib/scoring'
import { AxisIcon } from '../components/ui'
import { GROUP_NAME, THEME_AXES } from '../result/util'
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
import { CountUp, MatchRing, Reveal } from '../components/Motion'
import { SPECTRUM_STYLES, spectrumStyle } from '../lib/spectrum'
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

// ------------------------------------------------------------------ page
export default function Home() {
  const nav = useNavigate()
  const sorter = linked.sorter(), axes = linked.axes()
  const saved = axes ?? sorter
  const [view, setView] = useState<'family' | 'spectrum'>('family')
  const spCount = (name: string) => IDEOLOGIES.filter((i) => i.spectrum === name).length
  return (
    <div className="home2">
      {saved && (
        <div className="wrap">
          <TakenBanner which="" name={[sorter?.name, axes?.name].filter(Boolean).join(' · ') || undefined}
            onView={() => nav(saved.url ?? '/tests', { state: { fromTest: true } })} onRetake={() => nav('/tests')} />
        </div>
      )}

      <section className="wrap hero2">
        <div className="hero-copy">
          <h1 className="display">Where do you <em>really</em> stand in politics?</h1>
          <p className="lede">Most people pick a label and never check it. Answer plain statements one at a time and find the ideology, country, party and figure, past and present, that think most like you.</p>
          <div className="home-cta">
            <Link className="btn-dark lg" to="/test/ideology">Find my ideology <Icon name="arrow" size={20} /></Link>
            <Link className="btn-ghost lg" to="/tests">See all the tests</Link>
          </div>
          <ul className="dots"><li>Free</li><li>No account</li><li>Private</li><li>Result right away</li></ul>
        </div>
        <Deck />
      </section>

      <TryCube />

      <Reveal as="section" className="wrap portrait">
        <div className="split-head">
          <h2 className="big">The full picture of where you stand</h2>
          <p>Not just left or right: your result shows who, where and how closely people think like you, across {IDEOLOGIES.length} ideologies and more than 700 countries, parties and figures.</p>
        </div>
        <div className="feat-grid stagger-kids">
          {[
            ['book', 'Your ideology', `Which of ${IDEOLOGIES.length} ideologies matches you, and its place on the spectrum`],
            ['globe', 'Your country', `Which of ${COUNTRIES.length} countries' laws are closest to your views`],
            ['party', 'Your party', `The closest of ${PARTIES.filter((x) => !x.historical).length} current parties, in your country or anywhere`],
            ['person', 'Your figure', `Which of ${FIGURES.length} leaders and thinkers, past and present, you agree with most`],
            ['card', 'Your profile', '12 summary scales and 28 detailed axes, on a one-page card you can share'],
            ['percent', 'How close', 'How strongly you match, and the ideologies you are torn between'],
          ].map(([ic, t, d]) => <div key={t} className="feat"><Icon name={ic} size={30} /><div><h3>{t}</h3><p>{d}</p></div></div>)}
        </div>
      </Reveal>

      <ExampleResult />

      <section className="dark-band">
        <Reveal className="wrap how2" stagger>
          <h2 className="big">How it works</h2>
          <p className="lede">Read a statement, say how much you agree, and see where every answer puts you. Nothing more to it.</p>
          <ol>
            <li><small>01</small><h3>Answer</h3><p>Statements on the economy, the state, freedom, religion, the nation, war and technology, with "What does this mean?" under each.</p></li>
            <li><small>02</small><h3>Scored on 28 axes</h3><p>Each answer moves you along its axes, from planning to free market, from secular to religious, from reform to revolution.</p></li>
            <li><small>03</small><h3>See your matches</h3><p>Your closest ideologies, countries, parties and figures, scored statement by statement, and the books to read next.</p></li>
          </ol>
        </Reveal>
      </section>

      <Reveal as="section" className="wrap axes2">
        <div className="split-head">
          <h2 className="big">The 28 axes</h2>
          <p>Every answer moves you along one of 28 axes. They are grouped under 12 themes so the result stays readable, but each axis is scored and shown on its own.</p>
        </div>
        <div className="axis-cards stagger-kids">
          {GROUPS.map((g, k) => (
            <div key={g.id} className="axis-card">
              <h3><small>{String(k + 1).padStart(2, '0')}</small> {GROUP_NAME[g.id]}</h3>
              <ul className="ac-axes">{THEME_AXES[g.id].map((id) => { const a = AXIS_BY_ID[id]; return <li key={id}><AxisIcon id={id} size={18} /><b>{a.name}</b><span>{a.poles ? `${a.poles[0]} ↔ ${a.poles[1]}` : a.positions!.join(' · ')}</span></li> })}</ul>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="wrap">
        <div className="split-head">
          <h2 className="big">The map of ideologies</h2>
          <p>All {IDEOLOGIES.length} ideologies placed by economy (left to right) and authority (top to bottom), with a figure who stands in the middle of each square.</p>
        </div>
        <IdeoGrid />
      </Reveal>

      <Reveal as="section" className="wrap spectrum2">
        <h2 className="big">Six families, eight places on the spectrum</h2>
        <p className="lede">Every ideology has a family, where it comes from, and a place on the spectrum, where it stands. Marxism-Leninism and patriotic socialism are both in the socialist family, but not in the same place.</p>
        <div className="seg">{(['family', 'spectrum'] as const).map((k) => <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{k === 'family' ? 'Families' : 'Spectrum'}</button>)}</div>
        {view === 'family' ? (
          <div className="sp-cards fam-cards stagger-kids">
            {FAMILY_ORDER.map((f) => {
              const xs = IDEOLOGIES.filter((i) => i.family === f), fam = FAMILIES[f]
              return (
                <Link key={f} to="/library" className="sp-card" style={{ background: 'var(--surface)', ['--sp' as string]: fam.colour === '#FFFFFF' ? '#B08D2A' : fam.colour === '#F2C318' ? '#9A7700' : fam.colour }}>
                  <i /><h3>{f}</h3><p>{fam.core}.</p>
                  <div className="lib-mix">{SPECTRUM_STYLES.map((x) => { const k = xs.filter((i) => i.spectrum === x.name).length; return k ? <span key={x.name} style={{ flex: k, background: x.c }} title={`${x.name}: ${k}`} /> : null })}</div>
                  <small>{xs.length} ideologies →</small>
                </Link>
              )
            })}
          </div>
        ) : (
          <>
            <div className="sp-bar">{SPECTRUM_STYLES.map((s) => <i key={s.name} style={{ background: s.c }} />)}</div>
            <div className="sp-cards stagger-kids">
              {SPECTRUM_STYLES.map((s) => (
                <Link key={s.name} to={`/library?sp=${encodeURIComponent(s.name)}`} className="sp-card" style={{ background: s.bg, ['--sp' as string]: s.c }}>
                  <i /><h3>{s.name}</h3><p>{s.desc}</p><small>{spCount(s.name)} ideologies →</small>
                </Link>
              ))}
            </div>
          </>
        )}
      </Reveal>

      <section className="dark-band">
        <Reveal className="wrap depth" stagger>
          <h2>Choose how deep to go</h2>
          <p>Start quick or go all the way. Every depth uses the same statements and gives your result straight away.</p>
          <div className="depth-cards">
            <Link to="/test/axes/short" className="depth-card"><small>Short</small><b><CountUp to={26} /> <span>statements</span></b><p>A first reading of your views.</p><span className="meta"><Icon name="clock" size={16} /> About 5 min</span><span className="go">Start short <Icon name="arrow" size={16} /></span></Link>
            <Link to="/test/axes/medium" className="depth-card hi"><small>Medium <em>Recommended</em></small><b><CountUp to={81} /> <span>statements</span></b><p>Much closer to the ideologies you are torn between.</p><span className="meta"><Icon name="clock" size={16} /> About 15 min</span><span className="go">Start medium <Icon name="arrow" size={16} /></span></Link>
            <Link to="/test/axes/long" className="depth-card"><small>Long</small><b><CountUp to={221} /> <span>statements</span></b><p>Every statement, the most exact result.</p><span className="meta"><Icon name="clock" size={16} /> About 40 min</span><span className="go">Start long <Icon name="arrow" size={16} /></span></Link>
          </div>
          <p className="small">Or try the <Link to="/test/ideology">2-minute ideology test</Link>, the <Link to="/test/foreign">foreign policy test</Link>, or the <Link to="/test/grand">grand test</Link> (all of them in a row).</p>
        </Reveal>
      </section>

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

function TryCube() {
  const [x, setX] = useState(-60), [y, setY] = useState(15), [z, setZ] = useState(-45)
  const you: P3 = [x / 100, y / 100, z / 100]
  const near = nearest(you)
  const row = (label: [string, string], v: number, set: (n: number) => void) => (
    <label className="tc-row"><span>{label[0]}</span>
      <input type="range" min={-100} max={100} value={v} onChange={(e) => set(Number(e.target.value))} style={{ ['--v' as string]: `${(v + 100) / 2}%` }} />
      <span>{label[1]}</span></label>
  )
  return (
    <Reveal as="section" className="wrap trycube">
      <div className="tc-copy">
        <h2 className="big">Try it in ten seconds</h2>
        <p className="lede">Move the sliders to place yourself, and watch the closest of {IDEOLOGIES.length} ideologies change. The test does the same thing properly, on 28 axes.</p>
        {row(['Left', 'Right'], x, setX)}
        {row(['Libertarian', 'Authoritarian'], y, setY)}
        {row(['Progressive', 'Traditional'], z, setZ)}
        <p className="tc-near">Right now you'd be closest to <Link to={`/library/${near.i.slug}`}><b>{near.i.name}</b></Link>.</p>
        <p className="small muted">{near.i.family} · {near.i.spectrum}</p>
        <Link className="btn-dark lg" to="/test/axes/medium">Take the real test <Icon name="arrow" size={20} /></Link>
      </div>
      <div className="tc-cube"><Cube you={you} highlight={near.i.id} /><small className="muted">Drag the cube to turn it. Each dot is an ideology.</small></div>
    </Reveal>
  )
}
