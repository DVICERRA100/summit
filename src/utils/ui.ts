import type { Mountain } from '../data/mountains'

export const COLLECTION_ACCENTS = [
  { text: 'text-violet-300', border: 'border-violet-400/25', bg: 'bg-violet-500/10', activeBg: 'bg-violet-500/18' },
  { text: 'text-cyan-300', border: 'border-cyan-400/25', bg: 'bg-cyan-500/10', activeBg: 'bg-cyan-500/18' },
  { text: 'text-emerald-300', border: 'border-emerald-400/25', bg: 'bg-emerald-500/10', activeBg: 'bg-emerald-500/18' },
  { text: 'text-amber-300', border: 'border-amber-400/25', bg: 'bg-amber-500/10', activeBg: 'bg-amber-500/18' },
  { text: 'text-rose-300', border: 'border-rose-400/25', bg: 'bg-rose-500/10', activeBg: 'bg-rose-500/18' },
  { text: 'text-sky-300', border: 'border-sky-400/25', bg: 'bg-sky-500/10', activeBg: 'bg-sky-500/18' },
] as const

export interface ElevationRangeValue {
  min: number
  max: number | null
}

export interface ElevationRangeOption extends ElevationRangeValue {
  label: string
  shortLabel: string
  previewElevation: number
}

export interface GraphicsPreferences {
  polygonDetail: number
  elevationRange: ElevationRangeValue
  cloudOpacity: number
  cloudDensity: number
  cloudSpeed: number
  brightness: number
  geometryBlendAmount: number
  isSimplified: boolean
  isBlended: boolean
  isSmoothShaded: boolean
}

export interface SearchEmptyStateCopy {
  title: string
  detail: string
}

export type SearchSourceFilter = 'all' | 'next' | 'saved' | 'recent'

export function getCollectionAccent(collectionId: string) {
  const hash = Array.from(collectionId).reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return COLLECTION_ACCENTS[hash % COLLECTION_ACCENTS.length]
}

