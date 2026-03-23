import type { Mountain } from '../data/mountains'
import type { SummitCollection } from '../data/collections'
import { getCollectionProgress } from './collectionUtils'
import type { MountainJournalEntry } from './profileStorage'
import type { ProfileStats } from './profileStats'
import { parseDaySpan, parseFeetValue } from './ui'

export interface TrackerBadgeSelection {
  type: 'peak' | 'collection' | 'achievement'
  id: string
}

export interface TrackerBadgeCard {
  key: string
  title: string
  subtitle: string
  detail: string
  stat: number | string
  maxStat?: number | null
  tone: string
  earned: boolean
}

export interface TrackerBadgeDetail {
  title: string
  subtitle: string
  description: string
  stat: string
  meta: string[]
  chips: string[]
}

type GlobalLeaderboards = Record<string, { title: string; description: string; entries: Array<{ value: string | number }> }>

export function buildCollectionBadgeCards(collections: SummitCollection[], completedIds: Set<string>): TrackerBadgeCard[] {
  return collections.map(collection => {
    const progress = getCollectionProgress(collection, completedIds)
    return {
      key: collection.id,
      title: collection.name,
      subtitle: progress.remainingCount === 0 ? 'Set Complete' : 'Locked Set',
      detail: collection.description,
      stat: progress.completedCount,
      maxStat: progress.totalCount,
      earned: progress.remainingCount === 0,
      tone: progress.remainingCount === 0 ? 'border-violet-400/20 bg-violet-500/10 text-violet-200' : 'border-slate-700/70 bg-slate-900/35 text-slate-300',
    }
  })
}

