import { useEffect, useRef, useState } from 'react'
import type { Axis, Statement } from '../lib/types'
import { AxisIcon } from './ui'

/** The word for an answer given as a percentage of agreement (0 = strongly disagree, 100 = strongly agree). */
export function answerWord(pct: number) {
  return pct < 20 ? 'Strongly disagree' : pct < 40 ? 'Disagree' : pct <= 60 ? 'Neutral' : pct <= 80 ? 'Agree' : 'Strongly agree'
}
const toPct = (v: number) => Math.round((v + 2) * 25)

/** Answer a statement by sliding to any percentage of agreement, then confirming. */
export default function AnswerSlider({ s, axis, value, onAnswer }: { s: Statement; axis: Axis; value: number | undefined; onAnswer: (v: number | null) => void }) {
  const [pct, setPct] = useState<number>(value === undefined ? 50 : toPct(value))
  const [touched, setTouched] = useState(value !== undefined)
  const [info, setInfo] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => { setPct(value === undefined ? 50 : toPct(value)); setTouched(value !== undefined); setInfo(false) }, [s.id, value])
  const fromX = (x: number) => {
    const r = track.current!.getBoundingClientRect()
    setPct(Math.max(0, Math.min(100, Math.round(((x - r.left) / r.width) * 100)))); setTouched(true)
  }
  const down = (e: React.PointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); fromX(e.clientX) }
  const move = (e: React.PointerEvent<HTMLDivElement>) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) fromX(e.clientX) }
  const confirm = () => touched && onAnswer(pct / 25 - 2)
  const pole = axis.poles ? axis.poles[(s.dir ?? 1) >= 0 ? 0 : 1] : null
  const key = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setPct((p) => Math.min(100, p + step)); setTouched(true); e.preventDefault(); e.stopPropagation() }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setPct((p) => Math.max(0, p - step)); setTouched(true); e.preventDefault(); e.stopPropagation() }
    if (e.key === 'Enter') { confirm(); e.stopPropagation() }
  }
  return (
    <div className="aslider">
      <div className="as-tools">
        <button className={'as-ic' + (info ? ' on' : '')} onClick={() => setInfo(!info)} aria-label="What does this measure?" title="What does this measure?">i</button>
        <button className="as-ic" onClick={() => onAnswer(null)} aria-label="Skip: don't know" title="Skip: don't know">⦸</button>
      </div>
      {info && (
        <p className="as-info"><AxisIcon id={axis.id} size={18} /> This statement is on the <b>{axis.name}</b> axis{axis.poles ? <> ({axis.poles[0]} ↔ {axis.poles[1]})</> : null}.{pole ? <> Agreeing moves you toward <b>{pole.toLowerCase()}</b>; disagreeing moves you the other way. The further you slide, the more it counts.</> : null}</p>
      )}
      <span className={'as-pill' + (touched ? ' on' : '')}>{touched ? <>{answerWord(pct)} <b>· {pct}%</b></> : 'Slide to answer'}</span>
      <div className="as-ends"><span>Strongly disagree</span><span>Strongly agree</span></div>
      <div className="as-track" ref={track} onPointerDown={down} onPointerMove={move} onKeyDown={key} role="slider" tabIndex={0}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={`${answerWord(pct)}, ${pct}%`}>
        {[0, 25, 50, 75, 100].map((x) => <i key={x} className="as-stop" style={{ left: `${x}%` }} />)}
        <em className="as-fill" style={{ left: `${Math.min(50, pct)}%`, width: `${Math.abs(pct - 50)}%`, opacity: touched ? 1 : 0 }} />
        <span className="as-dot" style={{ left: `${pct}%` }} />
      </div>
      <button className="btn-dark as-next" disabled={!touched} onClick={confirm}>Next →</button>
      <p className="hint">Drag, or use the arrow keys (Shift for 10%). Enter to confirm.</p>
    </div>
  )
}
