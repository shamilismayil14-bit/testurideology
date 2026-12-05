import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { decodeScores, encodeScores } from '../lib/scorecode'
import { useMemo } from 'react'
import { decodeAnswers, packAnswers, unpackAnswers } from '../lib/codec'
import { AXES, IDEOLOGIES, IDEOLOGY_BY_ID, closestIdeologies, ideologyProfile, profileOf, similarity } from '../lib/scoring'
import { linked } from '../lib/codec'
import { Flag, ResultBlurb } from '../components/ui'
import { useEffect } from 'react'
import { AxisBar, IdeologyChip } from '../components/ui'
import Matches from '../components/Matches'
import Poster from '../components/Poster'
import { tintColour } from '../lib/content'

export const GROUPS: [string, string[]][] = [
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
  const codeParam = useParams().code
  // a share link is the score code, optionally followed by '*' and the packed answers (for statement-by-statement matching)
  const aset = useMemo(() => (codeParam ? (codeParam.includes('*') ? unpackAnswers(codeParam.slice(codeParam.indexOf('*') + 1)) : null) : decodeAnswers(enc)), [enc, codeParam])
  const p = useMemo(() => (aset ? profileOf(aset) : decodeScores(codeParam ?? '') ?? profileOf(decodeAnswers(''))), [aset, codeParam])
  const code = useMemo(() => encodeScores(p), [p])
  const share = useMemo(() => (aset ? `${code}*${packAnswers(aset)}` : code), [aset, code])
  // links to compare and map carry the short score code
  const close = useMemo(() => closestIdeologies(p, 5), [p])
  const top = close[0]?.ideology
  const answered = AXES.filter((a) => (p.axes[a.id].n ?? 0) > 0).length

  // Both tests: if the ideology test's result is close to the best axes match (within 5 points),
  // the ideology test settles it and becomes the headline result.
  // only your own finished test is compared and remembered, not a result someone shared with you
  const fromTest = !!(useLocation().state as { fromTest?: boolean } | null)?.fromTest
  const sorter = useMemo(() => fromTest ? linked.get<{ id: string; mods?: string[] }>('tui.lastSorter') : null, [fromTest])
  const sorterIdeo = sorter ? IDEOLOGY_BY_ID[sorter.id] : undefined
  const sorterSim = sorterIdeo ? similarity(p, ideologyProfile(sorterIdeo.id)) ?? 0 : 0
  const sorterRank = sorterIdeo ? 1 + IDEOLOGIES.filter((i) => (similarity(p, ideologyProfile(i.id)) ?? 0) > sorterSim).length : 0
  const agree = !!sorterIdeo && !!close[0] && sorterSim >= close[0].sim - 5
  const shown = agree ? sorterIdeo : top
  useEffect(() => { if (fromTest) linked.set('tui.lastAxes', { code, mode, name: shown?.name, url: `/s/${share}?m=${mode}` }) }, [code, share, fromTest, shown?.name])


  return (
    <div className="page result tinted strong" style={tintColour(shown?.colour, shown?.family) as React.CSSProperties}>

      <Poster p={p} top={shown ?? null} title={shown ? shown.name : 'My axes'} kicker={shown ? `${shown.family} · ${shown.spectrum} · ${agree ? 'both tests' : 'closest ideology'}` : 'Axes test'} code={share} />
      <ResultBlurb ideology={shown} />

      {sorterIdeo && top && (
        <section className="both-tests">
          <h2>Your two tests</h2>
          <div className="bt-row">
            <div><span className="small">Ideology test</span><b><Flag id={sorterIdeo.id} h={18} /> {sorterIdeo.name}</b><span className="small">{sorterSim}% match with your axes · #{sorterRank} of {IDEOLOGIES.length}</span></div>
            <div><span className="small">Axes test, closest</span><b><Flag id={top.id} h={18} /> {top.name}</b><span className="small">{close[0].sim}% match</span></div>
          </div>
          <p className="small">
            {sorterIdeo.id === top.id ? 'Both tests give the same result.'
              : agree ? `Your axes are almost as close to ${sorterIdeo.name} as to ${top.name} (within 5 points), so the ideology test decides: your result is ${sorterIdeo.name}.`
              : `The tests disagree. The ideology test follows a few key questions; the axes test weighs everything you answered equally. Look at the axes where you differ from ${sorterIdeo.name} below, or retake the ideology test.`}
          </p>
          {!agree && <div className="row"><Link className="btn" to="/test/ideology">Retake the ideology test</Link><Link className="btn" to={`/compare?ys=${code}&e=i:${sorterIdeo.slug},i:${top.slug}`}>Compare both with me</Link></div>}
        </section>
      )}

      <section>
        <h2>Closest ideologies</h2>
        <div className="chips">{close.map((c) => <IdeologyChip key={c.ideology.id} ideology={c.ideology} sim={c.sim} />)}</div>
        <p className="small">Match = how close your answers are to each ideology's, statement by statement (see How it works). {answered} of {AXES.length} axes answered.</p>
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
        <Link className="btn" to={`/compare?ys=${code}&e=${close.slice(0, 3).map((c) => `i:${c.ideology.slug}`).join(',')}`}>Compare yourself</Link>
        <Link className="btn" to={`/map?ys=${code}`}>See yourself on the map</Link>
        {mode !== 'long' && <Link className="btn" to={mode === 'short' ? '/test/axes/medium' : '/test/axes/long'}>Take a longer test</Link>}
      </section>
    </div>
  )
}
