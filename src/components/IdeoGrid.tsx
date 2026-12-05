import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { COLS, ROWS, grid } from '../lib/cube'
import { ENTITY_BY_KEY } from '../lib/entities'
import EntityImage from './EntityImage'
import { spectrumStyle } from '../lib/spectrum'

const TINT = [['#F6D9DC', '#EADDF2', '#DCE3F3'], ['#F8E6D6', '#ECECEC', '#DDF0F2'], ['#DDF0DE', '#EEF3D6', '#F6F0D2']]
const DOT = [['#E05561', '#B05CC9', '#5A72D6'], ['#E8A35A', '#A9AAAE', '#3FB5C2'], ['#4DB35F', '#A3C447', '#D8B92E']]

/** The 3x3 map: authority (rows) by economy (columns), with the ideologies and a figure in each square. */
export default function IdeoGrid({ you }: { you?: [number, number] }) {
  const cells = useMemo(() => grid(), [])
  return (
    <div className="igrid stagger-kids">
      {cells.flat().map(({ r, k, ideas, figs }) => {
        const name = r === 1 && k === 1 ? 'Centre' : `${ROWS[r] === 'Centre' ? '' : ROWS[r] + ' '}${COLS[k] === 'Centre' ? 'centre' : COLS[k].toLowerCase()}`.trim()
        const fig = figs[0] ? ENTITY_BY_KEY[`f:${figs[0].f.id}`] : null
        const mine = you && you[0] === r && you[1] === k
        return (
          <div key={`${r}${k}`} className={'icell' + (mine ? ' mine' : '')} style={{ background: TINT[r][k] }}>
            <small><i style={{ background: DOT[r][k] }} />{name.charAt(0).toUpperCase() + name.slice(1)}{mine && <b> · you</b>}</small>
            <span className="icount">{ideas.length} ideologies</span>
            <ul>{ideas.slice(0, 4).map(({ i }) => <li key={i.id}><Link to={`/library/${i.slug}`}><i style={{ background: spectrumStyle(i.spectrum).c }} />{i.name}</Link></li>)}</ul>
            {fig && <Link to={fig.url} className="ifig"><EntityImage e={fig} size={54} /><span>{fig.name}</span></Link>}
          </div>
        )
      })}
    </div>
  )
}
