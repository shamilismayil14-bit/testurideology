import { useState } from 'react'
import type { AnswerSet, Known } from '../lib/types'
import { TOPICS, setSide, sideOf, sideWord, topicsOf, type Side, type StanceSet, type Topic } from '../lib/stances'
import { FAITHS, faithName } from '../lib/faith'
import { REGIONS, regionName } from '../lib/regions'
import { flagUrl } from '../lib/refs'
import Icon from './Icons'

export const clearSide = (a: AnswerSet, t: Topic) => setSide(a, t, undefined)

const SETS: Record<StanceSet, { title: string; intro: string; result: string }> = {
  issue: { title: 'Where do you stand on these issues?', result: 'Issues', intro: 'Slide toward the side you agree with. Six of these are also statements in the test, so answering here means you will not be asked again.' },
  now: { title: 'Whose side are you on today?', result: 'Conflicts today', intro: 'Slide toward the side you support, or leave a slider alone if you have no view. People, parties, countries and ideologies that take the same side match you a little more.' },
  past: { title: 'Whose side would you have been on?', result: 'Conflicts in history', intro: 'Slide toward the side you would have supported. These count half as much as the conflicts of today.' },
}

function Mark({ s }: { s: Side }) {
  if (s.flag) return <img className="sd-flag" src={flagUrl(s.flag)} alt="" />
  if (s.stripes) { const n = s.stripes.length; return <span className="sd-flag" style={{ background: `linear-gradient(${s.stripes.map((c, i) => `${c} ${(100 * i) / n}% ${(100 * (i + 1)) / n}%`).join(',')})` }} /> }
  return <i className="sd-dot" style={{ background: s.c }} />
}

/** One topic: two sides and a slider between them. Untouched means no answer; the middle means no side. */
function SideSlider({ t, v, onChange }: { t: Topic; v: number | undefined; onChange: (v: number | undefined) => void }) {
  const pos = v === undefined ? 10 : Math.round(10 - v * 5)
  const c = v === undefined || Math.abs(v) < 0.05 ? 'var(--muted)' : v > 0 ? t.a.c : t.b.c
  const word = v === undefined ? 'Not answered' : sideWord(t, v)
  return (
    <div className={'sd' + (v === undefined ? ' off' : '')} style={{ ['--sc' as string]: c, ['--l' as string]: `${Math.min(pos, 10) * 5}%`, ['--r' as string]: `${100 - Math.max(pos, 10) * 5}%` }}>
      <div className="sd-top"><b id={`sd-${t.id}`}>{t.name}</b><span>{word}</span>{v !== undefined && <button className="sd-x" onClick={() => onChange(undefined)} aria-label={`Clear ${t.name}`} title="Clear">✕</button>}</div>
      <input type="range" min={0} max={20} step={1} value={pos} aria-labelledby={`sd-${t.id}`} aria-valuetext={word}
        onChange={(e) => onChange((10 - Number(e.target.value)) / 5)} onClick={() => { if (v === undefined) onChange(0) }} />
      <div className="sd-ends">
        <button onClick={() => onChange(2)}><Mark s={t.a} /> {t.a.name}</button>
        <button onClick={() => onChange(-2)}>{t.b.name} <Mark s={t.b} /></button>
      </div>
    </div>
  )
}
const SideGrid = ({ set, a, onChange }: { set: StanceSet; a: AnswerSet; onChange: (a: AnswerSet) => void }) => (
  <div className="sd-grid">{topicsOf(set).map((t) => <SideSlider key={t.id} t={t} v={sideOf(a, t)} onChange={(v) => onChange(setSide(a, t, v))} />)}</div>
)

interface StepProps { a: AnswerSet; onChange: (a: AnswerSet) => void; onNext: () => void; onBack?: () => void; kicker: string; last?: boolean }
const Foot = ({ onBack, onNext, onSkip, last, label }: Pick<StepProps, 'onBack' | 'onNext' | 'last'> & { onSkip?: () => void; label?: string }) => (
  <div className="step-foot">
    {onBack ? <button className="btn-ghost" onClick={onBack}>← Back</button> : <span />}
    {onSkip && <button className="btn-ghost" onClick={onSkip}>Skip this part</button>}
    <button className="btn-go" onClick={onNext}>{label ?? (last ? 'See my result' : 'Next')} <Icon name="arrow" size={18} /></button>
  </div>
)

export function SideStep({ set, a, onChange, onSkip, kicker, ...foot }: StepProps & { set: StanceSet; onSkip: () => void }) {
  return (
    <>
      <small className="step-k">{kicker}</small>
      <h2 className="question">{SETS[set].title}</h2>
      <p className="step-p">{SETS[set].intro}</p>
      <SideGrid set={set} a={a} onChange={onChange} />
      <Foot {...foot} onSkip={onSkip} />
    </>
  )
}

function FaithPick({ a, onChange }: Pick<StepProps, 'a' | 'onChange'>) {
  return (
    <div className="pick-grid">
      {FAITHS.map((f) => <button key={f.id} className={'pick' + (a.faith === f.id ? ' on' : '')} aria-pressed={a.faith === f.id} onClick={() => onChange({ ...a, faith: a.faith === f.id ? undefined : f.id })}><b>{f.name}</b></button>)}
      <button className={'pick' + (!a.faith ? ' on' : '')} aria-pressed={!a.faith} onClick={() => onChange({ ...a, faith: undefined })}><b>Prefer not to say</b></button>
    </div>
  )
}
export function FaithStep({ a, onChange, kicker, ...foot }: StepProps) {
  return (
    <>
      <small className="step-k">{kicker}</small>
      <h2 className="question">What is your religion?</h2>
      <p className="step-p">This only stops the test from matching you with the politics of a religion that isn't yours. It never changes your axes: you can be religious and want a secular state. It is not sent to anyone, but it is part of your result link if you share it.</p>
      <FaithPick a={a} onChange={onChange} />
      <Foot {...foot} />
    </>
  )
}

