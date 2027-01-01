import { useEffect, useState, type ReactNode } from 'react'
import type { AnswerSet, Known } from '../lib/types'
import { TOPICS, setSide, sideOf, sideWord, topicsOf, type Side, type StanceSet, type Topic } from '../lib/stances'
import { FAITHS } from '../lib/faith'
import { REGIONS } from '../lib/regions'
import { flagUrl } from '../lib/refs'
import Icon from './Icons'

export const clearSide = (a: AnswerSet, t: Topic) => setSide(a, t, undefined)

const SETS: Record<StanceSet, { title: string; intro: string; result: string }> = {
  issue: { title: 'Where do you stand on these issues?', result: 'Issues', intro: 'Slide toward the side you agree with. Six of these are also statements in the test, so answering here means you will not be asked again.' },
  now: { title: 'Whose side are you on today?', result: 'Conflicts today', intro: 'Slide toward the side you support, or leave a slider alone if you have no view. People, parties, countries and ideologies that take the same side match you a little more.' },
  past: { title: 'Whose side would you have been on?', result: 'Conflicts in history', intro: 'Slide toward the side you would have supported. These count half as much as the conflicts of today.' },
}

export function Mark({ s }: { s: Side }) {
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

/** A window over the page, closed with Cancel, Escape or a click outside. */
function Window({ title, onClose, onSave, children }: { title: string; onClose: () => void; onSave: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h); document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="ea-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="win" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        <div className="win-body">{children}</div>
        <div className="step-foot"><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-go" onClick={onSave}>Save</button></div>
      </div>
    </div>
  )
}

/** On the result page: the sides you took in one set, and a window to change them. */
export function StandsResult({ a, set, onSave }: { a: AnswerSet; set: StanceSet; onSave?: (a: AnswerSet) => void }) {
  const [draft, setDraft] = useState<AnswerSet | null>(null)
  const rows = topicsOf(set).flatMap((t) => { const v = sideOf(a, t); return v === undefined ? [] : [{ t, v }] })
  const note = { issue: 'Six of these are statements of the test. Gender identity and guns count as half an axis each.', now: 'Each counts as half an axis. Someone who takes your side matches you more, someone on the other side less.', past: 'Each counts half as much as a conflict of today.' }[set]
  return (
    <>
      <div className="st-head"><p className="muted">{rows.length ? note : 'You have not taken a side yet. Adding a few makes your matches sharper.'}</p>{onSave && <button className="btn-dark sm" onClick={() => setDraft(a)}>{rows.length ? 'Change' : 'Take sides'}</button>}</div>
      <SideRows rows={rows} />
      {draft && <Window title={SETS[set].title} onClose={() => setDraft(null)} onSave={() => { onSave?.(draft); setDraft(null) }}><SideGrid set={set} a={draft} onChange={setDraft} /></Window>}
    </>
  )
}

/** In the banner of the result page: first regions and religion. */
export function RegionsButton({ a, onSave }: { a: AnswerSet; onSave: (a: AnswerSet) => void }) {
  const [draft, setDraft] = useState<AnswerSet | null>(null)
  return (
    <>
      <button className="hb-btn" onClick={() => setDraft(a)}>{a.regions ? 'Change' : 'Choose'}</button>
      {draft && <Window title="Regions and religion" onClose={() => setDraft(null)} onSave={() => { onSave(draft); setDraft(null) }}>
        <p className="step-p">Figures, countries and parties from these regions are shown first. Percentages stay the same.</p><RegionPick a={draft} onChange={setDraft} />
        <h3>Your religion</h3><p className="step-p">Only leaves out the politics of other religions.</p><FaithPick a={draft} onChange={setDraft} />
      </Window>}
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
