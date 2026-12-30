import { FAMILIES } from './content'

export interface FamilyStyle { name: string; c: string; bg: string }
/** A family's colour, dark enough for text on a light page, and its light background. */
const C: Record<string, [string, string]> = {
  Liberalism: ['#8F6E00', '#F5EBC6'], Conservatism: ['#2E5AAC', '#DAE4F5'], Socialism: ['#A81D26', '#F4DCDD'],
  Anarchism: ['#2B2B2B', '#E5E2DC'], Fascism: ['#7A4B2A', '#EDDFD4'], 'Religious politics': ['#8A6A1F', '#F1E7CF'],
}
export const familyStyle = (name?: string): FamilyStyle => {
  const [c, bg] = C[name ?? ''] ?? ['#4A505A', '#E1E3E6']
  return { name: name && FAMILIES[name] ? name : '', c, bg }
}
