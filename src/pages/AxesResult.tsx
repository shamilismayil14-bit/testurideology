import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { decodeScores, encodeScores } from '../lib/scorecode'
import { useMemo } from 'react'
import { decodeAnswers, packAnswers, unpackAnswers } from '../lib/codec'
import { AXES, IDEOLOGIES, IDEOLOGY_BY_ID, closestIdeologies, ideologyProfile, profileOf, similarity } from '../lib/scoring'
import { linked } from '../lib/codec'
import { Flag } from '../components/ui'
import { useEffect, useState } from 'react'
import EditAnswers from '../result/EditAnswers'
import { encodeAnswers } from '../lib/codec'
import ResultView from '../result/ResultView'
import type { AnswerSet } from '../lib/types'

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
  const nav = useNavigate()
  const save = (a: AnswerSet) => nav(`/result/axes?m=${mode}&a=${encodeURIComponent(encodeAnswers(a))}`, { state: { fromTest: true }, preventScrollReset: true })
  const [editing, setEditing] = useState(false)
  useEffect(() => { if (fromTest) linked.set('tui.lastAxes', { code, mode, name: shown?.name, url: `/s/${share}?m=${mode}` }) }, [code, share, fromTest, shown?.name])


  if (!shown || !close[0]) return <div className="wrap"><p>No answers yet. <Link to="/tests">Take a test</Link></p></div>
  const extra = sorterIdeo && top ? (
    <section id="tests" className="both-tests rv-box">
      <h2>Your two tests</h2>
      <div className="bt-row">
        <div><span className="small">Ideology test</span><b><Flag id={sorterIdeo.id} h={18} /> {sorterIdeo.name}</b><span className="small">{sorterSim}% match with your axes · #{sorterRank} of {IDEOLOGIES.length}</span></div>
        <div><span className="small">Axes test, closest</span><b><Flag id={top.id} h={18} /> {top.name}</b><span className="small">{close[0].sim}% match</span></div>
      </div>
      <p className="small">
        {sorterIdeo.id === top.id ? 'Both tests give the same result.'
          : agree ? `Your axes are almost as close to ${sorterIdeo.name} as to ${top.name} (within 5 points), so the ideology test decides: your result is ${sorterIdeo.name}.`
          : `The tests disagree. The ideology test follows a few key questions; the axes test weighs everything you answered equally. Compare the two below, or retake the ideology test.`}
      </p>
      {!agree && <div className="row"><Link className="btn-ghost" to="/test/ideology">Retake the ideology test</Link><Link className="btn-ghost" to={`/compare?ys=${code}&e=i:${sorterIdeo.slug},i:${top.slug}`}>Compare both with me</Link></div>}
    </section>
  ) : null
  const shownSim = shown.id === top?.id ? close[0].sim : sorterSim
  return (
    <div className="wrap">
      <ResultView p={p} shown={shown} sim={shownSim} share={share} code={code} editTo={`/test/axes/${mode}`} extra={extra} onEdit={aset ? () => setEditing(true) : undefined} aset={aset ?? undefined} onAnswers={aset ? save : undefined} />
      {editing && aset && <EditAnswers aset={aset} mode={mode} onClose={() => setEditing(false)}
        onSave={(a) => { setEditing(false); nav(`/result/axes?m=${mode}&a=${encodeURIComponent(encodeAnswers(a))}`, { state: { fromTest: true } }); window.scrollTo({ top: 0 }) }} />}
      {mode !== 'long' && <p className="callout">This was the {mode} test ({answered} of {AXES.length} axes answered). <Link to={mode === 'short' ? '/test/axes/medium' : '/test/axes/long'}>Take a longer test</Link> for a sharper result.</p>}
    </div>
  )
}
