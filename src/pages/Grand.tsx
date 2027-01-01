import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { decodeAnswers, linked, packAnswers } from '../lib/codec'
import { IDEOLOGIES, IDEOLOGY_BY_ID, closestIdeologies, ideologyProfile, profileOf, similarity } from '../lib/scoring'
import { encodeScores } from '../lib/scorecode'
import { decodeF, foreignScores, foreignTypes } from '../lib/foreign'
import { DIMS } from '../data/foreign'
import { GRAND_STAGES, grand } from '../lib/grand'
import { Flag, ResumePrompt } from '../components/ui'
import ResultView from '../result/ResultView'
import EditAnswers from '../result/EditAnswers'
import type { AnswerSet } from '../lib/types'
import { encodeAnswers } from '../lib/codec'

/** Start page: what the grand test is, and a button to begin (or carry on). */
export function GrandStart() {
  const nav = useNavigate()
  const running = grand.get()
  const last = linked.get<{ url: string }>('tui.lastGrand')
  const begin = () => { grand.start(); nav(GRAND_STAGES[0].to) }
  if (running) {
    const k = GRAND_STAGES.findIndex((s) => s.id === running.stage)
    return (
      <ResumePrompt title="Carry on with the grand test?"
        detail={`You are on part ${k + 1} of 3 (${GRAND_STAGES[k].name}). Your answers so far are saved in this browser.`}
        onResume={() => nav(GRAND_STAGES[k].to)} onFresh={begin} />
    )
  }
  return (
    <div className="page">
      <h1>The grand test</h1>
      <p className="lede">All three tests in a row, for the most exact result the site can give. Your progress is saved after every answer, so you can stop and come back.</p>
      <ol className="grand-steps">
        <li><b>Ideology test</b><span>5–10 questions that lead to a named ideology.</span></li>
        <li><b>Long axes test</b><span>Every statement (about 220), scored on 28 axes. This is what the matches with ideologies, figures, parties and countries use.</span></li>
        <li><b>Foreign policy test</b><span>37 doctrine statements and conflicts, from Korea to Ukraine, Gaza and Iran.</span></li>
      </ol>
      <p className="small">About 270 questions, 45–60 minutes in total.</p>
      <div className="row">
        <button className="btn primary" onClick={begin}>Start the grand test</button>
        {last && <Link className="btn" to={last.url}>See my last grand result</Link>}
      </div>
    </div>
  )
}

/** One page with all three results; the matches use every statement answered. */
export function GrandResult() {
  const [q, setQ] = useSearchParams()
  const [editing, setEditing] = useState(false)
  const save = (a: AnswerSet) => { const n = new URLSearchParams(q); n.set('a', encodeAnswers(a)); setQ(n, { preventScrollReset: true }) }
  const sorter = q.get('i') ? IDEOLOGY_BY_ID[q.get('i')!] : undefined
  const mods = q.get('mods')?.split('|').filter(Boolean) ?? []
  const aset = useMemo(() => decodeAnswers(q.get('a') ?? ''), [q])
  const p = useMemo(() => profileOf(aset), [aset])
  const close = useMemo(() => closestIdeologies(p, 8), [p])
  const fa = useMemo(() => decodeF(q.get('f') ?? ''), [q])
  const fs = useMemo(() => foreignScores(fa), [fa])
  const ftop = useMemo(() => foreignTypes(fs)[0], [fs])
  const code = useMemo(() => encodeScores(p), [p])
  const share = `${code}*${packAnswers(aset)}`

  // the headline: the ideology test's answer if the axes agree with it closely enough, otherwise the closest by axes
  const sSim = sorter ? similarity(p, ideologyProfile(sorter.id)) ?? 0 : 0
  const sRank = sorter ? 1 + IDEOLOGIES.filter((i) => (similarity(p, ideologyProfile(i.id)) ?? 0) > sSim).length : 0
  const agree = !!sorter && !!close[0] && sSim >= close[0].sim - 8
  const shown = agree ? sorter! : close[0]?.ideology

  if (!shown) return <div className="wrap"><p>No answers yet. <Link to="/test/grand">Start the grand test</Link></p></div>
  const extra = (
    <>
      <section id="tests" className="grand-three rv-box">
        <h2>Your three tests</h2>
        <div className="bt-row three">
          <div>
            <span className="small">Ideology test</span>
            {sorter ? <b><Flag id={sorter.id} h={18} /> {sorter.name}</b> : <b>—</b>}
            {sorter && <span className="small">{sSim}% match with your axes · #{sRank} of {IDEOLOGIES.length}</span>}
          </div>
          <div>
            <span className="small">Long axes test, closest</span>
            {close[0] ? <b><Flag id={close[0].ideology.id} h={18} /> {close[0].ideology.name}</b> : <b>—</b>}
            {close[0] && <span className="small">{close[0].sim}% match</span>}
          </div>
          <div>
            <span className="small">Foreign policy</span>
            <b>{ftop?.type.name ?? '—'}</b>
            {ftop && <span className="small">{ftop.sim}% match · <Link to={`/result/foreign?a=${q.get('f') ?? ''}`}>full result</Link></span>}
          </div>
        </div>
        <p className="small">
          {!sorter || !close[0] ? '' : sorter.id === close[0].ideology.id ? 'The ideology test and the axes test agree.'
            : agree ? `Your axes are nearly as close to ${sorter.name} as to ${close[0].ideology.name}, so the ideology test decides the headline.`
            : `The two tests disagree: the ideology test follows a few key questions, the axes weigh all ${Object.keys(aset.statements).length} statements you answered. The headline follows the axes.`}
        </p>
      </section>
      {DIMS.some((d) => fs[d.id] != null) && <section id="foreign" className="rv-box">
        <h2>Foreign policy</h2>
        {DIMS.map((d) => {
          const x = fs[d.id]
          if (x == null) return null
          const pa = Math.round(((x + 2) / 4) * 100)
          return (
            <div key={d.id} className="axr-wrap" style={{ ['--ac' as string]: d.colours[0], ['--ac2' as string]: d.colours[1] }}>
              <div className="axr" title={d.about}>
                <div className={`axr-l ${pa >= 50 ? 'win' : ''}`}><span>{d.poles[0]}</span></div>
                <div className="axr-bar"><i style={{ width: `${pa}%` }}>{pa >= 14 ? `${pa}%` : ''}</i><i style={{ width: `${100 - pa}%` }}>{100 - pa >= 14 ? `${100 - pa}%` : ''}</i></div>
                <div className={`axr-r ${pa < 50 ? 'win' : ''}`}><span>{d.poles[1]}</span></div>
              </div>
            </div>
          )
        })}
      </section>}
    </>
  )
  return (
    <div className="wrap">
      <ResultView p={p} shown={shown} sim={similarity(p, ideologyProfile(shown.id)) ?? 0} share={share} code={code} editTo="/test/axes/long" extra={extra} tags={agree ? mods : []} title="Your grand test result" onEdit={() => setEditing(true)} aset={aset} onAnswers={save} />
      {editing && <EditAnswers aset={aset} mode="long" onClose={() => setEditing(false)} onSave={(a) => { setEditing(false); save(a) }} />}
    </div>
  )
}
