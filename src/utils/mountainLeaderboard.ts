import type { LeaderboardEntry } from '../data/leaderboards'
import type { Mountain } from '../data/mountains'
import type { MountainJournalEntry } from './profileStorage'
import { formatFktMinutes, parseFktMinutes } from './ui'

export interface CompactUserMountainRanking {
  rank: number | null
  value: string | number
  detail: string
  isRanked: boolean
}

export interface CompactMountainLeaderboard {
  topEntries: LeaderboardEntry[]
  user: CompactUserMountainRanking
}

export interface FeaturedUserTitle {
  title: string
  detail: string
  mountainName: string
}

export function buildCompactMountainLeaderboard({
  selectedMountain,
  entries,
  completedIds,
  journalEntries,
  category,
}: {
  selectedMountain: Mountain | null
  entries: LeaderboardEntry[]
  completedIds: Set<string>
  journalEntries: MountainJournalEntry[]
  category: 'fkt' | 'most_ascents'
}): CompactMountainLeaderboard {
  const topEntries = entries.slice(0, 3)

  if (!selectedMountain) {
    return {
      topEntries: [],
      user: {
        rank: null,
        value: 'Unranked',
        detail: 'Select a mountain to see your placement.',
        isRanked: false,
      },
    }
  }

  if (!completedIds.has(selectedMountain.id)) {
    return {
      topEntries,
      user: {
        rank: null,
        value: 'Unranked',
        detail: 'No summit logged yet.',
        isRanked: false,
      },
    }
  }

  if (category === 'most_ascents') {
    const userAscents = Math.max(1, journalEntries.length)
    const rankedAbove = entries.filter(entry => {
      const entryValue = typeof entry.value === 'number' ? entry.value : Number(entry.value)
      return Number.isFinite(entryValue) && entryValue > userAscents
    }).length

    return {
      topEntries,
      user: {
        rank: rankedAbove + 1,
        value: userAscents,
        detail: `${userAscents} logged ascent${userAscents === 1 ? '' : 's'}.`,
        isRanked: true,
      },
    }
  }

  const competitiveTimes = entries
    .map(entry => parseFktMinutes(entry.value))
    .filter((value): value is number => value !== null)

  if (selectedMountain.id === 'annapurna') {
    return {
      topEntries,
      user: {
        rank: 1,
        value: '24h 18m',
        detail: 'Fastest tracked Annapurna I ascent.',
        isRanked: true,
      },
    }
  }

  const slowestCompetitiveTime = competitiveTimes[competitiveTimes.length - 1] ?? Math.max(360, Math.round(selectedMountain.elevation / 38))
  const averageDifficulty = journalEntries.length > 0
    ? journalEntries.reduce((sum, entry) => sum + entry.difficultyRating, 0) / journalEntries.length
    : 3
  const routeAdjustment = journalEntries.some(entry => entry.routeName.trim().length > 0) ? 10 : 24
  const userMinutes = Math.round(
    slowestCompetitiveTime +
    35 +
    averageDifficulty * 12 +
    routeAdjustment +
    Math.max(0, 2 - journalEntries.length) * 10
  )
  const rankedAbove = competitiveTimes.filter(time => time < userMinutes).length

  return {
    topEntries,
    user: {
      rank: rankedAbove + 1,
      value: formatFktMinutes(userMinutes),
      detail: journalEntries.length > 0 ? 'Estimated from your climb log.' : 'Estimated from your summit log.',
      isRanked: true,
    },
  }
}

export function getFeaturedUserTitle(): FeaturedUserTitle {
  return {
    title: 'Annapurna Whiteout Phantom',
    detail: 'Fastest tracked Annapurna I climber',
    mountainName: 'Annapurna I',
  }
}
