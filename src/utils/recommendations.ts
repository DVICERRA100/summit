import { SummitCollection } from '../data/collections'
import { Mountain } from '../data/mountains'

export interface MountainRecommendation {
  mountain: Mountain
  reason: string
  reasons: string[]
  score: number
}

interface RecommendationContext {
  selectedMountain: Mountain
  mountains: Mountain[]
  completedIds: Set<string>
  favoriteIds: Set<string>
  collections: SummitCollection[]
  recentMountainIds?: string[]
  limit?: number
}

export function getRecommendedMountains({
  selectedMountain,
  mountains,
  completedIds,
  favoriteIds,
  collections,
  recentMountainIds = [],
  limit = 3,
}: RecommendationContext): MountainRecommendation[] {
  const selectedCollectionIds = new Set(
    collections
      .filter(collection => collection.mountainIds.includes(selectedMountain.id))
      .map(collection => collection.id)
  )
  const recentSet = new Set(recentMountainIds)

  return mountains
    .filter(mountain => mountain.id !== selectedMountain.id && !completedIds.has(mountain.id))
    .map(mountain => {
      let score = 0
      const reasons: string[] = []

      if (mountain.range === selectedMountain.range) {
        score += 120
        reasons.push('Same range')
      }

      if (mountain.continent === selectedMountain.continent) {
        score += 35
        reasons.push('Same continent')
      }

      const elevationDelta = Math.abs(mountain.elevation - selectedMountain.elevation)
      score += Math.max(0, 40 - elevationDelta / 250)
      if (elevationDelta <= 2500) {
        reasons.push('Similar elevation')
      }

      const sharedCollection = collections.find(collection =>
        selectedCollectionIds.has(collection.id) && collection.mountainIds.includes(mountain.id)
      )
      if (sharedCollection) {
        score += 70
        reasons.push(`Builds ${sharedCollection.name}`)
      }

      if (favoriteIds.has(mountain.id)) {
        score += 15
        reasons.push('Already saved')
      }

      if (recentSet.has(mountain.id)) {
        score += 10
        reasons.push('Recently viewed')
      }

      return {
        mountain,
        reason: reasons[0] ?? 'Good next fit',
        reasons: reasons.length > 0 ? reasons : ['Good next fit'],
        score,
      }
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return b.mountain.elevation - a.mountain.elevation
    })
    .slice(0, limit)
}