export function buildLeaderboardAchievementBadges({
  globalLeaderboards,
  mountains,
  collections,
  completedIds,
  allJournalEntries,
  profileStats,
  getMountainLeaderboard,
}: {
  globalLeaderboards: GlobalLeaderboards
  mountains: Mountain[]
  collections: SummitCollection[]
  completedIds: Set<string>
  allJournalEntries: Array<MountainJournalEntry & { mountain: Mountain | null }>
  profileStats: ProfileStats
  getMountainLeaderboard: (mountainId: string, category: 'fkt' | 'most_ascents') => Array<{ value: string | number }>
}): TrackerBadgeCard[] {
  const badges: TrackerBadgeCard[] = []

  const mostSummitsEntries = globalLeaderboards.most_summits.entries
  const summitRank = mostSummitsEntries.filter(entry => Number(entry.value) > profileStats.completedCount).length + 1
  badges.push(
    profileStats.completedCount >= Number(mostSummitsEntries[mostSummitsEntries.length - 1]?.value ?? Infinity)
      ? {
          key: 'global-most-summits',
          title: 'Most Summits',
          subtitle: `Leaderboard #${summitRank}`,
          detail: `${profileStats.completedCount} logged summits puts you on the current board.`,
          stat: `${profileStats.completedCount}`,
          tone: 'border-amber-400/20 bg-amber-500/10 text-amber-200',
          earned: true,
        }
      : {
          key: 'global-most-summits-open',
          title: 'Most Summits',
          subtitle: 'Locked',
          detail: `${profileStats.completedCount} summits logged so far.`,
          stat: `${profileStats.completedCount}`,
          tone: 'border-slate-400/20 bg-slate-500/10 text-slate-200',
          earned: false,
        }
  )

  const enduranceEntries = globalLeaderboards.endurance.entries
  const enduranceRank = enduranceEntries.filter(entry => (parseFeetValue(entry.value) ?? 0) > profileStats.totalCompletedElevation).length + 1
  badges.push(
    profileStats.totalCompletedElevation >= (parseFeetValue(enduranceEntries[enduranceEntries.length - 1]?.value ?? 0) ?? Infinity)
      ? {
          key: 'global-endurance',
          title: 'Endurance',
          subtitle: `Leaderboard #${enduranceRank}`,
          detail: `${profileStats.totalCompletedElevation.toLocaleString()} ft of tracked vert.`,
          stat: `${Math.round(profileStats.totalCompletedElevation / 1000)}k ft`,
          tone: 'border-cyan-400/20 bg-cyan-500/10 text-cyan-200',
          earned: true,
        }
      : {
          key: 'global-endurance-open',
          title: 'Endurance',
          subtitle: 'Locked',
          detail: `${profileStats.totalCompletedElevation.toLocaleString()} ft of tracked vert so far.`,
          stat: `${Math.round(profileStats.totalCompletedElevation / 1000)}k ft`,
          tone: 'border-slate-400/20 bg-slate-500/10 text-slate-200',
          earned: false,
        }
  )

  const sevenSummits = collections.find(collection => collection.id === 'seven-summits-messner')
  const sevenEntries = allJournalEntries.filter(entry => sevenSummits?.mountainIds.includes(entry.mountainId))
  const sevenCovered = new Set(sevenEntries.map(entry => entry.mountainId))
  if (sevenSummits && sevenCovered.size === sevenSummits.mountainIds.length && sevenEntries.length > 0) {
    const journalDates = sevenEntries.map(entry => Date.parse(entry.climbedOn)).filter(value => Number.isFinite(value))
    const spanDays = journalDates.length > 1 ? Math.max(1, Math.round((Math.max(...journalDates) - Math.min(...journalDates)) / 86400000)) : 1
    const sevenRank = globalLeaderboards.seven_summits.entries.filter(entry => (parseDaySpan(entry.value) ?? Infinity) < spanDays).length + 1
    badges.push({
      key: 'global-seven-summits',
      title: 'Seven Summits',
      subtitle: `Leaderboard #${sevenRank}`,
      detail: `Completed across ${spanDays} tracked days in your journal timeline.`,
      stat: `${spanDays} days`,
      tone: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200',
      earned: true,
    })
  } else {
    badges.push({
      key: 'global-seven-summits-open',
      title: 'Seven Summits',
      subtitle: 'Locked',
      detail: `${sevenCovered.size}/${sevenSummits?.mountainIds.length ?? 7} tracked toward the speed board.`,
      stat: sevenCovered.size,
      maxStat: sevenSummits?.mountainIds.length ?? 7,
      tone: 'border-slate-400/20 bg-slate-500/10 text-slate-200',
      earned: false,
    })
  }

  const winter26kCount = allJournalEntries.filter(entry => {
    const mountain = entry.mountain
    if (!mountain || mountain.elevation < 26000) return false
    const month = new Date(entry.climbedOn).getUTCMonth()
    return month === 10 || month === 11 || month === 0 || month === 1
  }).length
  badges.push(
    winter26kCount >= 1
      ? {
          key: 'global-winter-8000',
          title: 'Winter 8000+',
          subtitle: 'Leaderboard Tracked',
          detail: `${winter26kCount} winter 26k+ ascent${winter26kCount === 1 ? '' : 's'} logged.`,
          stat: winter26kCount,
          tone: 'border-sky-400/20 bg-sky-500/10 text-sky-200',
          earned: true,
        }
      : {
          key: 'global-winter-8000-open',
          title: 'Winter 8000+',
          subtitle: 'Locked',
          detail: 'Reserved for winter high-altitude ascents once they are logged.',
          stat: 0,
          tone: 'border-slate-400/20 bg-slate-500/10 text-slate-200',
          earned: false,
        }
  )

  badges.push(
    {
      key: 'global-fourteen-peaks',
      title: '14 Eight-Thousanders',
      subtitle: 'Locked',
      detail: 'Reserved for a full 8,000er speed-run dataset in a later phase.',
      stat: mountains.filter(mountain => mountain.elevation >= 26000 && completedIds.has(mountain.id)).length,
      maxStat: mountains.filter(mountain => mountain.elevation >= 26000).length,
      tone: 'border-slate-400/20 bg-slate-500/10 text-slate-200',
      earned: false,
    },
    {
      key: 'global-volcanic-seven',
      title: 'Volcanic Seven',
      subtitle: 'Locked',
      detail: 'Reserved for a dedicated volcanic seven-summits challenge track.',
      stat: (collections.find(collection => collection.id === 'ring-of-fire')?.mountainIds.filter(id => completedIds.has(id)).length) ?? 0,
      tone: 'border-slate-400/20 bg-slate-500/10 text-slate-200',
      earned: false,
    }
  )

  const completedMountains = mountains.filter(mountain => completedIds.has(mountain.id))
  const mountainPlacementCount = completedMountains.reduce((count, mountain) => {
    const entries = getMountainLeaderboard(mountain.id, 'most_ascents')
    const userAscents = Math.max(1, allJournalEntries.filter(entry => entry.mountainId === mountain.id).length)
    const rank = entries.filter(entry => Number(entry.value) > userAscents).length + 1
    return rank <= entries.length ? count + 1 : count
  }, 0)
  badges.push(
    mountainPlacementCount > 0
      ? {
          key: 'mountain-boards',
          title: 'Mountain Boards',
          subtitle: 'Placement Earned',
          detail: `${mountainPlacementCount} summit leaderboard placement${mountainPlacementCount === 1 ? '' : 's'} earned.`,
          stat: mountainPlacementCount,
          tone: 'border-amber-400/20 bg-amber-500/10 text-amber-200',
          earned: true,
        }
      : {
          key: 'mountain-boards-open',
          title: 'Mountain Boards',
          subtitle: 'Locked',
          detail: 'Log summits to start earning mountain-specific leaderboard badges.',
          stat: 0,
          tone: 'border-slate-400/20 bg-slate-500/10 text-slate-200',
          earned: false,
        }
  )

  return badges
}

