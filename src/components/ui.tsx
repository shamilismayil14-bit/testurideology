import { useState } from "react"
import { Link } from 'react-router-dom'
import { FAMILIES, inkFor } from '../lib/content'
import { AXIS_BY_ID, pctFirstPole } from '../lib/scoring'
import type { AxisScore, Ideology } from '../lib/types'
import flags from '../data/flags.json'
import axisStyle from '../data/axisStyle.json'

export const AXIS_STYLE = axisStyle as unknown as Record<string, { colour: string; colour2: string; icon: string; icon2: string; words?: [string[], string[]] }>

/** One-word description of where a score sits on an axis (null near the middle). */
export function axisWord(id: string, score: number | null | undefined): string | null {
  const w = AXIS_STYLE[id]?.words
  if (!w || score == null) return null
  const pct = ((score + 2) / 4) * 100
  const side = pct >= 50 ? 0 : 1
  const lean = side === 0 ? pct : 100 - pct
  if (lean < 60) return null
  return w[side][lean >= 90 ? 2 : lean >= 75 ? 1 : 0]
}

/** Coloured round icon for an axis. */
export function AxisIcon({ id, size = 26, side = 0 }: { id: string; size?: number; side?: 0 | 1 }) {
  const st = AXIS_STYLE[id]
  if (!st) return null
  const body = side === 1 ? st.icon2 ?? st.icon : st.icon
  return (
    <span className="axis-icon" style={{ background: side === 1 ? st.colour2 : st.colour, width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="#fff" dangerouslySetInnerHTML={{ __html: body.replace(/currentColor/g, '#fff') }} />
    </span>
  )
}

const FLAGS = flags as Record<string, string>

/** The ideology's flag (3:2). */
export function Flag({ id, h = 20, className = '' }: { id: string; h?: number; className?: string }) {
  const svg = FLAGS[id]
  if (!svg) return null
  return <span className={`flag ${className}`} style={{ height: h, width: (h * 3) / 2 }} dangerouslySetInnerHTML={{ __html: svg }} aria-hidden />
}

export function FamilyChip({ family }: { family: string }) {
  const f = FAMILIES[family]
  return (
    <span className="chip" style={{ background: f?.colour, color: f?.ink }}>
      {family}
    </span>
  )
}

import DESCRIBE from '../data/describe.json'
/** One- or two-sentence description of an ideology. */
export const describe = (id: string) => (DESCRIBE as Record<string, string>)[id] ?? ''

/** The headline ideology's description, shown under a test result. */
export function ResultBlurb({ ideology }: { ideology?: Ideology | null }) {
  if (!ideology || !describe(ideology.id)) return null
  return (
    <section className="blurb">
      <p><b>{ideology.name}:</b> {describe(ideology.id)} <Link to={`/library/${ideology.slug}`}>More</Link></p>
    </section>
  )
}

export function IdeologyChip({ ideology, sim }: { ideology: Ideology; sim?: number }) {
  return (
    <Link to={`/library/${ideology.slug}`} className="ichip" title={`${ideology.family} · ${ideology.spectrum}. ${describe(ideology.id)}`} style={{ background: ideology.colour, color: inkFor(ideology.colour) }}>
      <Flag id={ideology.id} h={16} />
      <span>{ideology.name}</span>
      {sim !== undefined && <b>{sim}%</b>}
    </Link>
  )
}

/** Two-sided bar: both poles named, both percentages shown (plan section 8). */
/** One compact row per axis (like 12axes): pole, bar, pole. The winning side is bold and carries the axis's nickname. */
export function AxisBar({ score, showFacets }: { score: AxisScore; showFacets?: boolean }) {
  const axis = AXIS_BY_ID[score.axisId]
  const st = AXIS_STYLE[axis.id]
  if (axis.kind === 'position') {
    return (
      <div className="axr axr-pos" style={{ ['--ac' as string]: st?.colour }} title={axis.name}>
        <div className="axr-l"><AxisIcon id={axis.id} size={20} /><span><b>{axis.name}</b></span></div>
        <div className="positions">
          {axis.positions!.map((p) => <span key={p} className={p === score.position ? 'pos on' : 'pos'}>{p}</span>)}
        </div>
      </div>
    )
  }
  const [a, b] = axis.poles!
  if (score.score == null) {
    return (
      <div className="axr muted" title={axis.name}>
        <div className="axr-l"><AxisIcon id={axis.id} size={20} /><span>{a}</span></div>
        <div className="axr-bar empty"><span>not answered</span></div>
        <div className="axr-r"><span>{b}</span><AxisIcon id={axis.id} size={20} side={1} /></div>
      </div>
    )
  }
  const pa = pctFirstPole(score.score)
  const word = axisWord(axis.id, score.score)
  const win = pa >= 50 ? 0 : 1
  const facets = showFacets && score.facets.length > 1
  return (
    <div className="axr-wrap" style={{ ['--ac' as string]: st?.colour, ['--ac2' as string]: st?.colour2 }}>
      <div className="axr"
        title={`${axis.name}${score.confidence !== 'none' ? ` · ${score.confidence} confidence` : ''}`}>
        <div className={`axr-l ${win === 0 ? 'win' : ''}`}><AxisIcon id={axis.id} size={20} /><span>{a}{win === 0 && word && <em>{word}</em>}</span></div>
        <div className="axr-bar" role="img" aria-label={`${axis.name}: ${a} ${pa}%, ${b} ${100 - pa}%`}>
          <i style={{ width: `${pa}%` }}>{pa >= 14 ? `${pa}%` : ''}</i>
          <i style={{ width: `${100 - pa}%` }}>{100 - pa >= 14 ? `${100 - pa}%` : ''}</i>
        </div>
        <div className={`axr-r ${win === 1 ? 'win' : ''}`}><span>{b}{win === 1 && word && <em>{word}</em>}</span><AxisIcon id={axis.id} size={20} side={1} /></div>
      </div>
      {facets && (
        <details className="axr-facets">
          <summary>{axis.name}: breakdown</summary>
          {score.facets.map((f) => {
            const p = f.score == null ? null : pctFirstPole(f.score)
            return (
              <div className="facet" key={f.name}>
                <span className="facet-name">{f.name}</span>
                {f.n < 2 || p == null ? <span className="facet-na">not enough answers</span>
                  : <div className="fbar"><div style={{ width: `${p}%` }} /><span>{p}% / {100 - p}%</span></div>}
              </div>
            )
          })}
        </details>
      )}
    </div>
  )
}

export function Spider({ series, axes }: { series: { name: string; colour: string; values: (number | null)[] }[]; axes: string[] }) {
  const N = axes.length, R = 150, cx = 200, cy = 190
  const pt = (i: number, v: number) => {
    const ang = (Math.PI * 2 * i) / N - Math.PI / 2
    const r = ((v + 2) / 4) * R
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]
  }
  return (
    <svg viewBox="0 0 400 390" className="spider" role="img" aria-label="Comparison chart">
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} points={axes.map((_, i) => pt(i, k * 4 - 2).join(',')).join(' ')} className="grid" />
      ))}
      {axes.map((a, i) => {
        const [x, y] = pt(i, 2.35)
        return <text key={a} x={x} y={y} className="spider-label" textAnchor="middle" dominantBaseline="middle">{a}</text>
      })}
      {series.map((s) => (
        <polygon key={s.name} points={s.values.map((v, i) => pt(i, v ?? 0).join(',')).join(' ')} style={{ fill: s.colour, stroke: s.colour }} className="series" />
      ))}
    </svg>
  )
}

