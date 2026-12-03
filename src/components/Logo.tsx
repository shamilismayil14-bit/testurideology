const WEDGES = ['#F2C318', '#2E5AAC', '#C8102E', '#141414', '#7A4B2A', '#FFFFFF'] // the six families

/** Logo mark: six family wedges around a centre, like a political compass rose. */
export function LogoMark({ size = 30 }: { size?: number }) {
  const r = 15, c = 16
  const wedge = (i: number) => {
    const a0 = (i * Math.PI) / 3 - Math.PI / 2, a1 = ((i + 1) * Math.PI) / 3 - Math.PI / 2
    return `M${c} ${c} L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} Z`
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      {WEDGES.map((w, i) => <path key={i} d={wedge(i)} fill={w} stroke="var(--ink)" strokeWidth="1" />)}
      <circle cx={c} cy={c} r={5.5} fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.5" />
      <circle cx={c} cy={c} r={2} fill="var(--ink)" />
    </svg>
  )
}

export default function Logo() {
  return <><LogoMark /><span className="wm">testur<b>ideology</b></span></>
}
