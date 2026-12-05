import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FAMILIES, PERSPECTIVE } from '../lib/content'
import { IDEOLOGY_BY_ID, closestIdeologies, ideologyProfile } from '../lib/scoring'
import { GROUPS, groupScore } from '../lib/groups'
import { FIGURES, closest } from '../lib/refs'
import { ENTITY_BY_KEY } from '../lib/entities'
import { linked } from '../lib/codec'
import { Flag, TakenBanner } from '../components/ui'
import EntityImage from '../components/EntityImage'
import { TESTS } from './Tests'

const SHOW = ['democracy', 'economy', 'morality', 'nationalist', 'religion', 'revolution']
// example cards that take turns at the front of the stack
const EXAMPLES = ['I051', 'I006', 'I034', 'I083', 'I015', 'I113']
const SLOTS = ['front', 'back1', 'back2', 'hidden']

/** The stack of example results: every few seconds the front card slides to the back (paused on hover, off for reduced motion). */
function ExampleStack() {
  const [turn, setTurn] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setTurn((n) => n + 1), 3200)
    return () => clearInterval(t)
  }, [paused])
  return (
    <div className="xstack" aria-label="Example results" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <span className="xs-label">Example results</span>
      {EXAMPLES.map((id, k) => {
        const slot = (k - turn % EXAMPLES.length + EXAMPLES.length) % EXAMPLES.length
        return <ExampleCard key={id} id={id} className={SLOTS[Math.min(slot, 3)]} />
      })}
    </div>
  )
}

/** A small example result card, made from a real ideology's own answers. */
function ExampleCard({ id, className }: { id: string; className: string }) {
  const i = IDEOLOGY_BY_ID[id]
  const p = ideologyProfile(id)
  const fam = FAMILIES[i.family]
  const fig = closest(p, FIGURES, 1)[0]
  const figE = fig ? ENTITY_BY_KEY[`f:${fig.ref.id}`] : null
  const near = closestIdeologies(p, 2, id)[0]
  return (
    <div className={`xcard ${className}`} style={{ background: fam.colour === '#FFFFFF' ? '#8A6D3B' : fam.colour, color: fam.ink === '#1a1a1a' ? '#fff' : fam.ink }}>
      <div className="xc-top"><b>testur<span>ideology</span></b><small>Example result</small></div>
      <span className="xc-kicker">{i.family} · {i.spectrum}</span>
      <h3>{i.name}</h3>
      <div className="xc-body">
        <div className="xc-fig">
          <Flag id={id} h={46} />
          {figE && <><EntityImage e={figE} size={44} /><small>Closest figure</small><b>{figE.name}</b></>}
        </div>
        <ul className="xc-bars">
          {GROUPS.filter((g) => SHOW.includes(g.id)).map((g) => {
            const s = groupScore(p, g)
            const pct = s == null ? 50 : Math.round(((s + 2) / 4) * 100)
            const side = pct >= 50 ? 0 : 1
            return (
              <li key={g.id}>
                <span>{g.poles[side]}</span>
                <i><em style={{ width: `${side === 0 ? pct : 100 - pct}%`, background: g.colours[side] }} /></i>
                <small>{side === 0 ? pct : 100 - pct}%</small>
              </li>
            )
          })}
        </ul>
      </div>
      {near && <div className="xc-foot">Next closest: {near.ideology.name}</div>}
    </div>
  )
}

export default function Home() {
  const nav = useNavigate()
  const sorter = linked.sorter(), axes = linked.axes()
  const saved = axes ?? sorter
  return (
    <div className="page wide home">
      {saved && (
        <TakenBanner which="" name={[sorter?.name, axes?.name].filter(Boolean).join(' · ') || undefined}
          onView={() => nav(saved.url ?? '/tests', { state: { fromTest: true } })}
          onRetake={() => nav('/tests')} />
      )}

      <section className="home-hero">
        <div>
          <h1>Where do you <em>really</em> stand in politics?</h1>
          <p className="lede">
            Answer plain questions, one at a time, and find your ideology, plus the countries, parties and figures, past and present,
            closest to what you think. Two minutes for the quick test, more if you want the full map of your views.
          </p>
          <div className="home-cta">
            <Link className="eh-btn" to="/test/ideology">Find my ideology →</Link>
            <Link className="btn-outline" to="/tests">See all the tests</Link>
          </div>
          <ul className="home-points"><li>Free</li><li>No account</li><li>Nothing leaves your browser</li><li>Result right away</li></ul>
        </div>
        <ExampleStack />
      </section>

      <section>
        <h2>Pick a test</h2>
        <div className="cards">
          {TESTS.map((t) => (
            <Link key={t.to} to={t.to} className="card">
              <span className="card-kind">{t.kind}</span>
              <h3>{t.title}</h3>
              <p>{t.desc}</p>
              <span className="card-meta">{t.meta}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-how">
        <h2>How it works</h2>
        <ol>
          <li><b>Answer</b><span>Plain questions, with "What does this mean?" under each one if a word is unclear.</span></li>
          <li><b>Get your result</b><span>Your ideology, your scores on 12 groups and 28 axes, and a one-page summary you can download or share.</span></li>
          <li><b>Explore</b><span>140 ideologies, 196 countries, 257 parties and 278 figures, all scored on the same statements. Compare up to 12 at once.</span></li>
        </ol>
        <p className="small"><Link to="/methodology">How everything is scored →</Link></p>
      </section>

      <section className="perspective">
        <h2>Perspective</h2>
        <p>{PERSPECTIVE}</p>
      </section>
    </div>
  )
}
