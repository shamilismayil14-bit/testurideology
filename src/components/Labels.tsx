import { FAMILIES } from '../lib/content'
import type { Ideology } from '../lib/types'

/** An ideology's family and place on the spectrum, shown side by side with equal weight. */
export default function Labels({ i, soft }: { i: Pick<Ideology, 'family' | 'spectrum'>; soft?: boolean }) {
  const fam = FAMILIES[i.family]
  return (
    <span className="labels">
      {fam && <span className="pill fam" style={{ background: fam.colour, color: fam.ink, borderColor: fam.colour === '#FFFFFF' ? '#cbbf9a' : fam.colour }}>{i.family}</span>}
      <span className={'pill' + (soft ? ' soft' : '')}>{i.spectrum}</span>
    </span>
  )
}
