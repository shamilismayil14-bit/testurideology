// Pictures added by the site owner in src/photos/ (see the README there). Found at build time.
const figs = import.meta.glob('../photos/figures/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const parts = import.meta.glob('../photos/parties/*.{jpg,jpeg,png,webp,svg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const index = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k.split('/').pop()!.replace(/\.[a-z]+$/, ''), v]))
export const FIGURE_PHOTO: Record<string, string> = index(figs)
export const PARTY_LOGO: Record<string, string> = index(parts)