function RegionPick({ a, onChange }: Pick<StepProps, 'a' | 'onChange'>) {
  const on = a.regions ?? []
  const toggle = (id: string) => { const n = on.includes(id) ? on.filter((x) => x !== id) : [...on, id]; onChange({ ...a, regions: n.length ? n : undefined }) }
  return (
    <div className="pick-grid three">
      <button className={'pick wide' + (!on.length ? ' on' : '')} aria-pressed={!on.length} onClick={() => onChange({ ...a, regions: undefined })}><b>The whole world</b><span>No region comes first</span></button>
      {REGIONS.map((r) => <button key={r.id} className={'pick' + (on.includes(r.id) ? ' on' : '')} aria-pressed={on.includes(r.id)} onClick={() => toggle(r.id)}><b>{r.name}</b><span>{r.about}</span></button>)}
    </div>
  )
}
export function RegionStep({ a, onChange, kicker, ...foot }: StepProps) {
  return (
    <>
      <small className="step-k">{kicker}</small>
      <h2 className="question">Which regions matter most to you?</h2>
      <p className="step-p">Pick one or more. Your result then opens with the closest figures, countries and parties from there, and the whole world one click away. Your percentages don't change.</p>
      <RegionPick a={a} onChange={onChange} />
      <Foot {...foot} />
    </>
  )
}

/** Bars from the middle: which side, and how far. */
function SideRows({ rows }: { rows: { t: Topic; v: number; est?: boolean }[] }) {
  return (
    <div className="sr">
      {rows.map(({ t, v, est }) => {
        const n = Math.min(50, Math.abs(v) * 25), left = v > 0
        const c = Math.abs(v) < 0.05 ? 'var(--muted)' : left ? t.a.c : t.b.c
        return (
          <div key={t.id} className={'sr-row' + (est ? ' est' : '')}>
            <b>{t.name}</b>
            <span className={left && n > 1 ? 'won' : ''}>{t.a.name} <Mark s={t.a} /></span>
            <i><em style={{ left: `${left ? 50 - n : 50}%`, width: `${n}%`, background: c }} /></i>
            <span className={!left && n > 1 ? 'won' : ''}><Mark s={t.b} /> {t.b.name}</span>
            <strong>{n < 1.5 ? 'No side' : `${Math.round(n * 2)}%`}</strong>
          </div>
        )
      })}
    </div>
  )
}

/** On the result page: the sides you took, and a window to change them. */
export function StandsResult({ a, onSave }: { a: AnswerSet; onSave?: (a: AnswerSet) => void }) {
  const [draft, setDraft] = useState<AnswerSet | null>(null)
  const rows = (set: StanceSet) => topicsOf(set).flatMap((t) => { const v = sideOf(a, t); return v === undefined ? [] : [{ t, v }] })
  if (draft) return (
    <div className="stands-edit">
      {(['issue', 'now', 'past'] as const).map((s) => <div key={s}><h3>{SETS[s].result}</h3><SideGrid set={s} a={draft} onChange={setDraft} /></div>)}
      <h3>Your religion</h3><FaithPick a={draft} onChange={setDraft} />
      <h3>Regions you want to see first</h3><RegionPick a={draft} onChange={setDraft} />
      <div className="step-foot"><button className="btn-ghost" onClick={() => setDraft(null)}>Cancel</button><button className="btn-go" onClick={() => { onSave?.(draft); setDraft(null) }}>Save</button></div>
    </div>
  )
  const any = (['issue', 'now', 'past'] as const).some((s) => rows(s).length)
  return (
    <>
      <p className="muted">{any ? 'Sides on conflicts, gender identity and guns count as extra, lighter axes. Where the site only estimates the other side\'s view, it counts half.' : 'You have not taken a side yet. Adding a few makes your matches sharper.'}</p>
      {(['issue', 'now', 'past'] as const).map((s) => rows(s).length > 0 && <div key={s} className="stands-set"><h3>{SETS[s].result}</h3><SideRows rows={rows(s)} /></div>)}
      {(a.faith || a.regions) && <p className="muted">{a.faith && <>Religion: <b>{faithName(a.faith)}</b>. </>}{a.regions && <>First regions: <b>{a.regions.map(regionName).join(', ')}</b>.</>}</p>}
      {onSave && <button className="btn-ghost sm" onClick={() => setDraft(a)}>✎ {any ? 'Change' : 'Take sides'}</button>}
    </>
  )
}

/** On the pages of ideologies, countries, parties and figures. */
export function StandsEntity({ known, answers, name }: { known?: Known; answers?: Record<string, number | null>; name: string }) {
  if (!known) return null
  const rows = TOPICS.flatMap((t) => {
    const s = t.statement ? answers?.[t.statement] : undefined
    const v = t.statement ? (s == null ? undefined : s * t.dir!) : known.v[t.id]
    return v === undefined ? [] : [{ t, v, est: !!known.est[t.id] }]
  })
  if (!rows.length) return null
  return (
    <section>
      <h2>Conflicts and issues</h2>
      <SideRows rows={rows} />
      {rows.some((r) => r.est) && <p className="small muted">Faded rows are our estimate, taken from the ideology {name} is closest to. They count half in matches.</p>}
    </section>
  )
}
