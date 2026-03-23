import { Mountain } from '../data/mountains'

export interface ProfileStats {
  completedCount: number
  favoriteCount: number
  totalMountains: number
  completionRate: number
  totalCompletedElevation: number
  highestCompletedMountain: Mountain | null
  completedContinents: string[]
  completedContinentCount: number
  mostCompletedRange: string | null
}

export function buildProfileStats(
  mountains: Mountain[],
  completedIds: Set<string>,
  favoriteIds: Set<string>,
): ProfileStats {
  const completedMountains = mountains.filter(mountain => completedIds.has(mountain.id))
  const totalCompletedElevation = completedMountains.reduce((sum, mountain) => sum + mountain.elevation, 0)

  let highestCompletedMountain: Mountain | null = null
  for (const mountain of completedMountains) {
    if (!highestCompletedMountain || mountain.elevation > highestCompletedMountain.elevation) {
      highestCompletedMountain = mountain
    }
  }

  const completedContinents = [...new Set(completedMountains.map(mountain => mountain.continent))].sort()

  const rangeCounts = new Map<string, number>()
  for (const mountain of completedMountains) {
    rangeCounts.set(mountain.range, (rangeCounts.get(mountain.range) ?? 0) + 1)
  }

  let mostCompletedRange: string | null = null
  let mostCompletedRangeCount = 0
  for (const [range, count] of rangeCounts.entries()) {
    if (count > mostCompletedRangeCount) {
      mostCompletedRange = range
      mostCompletedRangeCount = count
    }
  }

  return {
    completedCount: completedMountains.length,
    favoriteCount: favoriteIds.size,
    totalMountains: mountains.length,
    completionRate: mountains.length > 0 ? completedMountains.length / mountains.length : 0,
    totalCompletedElevation,
    highestCompletedMountain,
    completedContinents,
    completedContinentCount: completedContinents.length,
    mostCompletedRange,
  }
}
