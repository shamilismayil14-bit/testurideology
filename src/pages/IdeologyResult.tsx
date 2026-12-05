import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { FAMILIES, tintColour } from '../lib/content'
import { withModifiers } from '../lib/flow'
import { IDEOLOGY_BY_ID, ideologyProfile } from '../lib/scoring'
import Poster from '../components/Poster'
import { useEffect } from 'react'
import { linked } from '../lib/codec'
import { decodeScores } from '../lib/scorecode'
import { IDEOLOGIES, closestIdeologies, similarity } from '../lib/scoring'
import { encodeScores } from '../lib/scorecode'
import { Flag, FamilyChip, describe } from '../components/ui'

export default function IdeologyResult() {
  const [q] = useSearchParams()
  const ideology = q.get('i') ? IDEOLOGY_BY_ID[q.get('i')!] : null
  const family = ideology?.family ?? q.get('f') ?? ''
  const mods = q.get('mods')?.split('|').filter(Boolean) ?? []
  const fam = FAMILIES[family]
  const title = ideology ? withModifiers(ideology.name, mods) : withModifiers(family, mods)
  const colour = ideology?.colour ?? fam?.colour ?? '#444'
  const prof = ideology ? ideologyProfile(ideology.id) : null
  const fromTest = !!(useLocation().state as { fromTest?: boolean } | null)?.fromTest
  const loc = useLocation()
  useEffect(() => { if (ideology && fromTest) linked.set('tui.lastSorter', { id: ideology.id, mods, name: title, url: loc.pathname + loc.search }) }, [ideology?.id, fromTest])
  // if the axes test was taken before, show how it compares
  const axesP = (() => { const c = fromTest ? linked.axes()?.code : null; return c ? decodeScores(c) : null })()
  const axesTop = axesP ? closestIdeologies(axesP, 1)[0] : null
  const mySim = axesP && ideology ? similarity(axesP, prof!) ?? 0 : 0
  const myRank = axesP && ideology ? 1 + IDEOLOGIES.filter((i) => (similarity(axesP, ideologyProfile(i.id)) ?? 0) > mySim).length : 0

  return (
    <div className="page result tinted strong" style={tintColour(ideology?.colour, ideology?.family ?? family) as React.CSSProperties}>
      <div className="result-hero" style={{ background: colour, color: colour === '#FFFFFF' ? '#1a1a1a' : undefined }}>
        <span className="result-kicker">Your result</span>
        {ideology && <Flag id={ideology.id} h={84} className="hero-flag" />}
        <h1>{title}</h1>
        <div className="result-meta"><FamilyChip family={ideology?.family ?? family} />{prof?.regime && <span className="tag">Favours: {prof.regime}</span>}</div>
      </div>
      {ideology && prof && <Poster p={prof} top={ideology} title={title} kicker={`${ideology.family} · ${ideology.spectrum} · ideology test`} code={encodeScores(prof)} />}
      {ideology && axesTop && (
        <section className="both-tests">
          <h2>Your two tests</h2>
          <p>
            Your last axes test was closest to <b>{axesTop.ideology.name}</b> ({axesTop.sim}%). {ideology.name} is a {mySim}% match with those axes (#{myRank} of {IDEOLOGIES.length}).
            {axesTop.ideology.id === ideology.id ? ' Both tests agree.' : mySim >= axesTop.sim - 5 ? ' That is close enough that both tests point the same way.' : ' The tests disagree; take the axes test again or compare the two.'}
          </p>
        </section>
      )}
      {ideology ? (
        <section>
          <p>
            {describe(ideology.id) && <>{describe(ideology.id)}<br /><br /></>}
            <b>{ideology.name}</b> belongs to the {ideology.family.toLowerCase()} family ({ideology.spectrum.toLowerCase()}){ideology.branch && ideology.branch !== ideology.family ? ` (branch: ${ideology.branch})` : ''}.
            {ideology.panel && <> Today it is represented by: {ideology.panel}.</>}
            {ideology.texts && <> Key texts and thinkers: {ideology.texts}.</>}
          </p>
          {mods.length > 0 && <p>Your modifiers: {mods.join(', ')}.</p>}
          <div className="row">
            <Link className="btn" to={`/library/${ideology.slug}`}>Read about {ideology.name}</Link>
            <Link className="btn" to="/test/axes/short">See your axes (short test)</Link>
          </div>
        </section>
      ) : (
        <section>
          <p>{fam?.core}</p>
          <div className="row"><Link className="btn primary" to="/test/ideology">Take the ideology test</Link></div>
        </section>
      )}
      <section className="row">
        <Link className="btn" to="/tests">Another test</Link>
      </section>
    </div>
  )
}
