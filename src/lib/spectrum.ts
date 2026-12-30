/** The places on the spectrum: colour, light background and a plain description. */
export interface SpectrumStyle { name: string; c: string; bg: string; desc: string }
export const SPECTRUM_STYLES: SpectrumStyle[] = [
  { name: 'Radical left', c: '#8B0D1A', bg: '#F1DCDE', desc: 'Wants to end capitalism, usually through revolution: a workers\' state, a planned economy and common ownership.' },
  { name: 'Left', c: '#0F5E3C', bg: '#D7EDE2', desc: 'Wants more equality through elections and reform: strong unions, public services, welfare and rights for minorities.' },
  { name: 'Centre-left', c: '#1F7A72', bg: '#D5EBE8', desc: 'Keeps the market but tames it with a welfare state, fair rules and step-by-step reform.' },
  { name: 'Centre', c: '#4A505A', bg: '#E1E3E6', desc: 'Looks for balance between market and state, reform and stability, and judges each issue on its own.' },
  { name: 'Centre-right', c: '#3F74B5', bg: '#DCE8F5', desc: 'Backs business, family and stability, with a moderate welfare state and firm support for parliamentary democracy.' },
  { name: 'Right', c: '#2D4C86', bg: '#DAE2F2', desc: 'Values free enterprise, tradition, order and the nation, within parliamentary democracy.' },
  { name: 'Far right', c: '#101C3D', bg: '#D7DBE7', desc: 'Puts the nation, ethnicity or faith above equal rights, and distrusts or rejects liberal democracy.' },
  { name: 'Third Position', c: '#53296F', bg: '#E6D9EF', desc: 'Joins anti-liberal or socialist economics with the nation or faith, and sets itself apart from both liberal capitalism and internationalist Marxism.' },
  { name: 'Libertarian', c: '#986400', bg: '#F2E5C6', desc: 'Wants the smallest possible state, or none: free markets, private property and personal freedom.' },
  { name: 'Anarchist', c: '#2B2B2B', bg: '#E5E2DC', desc: 'Rejects the state and every unchosen authority, for free and self-managed communities.' },
]
export const SPECTRUM_BY_NAME = Object.fromEntries(SPECTRUM_STYLES.map((s) => [s.name, s])) as Record<string, SpectrumStyle>
export const spectrumStyle = (name?: string) => SPECTRUM_BY_NAME[name ?? ''] ?? SPECTRUM_BY_NAME.Centre
