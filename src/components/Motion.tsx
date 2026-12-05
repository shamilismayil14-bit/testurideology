import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react'

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** true once the element has scrolled into view */
export function useInView<T extends Element>(margin = '0px 0px -10% 0px') {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (reduced() || !('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [seen, margin])
  return [ref, seen] as const
}

/** Fades and slides its children up when they come into view. `stagger` delays each direct child a little more. */
export function Reveal({ as: Tag = 'div', className = '', stagger, children, ...rest }: { as?: ElementType; className?: string; stagger?: boolean; children: ReactNode } & Record<string, unknown>) {
  const [ref, seen] = useInView<HTMLElement>()
  return <Tag ref={ref} className={`reveal${stagger ? ' stagger' : ''}${seen ? ' in' : ''} ${className}`} {...rest}>{children}</Tag>
}

/** Counts up from 0 to `to` when it comes into view. */
export function CountUp({ to, suffix = '', ms = 1100 }: { to: number; suffix?: string; ms?: number }) {
  const [ref, seen] = useInView<HTMLSpanElement>()
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (reduced()) { setV(to); return }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, to, ms])
  return <span ref={ref}>{v.toLocaleString()}{suffix}</span>
}

/** A circular match ring that fills and counts up when seen. */
export function MatchRing({ pct, colour, size = 104 }: { pct: number; colour: string; size?: number }) {
  const [ref, seen] = useInView<HTMLDivElement>()
  const r = 44, c = 2 * Math.PI * r
  return (
    <div ref={ref} className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="6" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={colour} strokeWidth="6" strokeLinecap="round" transform="rotate(-90 50 50)"
          strokeDasharray={c} strokeDashoffset={seen ? c * (1 - pct / 100) : c} style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.2,.7,.2,1)' }} />
      </svg>
      <div className="ring-txt"><b>{seen ? <CountUp to={pct} suffix="%" /> : '0%'}</b><small>match</small></div>
    </div>
  )
}
