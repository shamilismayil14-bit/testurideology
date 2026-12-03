import { Link, useSearchParams } from 'react-router-dom'
import { useMemo } from 'react'
import { decodeAnswers } from '../lib/codec'
import { AXES, closestIdeologies, profileOf } from '../lib/scoring'
import { AxisBar, IdeologyChip } from '../components/ui'
import Matches from '../components/Matches'
import Poster from '../components/Poster'
import { tintFor } from '../lib/content'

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


  return (
    <div className="page result tinted" style={tintFor(top?.family) as React.CSSProperties}>

      <Poster p={p} top={top ?? null} title={top ? top.name : 'My axes'} kicker={top ? `${top.family} · closest ideology` : 'Axes test'} link={window.location.href} />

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
        <Link className="btn" to={`/compare?you=${enc}&e=${close.slice(0, 3).map((c) => `i:${c.ideology.slug}`).join(',')}`}>Compare yourself</Link>
        <Link className="btn" to={`/map?you=${enc}`}>See yourself on the map</Link>
        {mode !== 'long' && <Link className="btn" to={mode === 'short' ? '/test/axes/medium' : '/test/axes/long'}>Take a longer test</Link>}
      </section>
    </div>
  )
}
