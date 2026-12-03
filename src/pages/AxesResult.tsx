import { Link, useSearchParams } from 'react-router-dom'
import { useMemo } from 'react'
import { decodeAnswers } from '../lib/codec'
import { AXES, closestIdeologies, pctFirstPole, profileOf } from '../lib/scoring'
import { shareCard } from '../lib/share'
import { AxisBar, IdeologyChip } from '../components/ui'
import Matches from '../components/Matches'

const GROUPS: [string, string[]][] = [
  ['Who rules', ['1', '2a', '2b', '2c', '22', '24', '26']],
  ['Economy and work', ['3', '10', '18', '21']],
  ['Society and values', ['4', '5', '6', '11', '12', '17', '19']],
  ['State and freedom', ['13', '14', '15', '20', '25']],
  ['Nation and world', ['8', '9', '16', '23', '7']],
]

export default function AxesResult() {
  const [q] = useSearchParams()
  const mode = q.get('m') ?? 'short'
  const enc = q.get('a') ?? ''
  const answers = useMemo(() => decodeAnswers(enc), [enc])
  const p = useMemo(() => profileOf(answers), [answers])
  const close = useMemo(() => closestIdeologies(p, 5), [p])
  const top = close[0]?.ideology
  const answered = AXES.filter((a) => (p.axes[a.id].n ?? 0) > 0).length

  const headline = AXES.filter((a) => a.kind === 'two-pole' && p.axes[a.id].score != null)
    .map((a) => ({ a, s: p.axes[a.id].score! }))
    .sort((x, y) => Math.abs(y.s) - Math.abs(x.s))
    .slice(0, 7)

  return (
    <div className="page result">
      <div className="result-hero" style={{ background: top?.colour ?? '#333', color: top?.colour === '#FFFFFF' ? '#1a1a1a' : undefined }}>
        <span className="result-kicker">Closest ideology</span>
        <h1>{top ? top.name : 'Not enough answers'}</h1>
        <div className="result-meta">
          {p.regime && <span className="tag">Regime: {p.regime}</span>}
          {p.basis && p.basis !== 'None' && <span className="tag">Basis of rule: {p.basis}</span>}
          {p.party && <span className="tag">{p.party}</span>}
        </div>
      </div>

      <section>
        <h2>Closest ideologies</h2>
        <div className="chips">{close.map((c) => <IdeologyChip key={c.ideology.id} ideology={c.ideology} sim={c.sim} />)}</div>
        <p className="small">Match = how close your axis scores are to each ideology's, weighted by how confident each of your scores is. {answered} of {AXES.length} axes answered.</p>
      </section>

      <Matches p={p} mode={mode} />

      {GROUPS.map(([g, ids]) => (
        <section key={g}>
          <h2>{g}</h2>
          {ids.map((id) => <AxisBar key={id} score={p.axes[id]} showFacets={mode === 'long'} />)}
        </section>
      ))}
      {mode === 'medium' && <p className="callout">Take the long test to see the breakdown of each axis.</p>}

      <section className="row">
        <button
          className="btn primary"
          onClick={() =>
            shareCard({
              title: top?.name ?? 'My axes',
              subtitle: `My closest ideology · ${p.regime || 'axes test'}`,
              colour: top?.colour ?? '#333',
              lines: headline.map(({ a, s }) => {
                const pa = pctFirstPole(s)
                return pa >= 50 ? `${a.name}: ${pa}% ${a.poles![0]}` : `${a.name}: ${100 - pa}% ${a.poles![1]}`
              }),
              footer: 'testurideology · beta',
            })
          }
        >
          Share card
        </button>
        <Link className="btn" to={`/compare?you=${enc}&i=${close.slice(0, 2).map((c) => c.ideology.slug).join(',')}`}>Compare yourself</Link>
        <Link className="btn" to={`/map?you=${enc}`}>See yourself on the map</Link>
        {mode !== 'long' && <Link className="btn" to={mode === 'short' ? '/test/axes/medium' : '/test/axes/long'}>Take a longer test</Link>}
      </section>
    </div>
  )
}