export function buildTrackerBadgeDetail({
  selection,
  mountains,
  collectionMap,
  collectionBadgeCards,
  leaderboardAchievementBadges,
  completedIds,
  summitCountByMountainId,
}: {
  selection: TrackerBadgeSelection | null
  mountains: Mountain[]
  collectionMap: Map<string, SummitCollection[]>
  collectionBadgeCards: TrackerBadgeCard[]
  leaderboardAchievementBadges: TrackerBadgeCard[]
  completedIds: Set<string>
  summitCountByMountainId: Map<string, number>
}): TrackerBadgeDetail | null {
  if (!selection) return null

  if (selection.type === 'peak') {
    const mountain = mountains.find(item => item.id === selection.id)
    if (!mountain) return null
    const collections = collectionMap.get(mountain.id) ?? []
    const summitCount = summitCountByMountainId.get(mountain.id) ?? 0
    return {
      title: mountain.name,
      subtitle: completedIds.has(mountain.id) ? 'Peak Badge Earned' : 'Peak Badge Locked',
      description: mountain.description,
      stat: `+${summitCount}`,
      meta: [`${mountain.elevation.toLocaleString()} ft`, mountain.range, mountain.continent],
      chips: collections.map(collection => collection.name),
    }
  }

  if (selection.type === 'collection') {
    const badge = collectionBadgeCards.find(item => item.key === selection.id)
    if (!badge) return null
    return {
      title: badge.title,
      subtitle: badge.subtitle,
      description: badge.detail,
      stat: `+${badge.stat}`,
      meta: [badge.maxStat ? `${badge.stat}/${badge.maxStat} summits` : `${badge.stat} progress`],
      chips: [],
    }
  }

  const badge = leaderboardAchievementBadges.find(item => item.key === selection.id)
  if (!badge) return null
  return {
    title: badge.title,
    subtitle: badge.subtitle,
    description: badge.detail,
    stat: `+${badge.stat}`,
    meta: [badge.maxStat ? `${badge.stat}/${badge.maxStat} progress` : 'Achievement track'],
    chips: [],
  }
}