export function getElevationTierStyle(elevation: number) {
  if (elevation >= 26000) return { dot: 'bg-violet-500', text: 'text-violet-400', border: 'border-violet-500/30', bgActive: 'bg-violet-500/15' }
  if (elevation >= 20000) return { dot: 'bg-rose-500', text: 'text-rose-400', border: 'border-rose-500/30', bgActive: 'bg-rose-500/15' }
  if (elevation >= 14000) return { dot: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/30', bgActive: 'bg-amber-500/15' }
  if (elevation >= 12000) return { dot: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500/30', bgActive: 'bg-orange-500/15' }
  if (elevation >= 10000) return { dot: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/30', bgActive: 'bg-emerald-500/15' }
  return { dot: 'bg-sky-500', text: 'text-sky-400', border: 'border-sky-500/30', bgActive: 'bg-sky-500/15' }
}

export function getElevationTierLabel(elevation: number) {
  if (elevation >= 26000) return '26K+ Elite'
  if (elevation >= 20000) return '20K High Altitude'
  if (elevation >= 14000) return '14er Tier'
  if (elevation >= 12000) return '12K Alpine'
  if (elevation >= 10000) return '10K Summit'
  return 'Below 10K'
}

export const DEFAULT_GRAPHICS_PREFERENCES: GraphicsPreferences = {
  polygonDetail: 100,
  elevationRange: { min: 0, max: null },
  cloudOpacity: 0.2,
  cloudDensity: 2.0,
  cloudSpeed: 1,
  brightness: 1,
  geometryBlendAmount: 0.5,
  isSimplified: false,
  isBlended: false,
  isSmoothShaded: false,
}

export function isMountainInElevationRange(mountain: Mountain, range: ElevationRangeValue): boolean {
  if (mountain.elevation < range.min) return false
  if (range.max !== null && mountain.elevation >= range.max) return false
  return true
}

export function loadGraphicsPreferences(): GraphicsPreferences {
  try {
    const raw = localStorage.getItem('summit-graphics-preferences')
    if (!raw) return DEFAULT_GRAPHICS_PREFERENCES

    const parsed = JSON.parse(raw) as Partial<GraphicsPreferences> & { elevationRange?: Partial<ElevationRangeValue> }
    return {
      ...DEFAULT_GRAPHICS_PREFERENCES,
      ...parsed,
      elevationRange: {
        min: typeof parsed.elevationRange?.min === 'number' ? parsed.elevationRange.min : DEFAULT_GRAPHICS_PREFERENCES.elevationRange.min,
        max: parsed.elevationRange?.max === null || typeof parsed.elevationRange?.max === 'number'
          ? (parsed.elevationRange?.max ?? DEFAULT_GRAPHICS_PREFERENCES.elevationRange.max)
          : DEFAULT_GRAPHICS_PREFERENCES.elevationRange.max,
      },
    }
  } catch {
    return DEFAULT_GRAPHICS_PREFERENCES
  }
}

export function saveGraphicsPreferences(preferences: GraphicsPreferences) {
  localStorage.setItem('summit-graphics-preferences', JSON.stringify(preferences))
}

export function getSearchEmptyStateCopy({
  searchQuery,
  sourceLabel,
  elevationLabel,
  activeCollectionName,
}: {
  searchQuery: string
  sourceLabel: string
  elevationLabel: string
  activeCollectionName: string | null
}): SearchEmptyStateCopy {
  if (searchQuery.trim().length > 0) {
    return {
      title: 'No peaks found',
      detail: `Try widening ${elevationLabel}, switching from ${sourceLabel.toLowerCase()}, or clearing the set filter.`,
    }
  }

  if (activeCollectionName) {
    return {
      title: `No peaks in ${activeCollectionName}`,
      detail: `Nothing matches ${elevationLabel} in this set right now. Try another elevation band or clear the set filter.`,
    }
  }

  return {
    title: 'No peaks match these filters',
    detail: `Try switching away from ${sourceLabel.toLowerCase()} or widening ${elevationLabel}.`,
  }
}

export function parseFktMinutes(value: string | number): number | null {
  if (typeof value !== 'string') return null
  const match = value.match(/(\d+)h\s+(\d+)m/i)
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

export function formatFktMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours}h ${minutes.toString().padStart(2, '0')}m`
}

export function getMountainShortName(name: string): string {
  return name.replace(/^Mount\s|^Mt\.?\s/i, '').replace(/\s+I$/, '').trim()
}

export function getMountainLeaderTitle(mountain: Mountain, category: 'fkt' | 'most_ascents'): string {
  const shortName = getMountainShortName(mountain.name)

  const specialTitles: Partial<Record<string, { fkt: string; most_ascents: string }>> = {
    annapurna: { fkt: 'Annapurna Whiteout Phantom', most_ascents: 'Annapurna Death Zone Veteran' },
    everest: { fkt: 'Everest Jetstream Monarch', most_ascents: 'Everest Summit Stalwart' },
    k2: { fkt: 'K2 Bottleneck Ghost', most_ascents: 'K2 Savage Veteran' },
    denali: { fkt: 'Denali Arctic Phantom', most_ascents: 'Denali Ridge Keeper' },
    rainier: { fkt: 'Rainier Glacier Flash', most_ascents: 'Rainier Rope Team Icon' },
    matterhorn: { fkt: 'Matterhorn North Face Flash', most_ascents: 'Matterhorn Ridge Veteran' },
  }

  const special = specialTitles[mountain.id]
  if (special) return category === 'fkt' ? special.fkt : special.most_ascents

  if (category === 'fkt') return `${shortName} Pace Sovereign`
  return `${shortName} Summit Keeper`
}

export function parseDaySpan(value: string | number): number | null {
  if (typeof value === 'number') return value
  const normalized = value.toLowerCase()
  const dayMatch = normalized.match(/(\d+)\s*day/)
  if (dayMatch) return Number(dayMatch[1])
  const yearMatch = normalized.match(/(\d+)\s*year/)
  if (yearMatch) return Number(yearMatch[1]) * 365
  const monthMatch = normalized.match(/(\d+)\s*mos?/)
  if (monthMatch) return Number(monthMatch[1]) * 30
  return null
}

export function parseFeetValue(value: string | number): number | null {
  if (typeof value === 'number') return value
  const numeric = Number(value.replace(/[^0-9.]/g, ''))
  return Number.isFinite(numeric) ? numeric : null
}
