import { useEffect, useRef, useState } from 'react'
import type { Axis, Statement } from '../lib/types'
import { AxisIcon } from './ui'

const LABELS = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree']

/** Answer a statement by sliding to one of five stops, then confirming. Shows what the statement measures on request. */
export default function AnswerSlider({ s, axis, value, onAnswer }: { s: Statement; axis: Axis; value: number | undefined; onAnswer: (v: number | null) => void }) {
  const [v, setV] = useState<number>(value ?? 0) // -2..2
  const [touched, setTouched] = useState(value !== undefined)
  const [info, setInfo] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => { setV(value ?? 0); setTouched(value !== undefined); setInfo(false) }, [s.id, value])
  const fromX = (x: number) => {
    const r = track.current!.getBoundingClientRect()
    setV(Math.max(-2, Math.min(2, Math.round(((x - r.left) / r.width) * 4 - 2)))); setTouched(true)
  }
  const drag = (e: React.PointerEvent) => {
    fromX(e.clientX)
    const move = (m: PointerEvent) => fromX(m.clientX)
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }
  const pos = ((v + 2) / 4) * 100
  // which pole agreeing pushes you toward (statements with dir -1 push to the second pole)
  const pole = axis.poles ? axis.poles[(s.dir ?? 1) >= 0 ? 0 : 1] : null
  return (
    <div className="aslider">
      <div className="as-tools">
        <button className={'as-ic' + (info ? ' on' : '')} onClick={() => setInfo(!info)} aria-label="What does this measure?" title="What does this measure?">i</button>
        <button className="as-ic" onClick={() => onAnswer(null)} aria-label="Skip: don't know" title="Skip: don't know">⦸</button>
      </div>
      {info && (
        <p className="as-info"><AxisIcon id={axis.id} size={18} /> This statement is on the <b>{axis.name}</b> axis{axis.poles ? <> ({axis.poles[0]} ↔ {axis.poles[1]})</> : null}.{pole ? <> Agreeing moves you toward <b>{pole.toLowerCase()}</b>; disagreeing moves you the other way.</> : null}</p>
      )}
      <span className={'as-pill' + (touched ? ' on' : '')} style={{ ['--x' as string]: `${pos}%` }}>{touched ? LABELS[v + 2] : 'Slide to answer'}</span>
      <div className="as-ends"><span>Strongly disagree</span><span>Strongly agree</span></div>
      <div className="as-track" ref={track} onPointerDown={drag} role="slider" tabIndex={0} aria-valuemin={-2} aria-valuemax={2} aria-valuenow={v} aria-valuetext={LABELS[v + 2]}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { setV(Math.min(2, v + 1)); setTouched(true); e.stopPropagation() } if (e.key === 'ArrowLeft') { setV(Math.max(-2, v - 1)); setTouched(true); e.stopPropagation() } if (e.key === 'Enter' && touched) onAnswer(v) }}>
        {[0, 25, 50, 75, 100].map((x) => <i key={x} className="as-stop" style={{ left: `${x}%` }} />)}
        <em className="as-fill" style={{ left: `${Math.min(50, pos)}%`, width: `${Math.abs(pos - 50)}%`, opacity: touched ? 1 : 0 }} />
        <span className="as-dot" style={{ left: `${pos}%` }} />
      </div>
      <button className="btn-dark as-next" disabled={!touched} onClick={() => onAnswer(v)}>Next →</button>
    </div>
  )
}
