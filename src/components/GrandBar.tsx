import { GRAND_STAGES, grand, type GrandStage } from '../lib/grand'

/** Shown above each part while the grand test is running. */
export default function GrandBar({ stage }: { stage: GrandStage }) {
  if (!grand.on(stage)) return null
  const k = GRAND_STAGES.findIndex((s) => s.id === stage)
  return (
    <div className="grand-bar">
      <b>Grand test</b>
      <ol>{GRAND_STAGES.map((s, i) => <li key={s.id} className={i < k ? 'done' : i === k ? 'now' : ''}>{i + 1}. {s.name}</li>)}</ol>
    </div>
  )
}
