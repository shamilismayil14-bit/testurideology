import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { decodeAnswers } from '../lib/codec'
import { FAMILIES, FAMILY_ORDER } from '../lib/content'
import { MAP_POINTS, project } from '../lib/pca'
import { profileOf } from '../lib/scoring'

export default function MapPage() {
  const [q] = useSearchParams()
  const you = q.get('you')
  const nav = useNavigate()
  const [hover, setHover] = useState<string | null>(null)
  const youXY = useMemo(() => (you ? project(profileOf(decodeAnswers(you))) : null), [you])
  const pts = MAP_POINTS.map((m) => m.xy).concat(youXY ? [youXY] : [])
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const W = 900, H = 640, P = 30
  const sx = (x: number) => P + ((x - x0) / (x1 - x0 || 1)) * (W - 2 * P)
  const sy = (y: number) => P + ((y - y0) / (y1 - y0 || 1)) * (H - 2 * P)
  const hv = MAP_POINTS.find((m) => m.ideology.id === hover)
  return (
    <div className="page wide">
      <h1>Map</h1>
      <p className="lede">Every ideology placed by how similar its axis scores are (the two strongest patterns in the data). Nearby dots think alike. Click a dot to open it.</p>
      <div className="legend">
        {FAMILY_ORDER.map((f) => <span key={f}><i style={{ background: FAMILIES[f].colour }} />{f}</span>)}
        {youXY && <span><i className="you" />You</span>}
      </div>
      <div className="map-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} className="map" role="img" aria-label="Similarity map of ideologies">
          {MAP_POINTS.map(({ ideology: i, xy }) => (
            <circle
              key={i.id}
              cx={sx(xy[0])}
              cy={sy(xy[1])}
              r={hover === i.id ? 9 : 6.5}
              style={{ fill: i.colour, stroke: i.colour.toUpperCase() === '#FFFFFF' ? '#8a8f99' : 'rgba(0,0,0,.35)' }}
              onMouseEnter={() => setHover(i.id)}
              onMouseLeave={() => setHover(null)}
              onClick={() => nav(`/library/${i.slug}`)}
            >
              <title>{i.name}</title>
            </circle>
          ))}
          {youXY && (
            <g>
              <circle cx={sx(youXY[0])} cy={sy(youXY[1])} r={11} className="you-dot" />
              <text x={sx(youXY[0]) + 14} y={sy(youXY[1]) + 5} className="you-label">You</text>
            </g>
          )}
          {hv && <text x={sx(hv.xy[0]) + 12} y={sy(hv.xy[1]) - 10} className="map-label">{hv.ideology.name}</text>}
        </svg>
      </div>
    </div>
  )
}