/** "What does this mean?" — a plain-language explanation under a question. */
export function Help({ text, options, explain }: { text?: string; options?: string[]; explain?: string[] }) {
  const [open, setOpen] = useState(false)
  const lines = options && explain ? options.map((o, i) => [o, explain[i]] as const).filter(([, e]) => e) : []
  if (!text && !lines.length) return null
  return (
    <div className="help">
      <button className="help-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span aria-hidden>?</span> {open ? 'Hide explanation' : 'What does this mean?'}
      </button>
      {open && (
        <div className="help-text">
          {text && <p>{text}</p>}
          {lines.length > 0 && (
            <dl className="help-opts">
              {lines.map(([o, e]) => (<div key={o}><dt>{o}</dt><dd>{e}</dd></div>))}
            </dl>
          )}
        </div>
      )}
    </div>
  )
}

/** Shown when a test is opened with unfinished progress: carry on, or start clean. */
export function ResumePrompt({ title, detail, resumeLabel = 'Resume', freshLabel = 'Start a new test', onResume, onFresh }: {
  title: string; detail: string; resumeLabel?: string; freshLabel?: string; onResume: () => void; onFresh: () => void
}) {
  return (
    <div className="page runner">
      <div className="resume-card">
        <h2>{title}</h2>
        <p>{detail}</p>
        <div className="resume-actions">
          <button className="btn primary" onClick={onResume}>{resumeLabel}</button>
          <button className="btn" onClick={onFresh}>{freshLabel}</button>
        </div>
      </div>
    </div>
  )
}

/** "You have already taken the test": view the saved result or retake. */
export function TakenBanner({ name, which, onView, onRetake, compact }: { name?: string; which?: string; onView: () => void; onRetake?: () => void; compact?: boolean }) {
  return (
    <div className={'taken' + (compact ? ' compact' : '')}>
      <div>
        <h2>You have already taken {which ? `the ${which}` : 'this'} test</h2>
        <p>{name ? <>Your result was <b>{name}</b>. </> : null}It is saved in this browser, just open it again.</p>
      </div>
      <div className="taken-actions">
        <button className="btn primary" onClick={onView}>View results →</button>
        {onRetake && <button className="btn" onClick={onRetake}>Retake the test</button>}
      </div>
    </div>
  )
}
