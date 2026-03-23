import { SummitCollection } from '../data/collections'

export interface CollectionProgress {
  collection: SummitCollection
  completedCount: number
  totalCount: number
  remainingCount: number
  completionRate: number
}

export function getCollectionsForMountain(collections: SummitCollection[], mountainId: string): SummitCollection[] {
  return collections.filter(collection => collection.mountainIds.includes(mountainId))
}

export function getCollectionProgress(collection: SummitCollection, completedIds: Set<string>): CollectionProgress {
  const completedCount = collection.mountainIds.filter(id => completedIds.has(id)).length
  const totalCount = collection.mountainIds.length
  const remainingCount = Math.max(totalCount - completedCount, 0)
  const completionRate = totalCount > 0 ? completedCount / totalCount : 0

  return {
    collection,
    completedCount,
    totalCount,
    remainingCount,
    completionRate,
  }
}

export function getCollectionProgressList(collections: SummitCollection[], completedIds: Set<string>): CollectionProgress[] {
  return collections.map(collection => getCollectionProgress(collection, completedIds))
}

export function getClosestCollections(
  collections: SummitCollection[],
  completedIds: Set<string>,
  limit: number = 3,
): CollectionProgress[] {
  return getCollectionProgressList(collections, completedIds)
    .filter(progress => progress.completedCount > 0 && progress.remainingCount > 0)
    .sort((a, b) => {
      if (a.remainingCount !== b.remainingCount) return a.remainingCount - b.remainingCount
      if (a.completionRate !== b.completionRate) return b.completionRate - a.completionRate
      return a.collection.name.localeCompare(b.collection.name)
    })
    .slice(0, limit)
}
